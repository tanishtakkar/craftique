import { Router } from "express";
import mongoose from "mongoose";
import { Quote } from "../models/Quote.js";
import { Project } from "../models/Project.js";
import { RequestModel } from "../models/Request.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import { isDatabaseConnected } from "../config/db.js";
import { supportsTransactions, processQuoteAcceptance } from "../services/quoteService.js";

export { supportsTransactions, processQuoteAcceptance };

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database unavailable." });
    }

    const { requestId } = req.query;
    const query = {};
    if (requestId !== undefined) {
      if (typeof requestId !== "string" || !mongoose.Types.ObjectId.isValid(requestId)) {
        return res.status(400).json({ success: false, error: "Invalid requestId filter parameter." });
      }
      query.requestId = requestId;
    }

    const userRole = (req.user.role || "").toLowerCase();
    const userId = req.user.id;

    if (userRole === "homeowner") {
      query.homeownerId = userId;
    } else if (userRole === "builder" || userRole === "professional") {
      query.providerId = userId;
    } else {
      return res.status(403).json({
        success: false,
        error: "Access denied. Role not authorized to view quotes."
      });
    }

    const quotes = await Quote.find(query).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: quotes.length,
      data: quotes
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", requireAuth, requireRole("builder", "professional"), async (req, res, next) => {
  try {
    const { requestId, homeownerId, homeownerName, title, projectType, location, budget, amount, timeline, description, notes } = req.body || {};

    if (typeof requestId !== "string" || !mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({ success: false, error: "A valid 24-character requestId is required." });
    }
    if (amount === undefined || amount === null || isNaN(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, error: "Valid request ID and positive quoted amount are required." });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const targetRequest = await RequestModel.findById(requestId);
    if (!targetRequest) {
      return res.status(404).json({ success: false, error: "Referenced service request was not found." });
    }

    const existingActiveQuote = await Quote.findOne({
      requestId: targetRequest._id,
      providerId: req.user.id,
      status: { $in: ["sent", "accepted"] }
    });
    if (existingActiveQuote) {
      return res.status(409).json({
        success: false,
        error: "An active quotation from your account already exists for this service request."
      });
    }

    const resolvedHomeownerId =
      targetRequest.homeownerId ||
      (targetRequest.createdBy ? targetRequest.createdBy.toString() : "") ||
      (typeof homeownerId === "string" && homeownerId.trim() ? homeownerId.trim() : "homeowner_01");

    const resolvedHomeownerName =
      targetRequest.homeownerName ||
      targetRequest.creatorName ||
      (typeof homeownerName === "string" && homeownerName.trim() ? homeownerName.trim() : "Client");

    const quote = await Quote.create({
      requestId: targetRequest._id,
      homeownerId: resolvedHomeownerId,
      homeownerName: resolvedHomeownerName,
      providerId: req.user.id,
      providerName: req.user.name,
      providerRole: req.user.role,
      title: (typeof title === "string" && title.trim()) ? title.trim() : (targetRequest.title || "Commercial Quotation"),
      projectType: (typeof projectType === "string" && projectType.trim()) ? projectType.trim() : (targetRequest.projectType || targetRequest.serviceType || "General Construction"),
      location: (typeof location === "string" && location.trim()) ? location.trim() : (targetRequest.location || "Chandigarh"),
      budget: (typeof budget === "string" && budget.trim()) ? budget.trim() : (targetRequest.budget || "N/A"),
      amount: Number(amount),
      timeline: (typeof timeline === "string" && timeline.trim()) ? timeline.trim() : "3 Months",
      description: typeof description === "string" ? description.trim() : "",
      notes: typeof notes === "string" ? notes.trim() : "",
      status: "sent"
    });

    res.status(201).json({
      success: true,
      data: quote
    });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedTransitions = ["accepted", "rejected", "withdrawn"];
    if (!status || !allowedTransitions.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status transition: "${status}". Permitted actions are: accepted, rejected, withdrawn.`
      });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const quote = await Quote.findById(req.params.id);
    if (!quote) {
      return res.status(404).json({ success: false, error: "Quote not found." });
    }

    if (["rejected", "withdrawn"].includes(quote.status)) {
      return res.status(400).json({
        success: false,
        error: `Cannot transition quote from "${quote.status}" to "${status}". Closed quotes cannot be modified.`
      });
    }

    if (quote.status === "accepted") {
      if (status !== "accepted") {
        return res.status(400).json({
          success: false,
          error: `Cannot transition quote from "accepted" to "${status}". Closed quotes cannot be modified.`
        });
      }

      const existingProject = await Project.findOne({ quoteId: quote._id });
      if (existingProject) {
        return res.status(400).json({
          success: false,
          error: "Quote has already been accepted and project is already active."
        });
      }
    }

    const userId = req.user.id;

    if (status === "accepted" || status === "rejected") {
      if (quote.homeownerId !== userId) {
        return res.status(403).json({
          success: false,
          error: "Access denied. Only the recipient homeowner can accept or reject this quote."
        });
      }
    } else if (status === "withdrawn") {
      if (quote.providerId !== userId) {
        return res.status(403).json({
          success: false,
          error: "Access denied. Only the issuing provider can withdraw this quote."
        });
      }
    }

    if (status !== "accepted") {
      quote.status = status;
      await quote.save();
      return res.json({
        success: true,
        data: quote
      });
    }

    const useTxn = supportsTransactions();
    let session = null;
    if (useTxn) {
      session = await mongoose.startSession();
      session.startTransaction();
    }

    try {
      const result = await processQuoteAcceptance(quote, {
        ProjectModel: Project,
        session,
        useTransaction: useTxn
      });

      if (useTxn && session) {
        await session.commitTransaction();
        session.endSession();
      }

      if (quote.requestId && mongoose.Types.ObjectId.isValid(quote.requestId)) {
        try {
          await RequestModel.findByIdAndUpdate(quote.requestId, { status: "Scope Approved" });
        } catch (_) {}
      }

      return res.json({
        success: true,
        data: result.quote,
        project: result.project
      });
    } catch (procErr) {
      if (useTxn && session) {
        await session.abortTransaction();
        session.endSession();
      }
      return res.status(500).json({
        success: false,
        error: procErr.message || "Failed to process quote acceptance and project initialization."
      });
    }
  } catch (error) {
    next(error);
  }
});

export default router;
