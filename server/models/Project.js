import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Request"
    },
    quoteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quote",
      unique: true,
      sparse: true
    },
    homeownerId: {
      type: String,
      required: true
    },
    providerId: {
      type: String,
      required: true
    },
    homeownerName: {
      type: String,
      default: "Homeowner"
    },
    providerName: {
      type: String,
      default: "Assigned Provider"
    },
    providerRole: {
      type: String,
      default: "builder"
    },
    projectType: {
      type: String,
      default: "General Construction"
    },
    budget: {
      type: Number,
      default: 0
    },
    timeline: {
      type: String,
      default: "3 Months"
    },
    scope: {
      type: String,
      default: ""
    },
    notes: {
      type: String,
      default: ""
    },
    location: {
      type: String,
      default: "Chandigarh"
    },
    stage: {
      type: String,
      enum: ["Inception", "Civil Foundation", "Structural Framing", "MEP Installation", "Finishing", "Handover"],
      default: "Inception"
    },
    status: {
      type: String,
      enum: ["active", "completed", "paused"],
      default: "active"
    }
  },
  {
    timestamps: true
  }
);

projectSchema.index({ homeownerId: 1, createdAt: -1 });
projectSchema.index({ providerId: 1, createdAt: -1 });

projectSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id ? ret._id.toString() : ret.id;
    delete ret.__v;
    return ret;
  }
});

export const Project = mongoose.models.Project || mongoose.model("Project", projectSchema);
