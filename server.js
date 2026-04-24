const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend
app.use(express.static(path.join(__dirname, "public")));

// API Routes
app.use("/api/brands", require("./routes/brands"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "D2C Brand Tracker API is running", timestamp: new Date().toISOString() });
});

// Fallback: serve frontend
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`\n🚀 D2C Brand Tracker running at http://localhost:${PORT}`);
  console.log(`📦 API Base: http://localhost:${PORT}/api/brands`);
  console.log(`🖥️  Frontend: http://localhost:${PORT}\n`);
});
