
require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const db = require("./db");

const authRoutes = require("./routes/auth");
const examRoutes = require("./routes/exams");
const attemptRoutes = require("./routes/attempts");

const app = express();
const PORT = process.env.PORT || 8080;
const NODE_ENV = process.env.NODE_ENV || "development";

app.use(express.json({ limit: "1mb" }));

if (NODE_ENV === "development") {
  app.use(cors({ origin: "http://localhost:5173", credentials: false }));
}

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/exams", examRoutes);
app.use("/api", attemptRoutes);

// Serve client (production)
const clientDist = path.join(__dirname, "..", "..", "client", "dist");
app.use(express.static(clientDist));
app.get("*", (req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
