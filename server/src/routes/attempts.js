
const express = require("express");
const db = require("../db");
const { authRequired, requireRole } = require("../auth");
const roles = require("../roles");

const router = express.Router();

// Start an attempt (student only, one attempt per exam)
router.post("/exams/:examId/start", authRequired, requireRole(roles.STUDENT), (req, res) => {
  const examId = Number(req.params.examId);
  db.get("SELECT * FROM exams WHERE id=? AND isPublished=1", [examId], (err, exam) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (!exam) return res.status(404).json({ error: "Exam not found or not published" });

    db.get("SELECT * FROM attempts WHERE userId=? AND examId=?", [req.user.id, examId], (e2, existing) => {
      if (e2) return res.status(500).json({ error: "DB error" });
      if (existing) {
        return res.status(400).json({ error: "You have already attempted this exam" });
      }
      const startedAt = new Date().toISOString();
      const stmt = db.prepare("INSERT INTO attempts (userId, examId, startedAt) VALUES (?,?,?)");
      stmt.run(req.user.id, examId, startedAt, function (e3) {
        if (e3) return res.status(500).json({ error: "DB error" });
        // return questions without correct flags
        db.all("SELECT * FROM questions WHERE examId=?", [examId], (e4, qs) => {
          if (e4) return res.status(500).json({ error: "DB error" });
          const qIds = qs.map(q => q.id);
          if (qIds.length === 0) return res.json({ attemptId: this.lastID, questions: [] });
          const placeholders = qIds.map(() => "?").join(",");
          db.all(`SELECT id, questionId, text FROM options WHERE questionId IN (${placeholders})`, qIds, (e5, opts) => {
            if (e5) return res.status(500).json({ error: "DB error" });
            const grouped = {};
            opts.forEach(o => {
              if (!grouped[o.questionId]) grouped[o.questionId] = [];
              grouped[o.questionId].push({ id: o.id, questionId: o.questionId, text: o.text });
            });
            const withOptions = qs.map(q => ({ id: q.id, text: q.text, options: grouped[q.id] || [] }));
            res.json({ attemptId: this.lastID, questions: withOptions });
          });
        });
      });
    });
  });
});

// Save an answer
router.post("/attempts/:attemptId/answer", authRequired, requireRole(roles.STUDENT), (req, res) => {
  const attemptId = Number(req.params.attemptId);
  const { questionId, optionId } = req.body;
  if (!questionId || !optionId) return res.status(400).json({ error: "Missing questionId/optionId" });

  db.get("SELECT * FROM attempts WHERE id=? AND userId=?", [attemptId, req.user.id], (err, attempt) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (!attempt) return res.status(404).json({ error: "Attempt not found" });
    if (attempt.finishedAt) return res.status(400).json({ error: "Attempt already finished" });

    db.get("SELECT * FROM options WHERE id=? AND questionId=?", [optionId, questionId], (e2, opt) => {
      if (e2) return res.status(500).json({ error: "DB error" });
      if (!opt) return res.status(400).json({ error: "Invalid option for question" });

      db.run("INSERT OR REPLACE INTO answers (attemptId, questionId, optionId) VALUES (?,?,?)",
        [attemptId, questionId, optionId],
        (e3) => {
          if (e3) return res.status(500).json({ error: "DB error" });
          res.json({ ok: true });
        });
    });
  });
});

// Finish attempt and auto-grade
router.post("/attempts/:attemptId/finish", authRequired, requireRole(roles.STUDENT), (req, res) => {
  const attemptId = Number(req.params.attemptId);
  db.get("SELECT * FROM attempts WHERE id=? AND userId=?", [attemptId, req.user.id], (err, attempt) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (!attempt) return res.status(404).json({ error: "Attempt not found" });
    if (attempt.finishedAt) return res.status(400).json({ error: "Attempt already finished" });

    // Count total questions for exam
    db.get("SELECT COUNT(*) as total FROM questions WHERE examId=?", [attempt.examId], (e2, totalRow) => {
      if (e2) return res.status(500).json({ error: "DB error" });
      const total = totalRow.total || 0;
      // Compute score: answers where chosen option isCorrect=1
      db.all("SELECT a.optionId, o.isCorrect FROM answers a JOIN options o ON a.optionId=o.id WHERE a.attemptId=?", [attemptId], (e3, rows) => {
        if (e3) return res.status(500).json({ error: "DB error" });
        const score = rows.reduce((acc, r) => acc + (r.isCorrect ? 1 : 0), 0);
        const finishedAt = new Date().toISOString();
        db.run("UPDATE attempts SET finishedAt=?, score=?, total=? WHERE id=?", [finishedAt, score, total, attemptId], (e4) => {
          if (e4) return res.status(500).json({ error: "DB error" });
          res.json({ score, total });
        });
      });
    });
  });
});

// Get my results
router.get("/attempts/mine", authRequired, requireRole(roles.STUDENT), (req, res) => {
  db.all(
    `SELECT a.id, a.examId, e.title, a.startedAt, a.finishedAt, a.score, a.total
     FROM attempts a
     JOIN exams e ON a.examId = e.id
     WHERE a.userId = ?
     ORDER BY a.id DESC`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: "DB error" });
      res.json(rows);
    }
  );
});

module.exports = router;
