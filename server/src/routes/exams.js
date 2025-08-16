
const express = require("express");
const db = require("../db");
const { authRequired, requireRole } = require("../auth");
const roles = require("../roles");

const router = express.Router();

// Create exam (admin)
router.post("/", authRequired, requireRole(roles.ADMIN), (req, res) => {
  const { title, description, isPublished } = req.body;
  if (!title) return res.status(400).json({ error: "Missing title" });
  const createdAt = new Date().toISOString();
  const stmt = db.prepare("INSERT INTO exams (title, description, isPublished, createdBy, createdAt) VALUES (?,?,?,?,?)");
  stmt.run(title, description || "", isPublished ? 1 : 0, req.user.id, createdAt, function(err) {
    if (err) return res.status(500).json({ error: "DB error" });
    res.json({ id: this.lastID, title, description: description || "", isPublished: !!isPublished });
  });
});

// Publish/unpublish exam (admin)
router.put("/:id", authRequired, requireRole(roles.ADMIN), (req, res) => {
  const id = Number(req.params.id);
  const { title, description, isPublished } = req.body;
  db.get("SELECT * FROM exams WHERE id = ?", [id], (err, exam) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (!exam) return res.status(404).json({ error: "Exam not found" });
    const newTitle = title ?? exam.title;
    const newDesc = description ?? exam.description;
    const newPub = typeof isPublished === "boolean" ? (isPublished ? 1 : 0) : exam.isPublished;
    db.run("UPDATE exams SET title=?, description=?, isPublished=? WHERE id=?", [newTitle, newDesc, newPub, id], (e2) => {
      if (e2) return res.status(500).json({ error: "DB error" });
      res.json({ id, title: newTitle, description: newDesc, isPublished: !!newPub });
    });
  });
});

// Get exams (admin: all; student: published)
router.get("/", authRequired, (req, res) => {
  if (req.user.role === roles.ADMIN) {
    db.all("SELECT * FROM exams ORDER BY id DESC", (err, rows) => {
      if (err) return res.status(500).json({ error: "DB error" });
      res.json(rows.map(r => ({ ...r, isPublished: !!r.isPublished })));
    });
  } else {
    db.all("SELECT id, title, description, isPublished FROM exams WHERE isPublished=1 ORDER BY id DESC", (err, rows) => {
      if (err) return res.status(500).json({ error: "DB error" });
      res.json(rows.map(r => ({ ...r, isPublished: !!r.isPublished })));
    });
  }
});

// Add question (admin)
router.post("/:id/questions", authRequired, requireRole(roles.ADMIN), (req, res) => {
  const examId = Number(req.params.id);
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: "Missing question text" });
  db.get("SELECT id FROM exams WHERE id=?", [examId], (err, exam) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (!exam) return res.status(404).json({ error: "Exam not found" });
    const stmt = db.prepare("INSERT INTO questions (examId, text) VALUES (?,?)");
    stmt.run(examId, text, function(e2) {
      if (e2) return res.status(500).json({ error: "DB error" });
      res.json({ id: this.lastID, examId, text });
    });
  });
});

// Add option to a question (admin)
router.post("/questions/:questionId/options", authRequired, requireRole(roles.ADMIN), (req, res) => {
  const questionId = Number(req.params.questionId);
  const { text, isCorrect } = req.body;
  if (!text) return res.status(400).json({ error: "Missing option text" });
  db.get("SELECT id FROM questions WHERE id=?", [questionId], (err, q) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (!q) return res.status(404).json({ error: "Question not found" });
    const stmt = db.prepare("INSERT INTO options (questionId, text, isCorrect) VALUES (?,?,?)");
    stmt.run(questionId, text, isCorrect ? 1 : 0, function(e2) {
      if (e2) return res.status(500).json({ error: "DB error" });
      res.json({ id: this.lastID, questionId, text, isCorrect: !!isCorrect });
    });
  });
});

// Get exam with questions & options (admin sees all; student only if published)
router.get("/:id/full", authRequired, (req, res) => {
  const id = Number(req.params.id);
  db.get("SELECT * FROM exams WHERE id=?", [id], (err, exam) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (!exam) return res.status(404).json({ error: "Exam not found" });
    if (req.user.role !== roles.ADMIN && !exam.isPublished) {
      return res.status(403).json({ error: "Exam not published" });
    }
    db.all("SELECT * FROM questions WHERE examId=?", [id], (e2, qs) => {
      if (e2) return res.status(500).json({ error: "DB error" });
      const qIds = qs.map(q => q.id);
      if (qIds.length === 0) return res.json({ exam: { ...exam, isPublished: !!exam.isPublished }, questions: [] });
      const placeholders = qIds.map(() => "?").join(",");
      db.all(`SELECT * FROM options WHERE questionId IN (${placeholders})`, qIds, (e3, opts) => {
        if (e3) return res.status(500).json({ error: "DB error" });
        const grouped = {};
        opts.forEach(o => {
          if (!grouped[o.questionId]) grouped[o.questionId] = [];
          grouped[o.questionId].push({ ...o, isCorrect: !!o.isCorrect });
        });
        const withOptions = qs.map(q => ({ ...q, options: grouped[q.id] || [] }));
        res.json({ exam: { ...exam, isPublished: !!exam.isPublished }, questions: withOptions });
      });
    });
  });
});

module.exports = router;
