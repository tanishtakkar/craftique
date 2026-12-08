import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters."]
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address."]
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required."]
    },
    role: {
      type: String,
      required: [true, "Account role is required."],
      enum: {
        values: ["homeowner", "builder", "professional"],
        message: "Role must be homeowner, builder, or professional."
      }
    },
    location: {
      type: String,
      trim: true,
      default: "Chandigarh"
    },
    companyName: {
      type: String,
      trim: true
    },
    emailVerified: {
      type: Boolean
    },
    emailVerifiedAt: {
      type: Date,
      default: null
    },
    emailVerificationTokenHash: {
      type: String,
      default: null,
      select: false
    },
    emailVerificationExpiresAt: {
      type: Date,
      default: null,
      select: false
    }
  },
  {
    timestamps: true
  }
);

userSchema.index({ emailVerificationTokenHash: 1 }, { sparse: true });

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.emailVerificationTokenHash;
  delete obj.emailVerificationExpiresAt;
  delete obj.__v;
  return obj;
};

export const User = mongoose.models.User || mongoose.model("User", userSchema);
