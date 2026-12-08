import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { config } from "../config/env.js";

const uploadDirectory = path.resolve(config.uploadDir);
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp"
]);

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp"
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },
  filename: (req, file, cb) => {
    const randomHex = crypto.randomBytes(16).toString("hex");
    const sanitizedExt = path.extname(file.originalname).toLowerCase();
    
    if (!ALLOWED_EXTENSIONS.has(sanitizedExt)) {
      return cb(new Error("File extension not permitted."));
    }

    const safeFilename = `doc_${Date.now()}_${randomHex}${sanitizedExt}`;
    cb(null, safeFilename);
  }
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new Error("Invalid file format. Only PDF, PNG, JPG, JPEG, and WebP architectural files are accepted.")
    );
  }

  cb(null, true);
}

export const uploadAttachment = multer({
  storage,
  limits: {
    fileSize: config.maxFileSizeBytes
  },
  fileFilter
});
