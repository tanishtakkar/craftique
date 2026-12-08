import { Router } from "express";
import { Project } from "../models/Project.js";
import { requireAuth } from "../middleware/auth.js";
import { isDatabaseConnected } from "../config/db.js";

const router = Router();

export const ALLOWED_STAGES = [
  "Inception",
  "Civil Foundation",
  "Structural Framing",
  "MEP Installation",
  "Finishing",
  "Handover"
];

export function validateStageTransition(currentStage, newStage) {
  if (!newStage || !ALLOWED_STAGES.includes(newStage)) {
    return {
      valid: false,
      error: `Invalid project stage: "${newStage}". Permitted stages are: ${ALLOWED_STAGES.join(", ")}.`
    };
  }

  if (currentStage === "Handover") {
    return {
      valid: false,
      error: "Cannot alter stage of a completed project that has reached Handover."
    };
  }

  const currentIdx = ALLOWED_STAGES.indexOf(currentStage);
  const targetIdx = ALLOWED_STAGES.indexOf(newStage);

  if (currentIdx !== -1) {
    if (targetIdx < currentIdx) {
      return {
        valid: false,
        error: `Invalid stage regression: cannot move backward from "${currentStage}" to "${newStage}".`
      };
    }

    if (targetIdx === currentIdx) {
      return {
        valid: false,
        error: `Project is already at stage "${currentStage}". Stages must advance sequentially.`
      };
    }

    if (targetIdx > currentIdx + 1) {
      return {
        valid: false,
        error: `Invalid stage progression: cannot skip stages from "${currentStage}" to "${newStage}". Stages must advance sequentially.`
      };
    }
  }

  return {
    valid: true,
    isCompleted: newStage === "Handover"
  };
}

router.get("/", requireAuth, async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database unavailable." });
    }

    const userRole = (req.user.role || "").toLowerCase();
    const userId = req.user.id;
    const query = {};

    if (userRole === "homeowner") {
      query.homeownerId = userId;
    } else if (userRole === "builder" || userRole === "professional") {
      query.providerId = userId;
    } else {
      return res.status(403).json({
        success: false,
        error: "Access denied. Role not authorized to view projects."
      });
    }

    const projects = await Project.find(query).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database unavailable." });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: "Project not found." });
    }

    const userId = req.user.id;
    if (project.homeownerId !== userId && project.providerId !== userId) {
      return res.status(403).json({
        success: false,
        error: "Access denied. You are not a participant in this project."
      });
    }

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    next(error);
  }
});

router.put("/:id/stage", requireAuth, async (req, res, next) => {
  try {
    const { stage } = req.body;
    if (!stage || !ALLOWED_STAGES.includes(stage)) {
      return res.status(400).json({
        success: false,
        error: `Invalid project stage: "${stage}". Permitted stages are: ${ALLOWED_STAGES.join(", ")}.`
      });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: "Project not found." });
    }

    const userId = req.user.id;
    if (project.providerId !== userId && project.homeownerId !== userId) {
      return res.status(403).json({
        success: false,
        error: "Access denied. You are not a participant in this project."
      });
    }

    const transitionCheck = validateStageTransition(project.stage, stage);
    if (!transitionCheck.valid) {
      return res.status(400).json({
        success: false,
        error: transitionCheck.error
      });
    }

    project.stage = stage;
    if (transitionCheck.isCompleted) {
      project.status = "completed";
    }

    await project.save();

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    next(error);
  }
});

export default router;
