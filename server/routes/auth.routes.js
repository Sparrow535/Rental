import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import path from "path";
import fs from "fs";
import multer from "multer";
import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import OtpToken from "../models/OtpToken.js";
import { sanitizeInput } from "../utils/security.js";
import logger from "../utils/logger.js";

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_EXPIRY_MINUTES = 10;

const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function getTransporter() {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
    throw new Error("Email sender is not configured");
  }
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });
}

async function sendOtpMail(to, code) {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"Marketplace" <${process.env.GMAIL_USER}>`,
    to,
    subject: "Your verification code",
    text: `Your verification code is ${code}. It expires in ${OTP_EXPIRY_MINUTES} minutes.`,
  });
}

function formatUser(user) {
  const { _id, name, email, phone, city, bio, avatarUrl, role } =
    user.toObject();
  return { _id, id: _id, name, email, phone, city, bio, avatarUrl, role };
}

function sendAuth(res, user) {
  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
  res.cookie("token", token, cookieOptions);
  res.json({ user: formatUser(user) });
}

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

const requestOtpValidators = [
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
];

const registerValidators = [
  body("name").trim().notEmpty().withMessage("Name required"),
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password")
    .isStrongPassword({
      minLength: 8,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 0,
    })
    .withMessage(
      "Password must be 8+ chars and include uppercase, lowercase and number"
    ),
  body("city").trim().notEmpty().withMessage("City required"),
  body("phone")
    .matches(/^(17|77)\d{6}$/)
    .withMessage("Phone must start with 17 or 77 and be 8 digits"),
  body("otp")
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage("OTP must be 6 digits"),
];

const loginValidators = [
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password required"),
];

router.post(
  "/register/request-otp",
  requestOtpValidators,
  handleValidation,
  async (req, res, next) => {
    try {
      const email = req.body.email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(email)) {
        return res.status(400).json({ message: "Enter a valid email address" });
      }
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }
      if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
        logger.error("GMAIL credentials not configured");
        return res
          .status(500)
          .json({ message: "Email service not configured. Please contact support." });
      }
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const codeHash = await bcrypt.hash(otp, 10);
      await OtpToken.findOneAndUpdate(
        { email },
        {
          codeHash,
          expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
          attempts: 0,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      await sendOtpMail(email, otp);
      logger.info(`OTP issued for ${email}`);
      res.json({ message: "OTP sent" });
    } catch (e) {
      logger.error(e);
      next(e);
    }
  }
);

router.post(
  "/register",
  registerValidators,
  handleValidation,
  async (req, res, next) => {
    try {
      const { name, email, password, phone, city, otp } = req.body;
      const normalizedEmail = email.trim().toLowerCase();
      const otpEntry = await OtpToken.findOne({ email: normalizedEmail });
      if (!otpEntry || otpEntry.expiresAt < new Date()) {
        if (otpEntry) await otpEntry.deleteOne();
        logger.warn(`Expired OTP attempt for ${normalizedEmail}`);
        return res
          .status(400)
          .json({ message: "OTP expired or not requested for this email" });
      }
      const match = await bcrypt.compare(String(otp), otpEntry.codeHash);
      if (!match) {
        otpEntry.attempts += 1;
        if (otpEntry.attempts >= 5) {
          await otpEntry.deleteOne();
        } else {
          await otpEntry.save();
        }
        logger.warn(`Invalid OTP for ${normalizedEmail}`);
        return res.status(400).json({ message: "Invalid OTP" });
      }
      await otpEntry.deleteOne();
      const user = await User.create({
        name: sanitizeInput(name),
        email: normalizedEmail,
        password,
        phone: phone.trim(),
        city: sanitizeInput(city),
      });
      logger.info(`New user registered ${normalizedEmail}`);
      sendAuth(res, user);
    } catch (e) {
      next(e);
    }
  }
);

router.post("/login", loginValidators, handleValidation, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      logger.warn(`Login failed for ${email} (no account)`);
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const ok = await user.comparePassword(password);
    if (!ok) {
      logger.warn(`Login failed for ${email} (bad password)`);
      return res.status(400).json({ message: "Invalid email or password" });
    }
    logger.info(`Login successful for ${email}`);
    sendAuth(res, user);
  } catch (e) {
    next(e);
  }
});

// --- profile/me
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user: formatUser(user) });
  } catch (e) {
    next(e);
  }
});

router.get(
  "/admin/users",
  requireAuth,
  requireRole("admin"),
  async (_req, res, next) => {
    try {
      const users = await User.find().sort({ createdAt: -1 });
      res.json({ users: users.map((u) => formatUser(u)) });
    } catch (e) {
      next(e);
    }
  }
);

// avatar upload setup
const dest = "uploads/avatars";
if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, dest),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_")),
});
function fileFilter(req, file, cb) {
  if (!/^image\//.test(file.mimetype)) return cb(new Error("Images only"));
  cb(null, true);
}
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.put(
  "/me",
  requireAuth,
  upload.single("avatar"),
  async (req, res, next) => {
    try {
      const patch = {};
      ["name", "phone", "city", "bio"].forEach((k) => {
        if (k in req.body) patch[k] = req.body[k];
      });
      if ("name" in patch) patch.name = sanitizeInput(patch.name);
      if ("city" in patch) patch.city = sanitizeInput(patch.city);
      if ("bio" in patch) patch.bio = sanitizeInput(patch.bio);
      if ("phone" in patch) patch.phone = patch.phone?.trim();
      if (req.file) {
        patch.avatarUrl = `/uploads/avatars/${path.basename(req.file.path)}`;
      }
      const user = await User.findByIdAndUpdate(req.user.id, patch, {
        new: true,
        runValidators: true,
      });
      if (!user) return res.status(404).json({ message: "User not found" });
      res.json({ user: formatUser(user) });
    } catch (e) {
      next(e);
    }
  }
);

router.post("/logout", requireAuth, (req, res) => {
  res.clearCookie("token", { ...cookieOptions, maxAge: undefined });
  logger.info(`Logout for user ${req.user?.id || "anonymous"}`);
  res.json({ ok: true });
});

export default router;
