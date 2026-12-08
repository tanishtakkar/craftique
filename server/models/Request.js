import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    path: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const requestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required."],
      trim: true,
      minlength: [4, "Project title must be at least 4 characters."]
    },
    serviceType: {
      type: String,
      required: [true, "Service type is required."],
      trim: true
    },
    location: {
      type: String,
      required: [true, "Site location is required."],
      trim: true
    },
    budget: {
      type: String,
      required: [true, "Estimated budget is required."],
      trim: true
    },
    description: {
      type: String,
      required: [true, "Scope description is required."],
      trim: true,
      minlength: [15, "Scope description must be at least 15 characters."]
    },
    status: {
      type: String,
      enum: ["Pending Review", "Under Evaluation", "Scope Approved", "Declined"],
      default: "Pending Review"
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    creatorName: {
      type: String,
      default: "Homeowner"
    },
    homeownerId: {
      type: String,
      default: ""
    },
    homeownerName: {
      type: String,
      default: "Homeowner"
    },
    providerId: {
      type: String,
      default: ""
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
    attachments: [attachmentSchema]
  },
  {
    timestamps: true
  }
);

requestSchema.virtual("formattedCreatedAt").get(function () {
  return this.createdAt ? this.createdAt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }) : "Recent";
});

requestSchema.index({ createdBy: 1, createdAt: -1 });
requestSchema.index({ homeownerId: 1 });
requestSchema.index({ providerId: 1 });
requestSchema.index({ status: 1 });

requestSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id ? ret._id.toString() : ret.id;
    ret.createdAt = ret.formattedCreatedAt || ret.createdAt;
    if (Array.isArray(ret.attachments)) {
      ret.attachments = ret.attachments.map((att) => {
        const clean = { ...att };
        delete clean.path;
        return clean;
      });
    }
    delete ret.__v;
    return ret;
  }
});

export const RequestModel = mongoose.models.Request || mongoose.model("Request", requestSchema);
