const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const bcrypt = require("bcryptjs");

dotenv.config();

const app = express();
app.disable("x-powered-by");

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  next();
});

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:8081'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/doctor", require("./routes/doctorRoutes"));

app.get("/", (req, res) => res.json({ message: "Doctor Platform API running ✅" }));
app.get("/api/health", (req, res) =>
  res.json({ status: "ok", uptime: Math.round(process.uptime()) })
);

app.use((err, req, res, next) => {
  if (err && err.name === "MulterError") {
    return res.status(400).json({ message: err.message });
  }
  if (err && err.message && err.message.startsWith("Only ")) {
    return res.status(400).json({ message: err.message });
  }
  console.error("UNHANDLED ERROR:", err);
  return res.status(err?.status || 500).json({
    message: process.env.NODE_ENV === "production" ? "Server error" : err?.message || "Server error",
  });
});

const seedAdmin = async () => {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.warn("⚠️ ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping admin seed.");
    return;
  }
  const Admin = require("./models/Admin");
  const existing = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
  if (!existing) {
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, salt);
    await Admin.create({ email: process.env.ADMIN_EMAIL, password: hashed });
    console.log("✅ Admin seeded");
  }
};

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await seedAdmin();
  const server = app.listen(PORT, "0.0.0.0", () => console.log(`🚀 Server running on port ${PORT}`));

  const shutdown = async () => {
    const mongoose = require("mongoose");
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

startServer();