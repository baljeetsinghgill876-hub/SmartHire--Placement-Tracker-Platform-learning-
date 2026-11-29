const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const errorHandler = require("./middleware/errorHandler");
const recruiterRoutes = require("./routes/recruiterRoutes");
const userRoutes = require("./routes/user.routes");
const aiRoutes = require("./routes/aiRoutes");

async function createApp(db) {
  const app = express();

  app.use(express.json());
  app.use(cors({ origin: "http://localhost:5173" }));

  // routes first
  app.use("/auth", authRoutes(db));
  app.use("/students", studentRoutes(db));
  app.use("/jobs", jobRoutes(db));
  app.use("/users", userRoutes(db));
  app.use("/applications", applicationRoutes(db));
  app.use("/recruiter", recruiterRoutes(db));
  app.use("/ai", aiRoutes(db));

  app.get("/", (req, res) => {
  res.json({
    message: "SmartHire API is running",
    project: "Placement & Recruitment Platform",
    endpoints: {
      auth: ["POST /auth/register", "POST /auth/login"],
      users: [
        "GET /users/profile (auth)",
        "PATCH /users/profile (auth)",
        "GET /users/:id",
      ],
      jobs: ["GET /jobs", "POST /jobs"],
      applications: ["GET /applications", "POST /applications"],
      ai: ["POST /ai/..."],
    },
    try: "curl -X POST /auth/register -H 'Content-Type: application/json' -d '{\"name\":\"Test\",\"email\":\"test@example.com\",\"password\":\"secret123\",\"role\":\"student\"}'",
  });
});

  // static AFTER routes
  app.use(express.static("public"));

  app.use(errorHandler);

  return app;
}

module.exports = createApp;