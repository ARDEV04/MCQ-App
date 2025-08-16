
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();

router.post("/register", (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "Missing fields" });
  }
  if (!['admin', 'student'].includes(role)) {
    return res.status(400).json({ error: "Invalid role" });
  }
  const passwordHash = bcrypt.hashSync(password, 10);
  const createdAt = new Date().toISOString();

  const stmt = db.prepare("INSERT INTO users (name,email,passwordHash,role,createdAt) VALUES (?,?,?,?,?)");
  stmt.run(name, email.toLowerCase(), passwordHash, role, createdAt, function(err) {
    if (err) {
      if (err.message && err.message.includes("UNIQUE")) {
        return res.status(409).json({ error: "Email already registered" });
      }
      return res.status(500).json({ error: "DB error" });
    }
    const user = { id: this.lastID, name, email: email.toLowerCase(), role };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user });
  });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Missing email/password" });

  db.get("SELECT * FROM users WHERE email = ?", [email.toLowerCase()], (err, row) => {
    if (err) return res.status(500).json({ error: "DB error" });
    if (!row) return res.status(401).json({ error: "Invalid credentials" });
    const ok = bcrypt.compareSync(password, row.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });
    const user = { id: row.id, name: row.name, email: row.email, role: row.role };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user });
  });
});

module.exports = router;
