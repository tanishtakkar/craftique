import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { config } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { isDatabaseConnected } from "../config/db.js";

const router = Router();

const authRateBuckets = new Map();

function authRateLimiter(req, res, next) {
  const ip = req.ip || req.socket?.remoteAddress || "unknown";
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxRequests = config.nodeEnv === "production" ? 30 : 200;

  let bucket = authRateBuckets.get(ip);
  if (!bucket || now - bucket.start > windowMs) {
    bucket = { count: 1, start: now };
    authRateBuckets.set(ip, bucket);
    return next();
  }

  bucket.count += 1;
  if (bucket.count > maxRequests) {
    return res.status(429).json({
      success: false,
      error: "Too many authentication attempts. Please try again later."
    });
  }
  return next();
}

const SEEDED_DEMO_USERS = [
  {
    name: "Amanjot Singh",
    email: "amanjot@craftique.local",
    password: "Password@123",
    role: "homeowner",
    location: "Chandigarh"
  },
  {
    name: "Vikram Malhotra",
    email: "vikram@apexstructural.local",
    password: "Password@123",
    role: "builder",
    location: "Mohali"
  },
  {
    name: "Ar. Maya Sharma",
    email: "maya@architects.local",
    password: "Password@123",
    role: "professional",
    location: "Panchkula"
  },
  {
    name: "Apex Structural Ltd.",
    email: "apex@craftique.demo",
    password: "password123",
    role: "builder",
    location: "Chandigarh"
  },
  {
    name: "Northline Builders",
    email: "northline@craftique.demo",
    password: "password123",
    role: "builder",
    location: "Mohali"
  },
  {
    name: "UrbanFrame Construction",
    email: "urbanframe@craftique.demo",
    password: "password123",
    role: "builder",
    location: "Panchkula"
  },
  {
    name: "Maya Sharma",
    email: "maya@craftique.demo",
    password: "password123",
    role: "professional",
    location: "Chandigarh"
  },
  {
    name: "Arjun Design Studio",
    email: "arjun@craftique.demo",
    password: "password123",
    role: "professional",
    location: "Mohali"
  },
  {
    name: "Rohan Electrical Services",
    email: "rohan@craftique.demo",
    password: "password123",
    role: "professional",
    location: "Panchkula"
  }
];

export async function ensureDemoUsersSeeded() {
  if (config.nodeEnv === "production") return;
  if (!isDatabaseConnected()) return;
  try {
    for (const demo of SEEDED_DEMO_USERS) {
      const exists = await User.findOne({ email: demo.email });
      if (!exists) {
        const passwordHash = await bcrypt.hash(demo.password, 10);
        await User.create({
          name: demo.name,
          email: demo.email,
          passwordHash,
          role: demo.role,
          location: demo.location
        });
        console.log(`[SEED INFO] Seeded demo user: ${demo.email}`);
      }
    }
  } catch (err) {
    console.warn(`[SEED WARN] Could not seed demo users: ${err.message}`);
  }
}

router.post("/register", authRateLimiter, async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword, role, location } = req.body || {};

    if (typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({ success: false, error: "Full name must be at least 2 characters." });
    }
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ success: false, error: "Please provide a valid email address." });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ success: false, error: "Password must be at least 6 characters in length." });
    }
    if (typeof confirmPassword !== "string" || password !== confirmPassword) {
      return res.status(400).json({ success: false, error: "Passwords do not match." });
    }
    if (typeof role !== "string" || !["homeowner", "builder", "professional"].includes(role.toLowerCase())) {
      return res.status(400).json({ success: false, error: "Role must be homeowner, builder, or professional." });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        error: "Database is currently disconnected. Please verify MONGODB_URI connection."
      });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: trimmedEmail });
    if (existing) {
      return res.status(409).json({ success: false, error: "An account with this email address already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: trimmedEmail,
      passwordHash,
      role: role.toLowerCase(),
      location: location || "Chandigarh"
    });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    res.status(201).json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
        token
      }
    });
  } catch (error) {
    next(error);
  }
});

router.post("/login", authRateLimiter, async (req, res, next) => {
  try {
    const { email, password, role } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ success: false, error: "Email and password are required." });
    }
    if (role !== undefined && role !== null && typeof role !== "string") {
      return res.status(400).json({ success: false, error: "Invalid role parameter." });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        error: "Database service is not connected. Please verify database configuration."
      });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: trimmedEmail });

    if (!user) {
      return res.status(401).json({ success: false, error: "Invalid email or password credentials." });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: "Invalid email or password credentials." });
    }

    if (role && user.role.toLowerCase() !== role.toLowerCase()) {
      return res.status(403).json({
        success: false,
        error: `Account is registered as ${user.role}, but attempted login as ${role}.`
      });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    res.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
        companyName: user.companyName || "",
        token
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: "User account no longer exists." });
    }

    res.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
        companyName: user.companyName || ""
      }
    });
  } catch (error) {
    next(error);
  }
});

router.put("/me", requireAuth, async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const { name, location, companyName } = req.body || {};
    if (name !== undefined && (typeof name !== "string" || name.trim().length < 2)) {
      return res.status(400).json({ success: false, error: "Full name must be at least 2 characters." });
    }
    if (location !== undefined && typeof location !== "string") {
      return res.status(400).json({ success: false, error: "Location must be a valid text string." });
    }
    if (companyName !== undefined && typeof companyName !== "string") {
      return res.status(400).json({ success: false, error: "Company name must be a valid text string." });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: "User account no longer exists." });
    }

    if (name !== undefined) user.name = name.trim();
    if (location !== undefined) user.location = location.trim() || "Chandigarh";
    if (companyName !== undefined) user.companyName = companyName.trim();
    await user.save();

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    res.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
        companyName: user.companyName || "",
        token
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
