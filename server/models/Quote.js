import mongoose from "mongoose";

const quoteSchema = new mongoose.Schema(
  {
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Request",
      required: true
    },
    homeownerId: {
      type: String,
      required: true
    },
    homeownerName: {
      type: String,
      default: "Homeowner"
    },
    providerId: {
      type: String,
      required: true
    },
    providerName: {
      type: String,
      required: true
    },
    providerRole: {
      type: String,
      enum: ["builder", "professional"],
      required: true
    },
    title: {
      type: String,
      required: true
    },
    projectType: {
      type: String,
      default: "General Construction"
    },
    location: {
      type: String,
      default: "Chandigarh"
    },
    budget: {
      type: String,
      default: "N/A"
    },
    amount: {
      type: Number,
      required: [true, "Quoted amount is required."],
      min: [0, "Amount must be a positive number."]
    },
    timeline: {
      type: String,
      default: "3 Months"
    },
    description: {
      type: String,
      default: ""
    },
    notes: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["sent", "accepted", "rejected", "withdrawn"],
      default: "sent"
    }
  },
  {
    timestamps: true
  }
);

quoteSchema.index({ homeownerId: 1, createdAt: -1 });
quoteSchema.index({ providerId: 1, createdAt: -1 });
quoteSchema.index({ requestId: 1 });

quoteSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id ? ret._id.toString() : ret.id;
    delete ret.__v;
    return ret;
  }
});

export const Quote = mongoose.models.Quote || mongoose.model("Quote", quoteSchema);
