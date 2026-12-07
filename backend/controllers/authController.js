const Doctor = require("../models/Doctor");
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { uploadToCloudinary } = require("../config/cloudinary");

const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// ================= REGISTER DOCTOR =================
const registerDoctor = async (req, res) => {
  try {
    console.log("BODY:", req.body);
    console.log("FILE:", req.file);
    console.log("uploadToCloudinary type:", typeof uploadToCloudinary);

    const {
      name,
      email,
      password,
      speciality,
      specialityCustom,
      registrationNumber,
    } = req.body;

    if (!name || !email || !password || !speciality || !registrationNumber) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // baaki code...

    if (!req.file) {
      return res.status(400).json({
        message: "Certificate is required",
      });
    }

    const existing = await Doctor.findOne({ email });

    if (existing) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const certificateUrl = await uploadToCloudinary(
      req.file.path,
      "doctor_certificates"
    );

    const hashedPassword = await bcrypt.hash(password, 10);

    const doctor = await Doctor.create({
      name,
      email,
      password: hashedPassword,
      speciality,
      specialityCustom:
        speciality === "Other" ? specialityCustom || "" : "",
      registrationNumber,
      certificateUrl,
      status: "pending",
      canLogin: false,
    });

    return res.status(201).json({
      message: "Registration successful. Awaiting admin approval.",
      doctor: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        status: doctor.status,
      },
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ================= LOGIN DOCTOR =================
const loginDoctor = async (req, res) => {
  try {
    const { name, password } = req.body;

    if (!name || !password) {
      return res.status(400).json({
        message: "Name and password are required",
      });
    }

    const escapedName = name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const doctor = await Doctor.findOne({
      name: { $regex: new RegExp("^" + escapedName + "$", "i") },
    });

    if (!doctor) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    if (!doctor.canLogin) {
      return res.status(403).json({
        message:
          doctor.status === "pending"
            ? "Your application is still under review."
            : "Your application was rejected.",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      doctor.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const token = generateToken(
      doctor._id,
      "doctor"
    );

    return res.json({
      token,
      doctor: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        speciality: doctor.speciality,
        profilePhoto: doctor.profilePhoto,
        status: doctor.status,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ================= ADMIN LOGIN =================
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(400).json({
        message: "Invalid admin credentials",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid admin credentials",
      });
    }

    const token = generateToken(
      admin._id,
      "admin"
    );

    return res.json({
      token,
      admin: {
        id: admin._id,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error("ADMIN LOGIN ERROR:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  registerDoctor,
  loginDoctor,
  loginAdmin,
};