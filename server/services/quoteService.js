import mongoose from "mongoose";
import { Project } from "../models/Project.js";

export function supportsTransactions() {
  try {
    const topologyType = mongoose.connection?.client?.topology?.description?.type;
    return topologyType === "ReplicaSetWithPrimary" || topologyType === "Sharded";
  } catch {
    return false;
  }
}

function buildProjectPayloadFromQuote(quote) {
  return {
    title: quote.title,
    requestId: quote.requestId,
    quoteId: quote._id,
    homeownerId: quote.homeownerId,
    homeownerName: quote.homeownerName || "Homeowner",
    providerId: quote.providerId,
    providerName: quote.providerName || "Assigned Provider",
    providerRole: quote.providerRole || "builder",
    projectType: quote.projectType || "General Construction",
    location: quote.location || "Chandigarh",
    budget: Number(quote.amount || 0),
    timeline: quote.timeline || "3 Months",
    scope: quote.description || "",
    notes: quote.notes || "",
    stage: "Inception",
    status: "active"
  };
}

export async function processQuoteAcceptance(quote, options = {}) {
  const {
    ProjectModel = Project,
    session = null,
    useTransaction = false
  } = options;

  if (useTransaction && session) {
    quote.status = "accepted";
    await quote.save({ session });

    let project = await ProjectModel.findOne({ quoteId: quote._id }).session(session);
    if (!project) {
      const created = await ProjectModel.create([buildProjectPayloadFromQuote(quote)], { session });
      project = created[0];
    }
    return { quote, project };
  }

  let project = null;
  let projectCreatedInThisOperation = false;

  try {
    project = await ProjectModel.findOne({ quoteId: quote._id });
    if (!project) {
      project = await ProjectModel.create(buildProjectPayloadFromQuote(quote));
      projectCreatedInThisOperation = true;
    }
  } catch (projectErr) {
    throw new Error(`Project initialization failed: ${projectErr.message}. Quote acceptance aborted.`);
  }

  try {
    quote.status = "accepted";
    await quote.save();
  } catch (quoteErr) {
    if (projectCreatedInThisOperation && project?._id && typeof ProjectModel.findByIdAndDelete === "function") {
      try {
        await ProjectModel.findByIdAndDelete(project._id);
      } catch (cleanupErr) {
        console.error(`[COMPENSATION FAIL] Could not clean up project ${project._id}: ${cleanupErr.message}`);
      }
    }
    throw new Error(`Failed to update quote status: ${quoteErr.message}. Project initialization rolled back.`);
  }

  return { quote, project };
}
