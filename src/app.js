const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const profileRoutes = require("./routes/profileRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "GitHub Profile Analyzer API",
    endpoints: {
      health: "/health",
      analyzeProfile: "POST /api/profiles/analyze/:username",
      listProfiles: "GET /api/profiles",
      getProfile: "GET /api/profiles/:username"
    }
  });
});

app.get("/health", (req, res) => {
  res.json({
    success: true,
    status: "ok",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/profiles", profileRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
