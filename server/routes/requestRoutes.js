import { Router } from "express";
import path from "path";
import fs from "fs";
import mongoose from "mongoose";
import { RequestModel } from "../models/Request.js";
import { uploadAttachment } from "../middleware/upload.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import { isDatabaseConnected } from "../config/db.js";
import { config } from "../config/env.js";
import { validateFileSignature } from "../utils/fileValidation.js";
import { verifyOptionalToken } from "../utils/tokenHelper.js";

const router = Router();

const SEED_REQUESTS = [
  {
    title: "Luxury Penthouse Interior Finishing",
    serviceType: "Interior Architecture",
    location: "Sector 9, Chandigarh",
    budget: "18,50,000",
    description: "Custom Italian marble flooring, bespoke acoustic wall paneling, and integrated ambient lighting systems.",
    status: "Pending Review"
  },
  {
    title: "Multi-Storey Structural Foundation",
    serviceType: "Structural Engineering",
    location: "Phase 7, Mohali",
    budget: "45,00,000",
    description: "Reinforced concrete pile foundations and retaining walls for commercial office complex.",
    status: "Under Evaluation"
  },
  {
    title: "Sustainable Villa Architectural Plans",
    serviceType: "Architectural Design",
    location: "Sector 4, Panchkula",
    budget: "12,00,000",
    description: "Complete passive solar architectural blueprints and municipal sanction drawings.",
    status: "Scope Approved"
  }
];

export async function ensureRequestsSeeded() {
  if (config.nodeEnv === "production") return;
  if (!isDatabaseConnected()) return;

  try {
    const count = await RequestModel.countDocuments();
    if (count === 0) {
      await RequestModel.insertMany(SEED_REQUESTS);
      console.log("[SEED INFO] Seeded initial service requests into database.");
    }
  } catch (err) {
    console.warn(`[SEED WARN] Could not seed requests: ${err.message}`);
  }
}

router.get("/", async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        error: "Database is unavailable. Cannot retrieve persistent requests."
      });
    }

    const { status, serviceType, page, limit } = req.query;
    const query = {};
    if (status !== undefined) {
      if (typeof status !== "string") {
        return res.status(400).json({ success: false, error: "Invalid status filter parameter." });
      }
      query.status = status;
    }
    if (serviceType !== undefined) {
      if (typeof serviceType !== "string") {
        return res.status(400).json({ success: false, error: "Invalid serviceType filter parameter." });
      }
      query.serviceType = serviceType;
    }

    const { user: optionalUser } = verifyOptionalToken(req);
    if (optionalUser && (optionalUser.role || "").toLowerCase() === "homeowner") {
      const uid = String(optionalUser.id);
      const ownerClauses = [{ homeownerId: uid }];
      if (mongoose.Types.ObjectId.isValid(uid)) {
        ownerClauses.push({ createdBy: new mongoose.Types.ObjectId(uid) });
      }
      query.$or = ownerClauses;
    }

    const cursor = RequestModel.find(query).sort({ createdAt: -1 });
    if (page !== undefined || limit !== undefined) {
      const pageNum = Math.max(1, parseInt(String(page || "1"), 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(String(limit || "20"), 10) || 20));
      const total = await RequestModel.countDocuments(query);
      const requests = await cursor.skip((pageNum - 1) * limitNum).limit(limitNum);
      return res.json({
        success: true,
        count: requests.length,
        pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
        data: requests
      });
    }

    const requests = await cursor;
    res.json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAuth, requireRole("homeowner"), uploadAttachment.single("attachment"), async (req, res, next) => {
  try {
    const { title, serviceType, projectType, location, budget, description, providerId, providerName, providerRole } = req.body;
    const resolvedServiceType = serviceType || projectType;

    const cleanupUploadedFile = () => {
      if (req.file && fs.existsSync(req.file.path)) {
        try { fs.unlinkSync(req.file.path); } catch (_) {}
      }
    };

    if (!title || title.trim().length < 4) {
      cleanupUploadedFile();
      return res.status(400).json({ success: false, error: "Project title must be at least 4 characters." });
    }
    if (!resolvedServiceType) {
      cleanupUploadedFile();
      return res.status(400).json({ success: false, error: "Service type is required." });
    }
    if (!location || !location.trim()) {
      cleanupUploadedFile();
      return res.status(400).json({ success: false, error: "Site location is required." });
    }
    if (!budget || !budget.trim()) {
      cleanupUploadedFile();
      return res.status(400).json({ success: false, error: "Estimated budget is required." });
    }
    if (!description || description.trim().length < 15) {
      cleanupUploadedFile();
      return res.status(400).json({ success: false, error: "Scope description must be at least 15 characters." });
    }

    if (req.file) {
      const isValidSignature = validateFileSignature(req.file.path, req.file.originalname);
      if (!isValidSignature) {
        cleanupUploadedFile();
        return res.status(400).json({
          success: false,
          error: "Uploaded file content signature does not match permitted document types (.pdf, .png, .jpg, .jpeg, .webp)."
        });
      }
    }

    if (!isDatabaseConnected()) {
      cleanupUploadedFile();
      return res.status(503).json({
        success: false,
        error: "Database is currently disconnected. Cannot persist service request."
      });
    }

    const attachments = [];
    if (req.file) {
      attachments.push({
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        path: req.file.path
      });
    }

    const newRequest = await RequestModel.create({
      title: title.trim(),
      serviceType: resolvedServiceType.trim(),
      projectType: (projectType || resolvedServiceType).trim(),
      location: location.trim(),
      budget: budget.trim(),
      description: description.trim(),
      status: "Pending Review",
      createdBy: req.user.id,
      creatorName: req.user.name || "Homeowner",
      homeownerId: req.user.id,
      homeownerName: req.user.name || "Homeowner",
      providerId: providerId ? String(providerId).trim() : "",
      providerName: providerName ? String(providerName).trim() : "Assigned Provider",
      providerRole: providerRole ? String(providerRole).trim() : "builder",
      attachments
    });

    res.status(201).json({
      success: true,
      data: newRequest
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch (_) {}
    }
    next(error);
  }
});

router.put("/:id", requireAuth, requireRole("homeowner"), async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const request = await RequestModel.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: "Service request not found." });
    }

    if (!request.createdBy || request.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Access denied. Only the owning homeowner can edit this request."
      });
    }

    if (request.status === "Scope Approved") {
      return res.status(400).json({
        success: false,
        error: "Approved service requests cannot be edited."
      });
    }

    const { title, serviceType, projectType, location, budget, description } = req.body || {};
    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length < 4 || title.trim().length > 150) {
        return res.status(400).json({ success: false, error: "Project title must be between 4 and 150 characters." });
      }
      request.title = title.trim();
    }
    if (serviceType !== undefined) {
      if (typeof serviceType !== "string" || !serviceType.trim()) {
        return res.status(400).json({ success: false, error: "Service type must be a non-empty string." });
      }
      request.serviceType = serviceType.trim();
    }
    if (projectType !== undefined && typeof projectType === "string" && projectType.trim()) {
      request.projectType = projectType.trim();
    }
    if (location !== undefined) {
      if (typeof location !== "string" || !location.trim() || location.trim().length > 120) {
        return res.status(400).json({ success: false, error: "Site location must be between 1 and 120 characters." });
      }
      request.location = location.trim();
    }
    if (budget !== undefined) {
      if (typeof budget !== "string" || !budget.trim() || budget.trim().length > 60) {
        return res.status(400).json({ success: false, error: "Estimated budget must be a valid string." });
      }
      request.budget = budget.trim();
    }
    if (description !== undefined) {
      if (typeof description !== "string" || description.trim().length < 15 || description.trim().length > 2000) {
        return res.status(400).json({ success: false, error: "Scope description must be between 15 and 2000 characters." });
      }
      request.description = description.trim();
    }

    await request.save();
    res.json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
});

router.put("/:id/status", requireAuth, async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const validStatuses = ["Pending Review", "Under Evaluation", "Scope Approved", "Declined"];
    
    if (typeof status !== "string" || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Status must be one of: ${validStatuses.join(", ")}`
      });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const request = await RequestModel.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: "Service request not found." });
    }

    const isOwner = request.createdBy && request.createdBy.toString() === req.user.id;
    const isProviderRole = req.user.role === "builder" || req.user.role === "professional";
    const hasSpecificProviderObjectId = request.providerId && mongoose.Types.ObjectId.isValid(request.providerId);
    const isTargetProvider = hasSpecificProviderObjectId
      ? request.providerId === req.user.id
      : isProviderRole;

    if (request.createdBy && !isOwner && !isTargetProvider) {
      return res.status(403).json({
        success: false,
        error: "Access denied. You cannot modify another user's request."
      });
    }

    request.status = status;
    await request.save();

    res.json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const request = await RequestModel.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: "Service request not found." });
    }

    if (request.createdBy && request.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Access denied. You cannot delete another user's request."
      });
    }

    if (request.attachments && request.attachments.length > 0) {
      for (const att of request.attachments) {
        if (att.path && fs.existsSync(att.path)) {
          const otherRefCount = await RequestModel.countDocuments({
            _id: { $ne: request._id },
            "attachments.filename": att.filename
          });
          if (otherRefCount === 0) {
            try { fs.unlinkSync(att.path); } catch (_) {}
          }
        }
      }
    }

    await RequestModel.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Service request deleted successfully."
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id/attachment/:filename", requireAuth, async (req, res, next) => {
  try {
    const rawFilename = req.params.filename;
    if (rawFilename.includes("..") || rawFilename.includes("/") || rawFilename.includes("\\")) {
      return res.status(400).json({ success: false, error: "Invalid attachment filename parameter." });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const request = await RequestModel.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: "Service request not found." });
    }

    const isOwner = request.createdBy && request.createdBy.toString() === req.user.id;
    const isPermittedRole = req.user.role === "builder" || req.user.role === "professional";

    if (!isOwner && !isPermittedRole) {
      return res.status(403).json({
        success: false,
        error: "Access denied. You are not authorized to access attachments for this request."
      });
    }

    const safeFilename = path.basename(rawFilename);
    const attachment = (request.attachments || []).find((a) => a.filename === safeFilename);
    if (!attachment) {
      return res.status(404).json({
        success: false,
        error: "Attachment not associated with this service request."
      });
    }

    const uploadDirectory = path.resolve(config.uploadDir);
    const filePath = path.join(uploadDirectory, safeFilename);

    if (!filePath.startsWith(uploadDirectory) || !fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: "Requested document was not found on server."
      });
    }

    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
});

export default router;
