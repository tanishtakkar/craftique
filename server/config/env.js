import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "5000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: (process.env.MONGODB_URI || "").trim().replace(/^MONGODB_URI=/i, ""),
  allowLocalDbFallback:
    (process.env.NODE_ENV || "development") !== "production" &&
    String(process.env.ALLOW_LOCAL_DB_FALLBACK || "false").toLowerCase() === "true",
  jwtSecret: process.env.JWT_SECRET || "craftique_default_dev_secret_2026",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  maxFileSizeBytes: parseInt(process.env.MAX_FILE_SIZE_BYTES || "5242880", 10),
  uploadDir: process.env.UPLOAD_DIR || "./server/uploads",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  appBaseUrl: (process.env.APP_BASE_URL || `${process.env.CLIENT_ORIGIN || "http://localhost:3000"}/craftique`).replace(/\/+$/, ""),
  emailVerificationTtlHours: Math.max(1, parseInt(process.env.EMAIL_VERIFICATION_TTL_HOURS || "24", 10) || 24),
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: String(process.env.SMTP_SECURE || "false").toLowerCase() === "true",
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || "CRAFTIQUE <no-reply@craftique.local>"
  }
};

export function validateEnv() {
  const missing = [];
  if (!config.jwtSecret) missing.push("JWT_SECRET");
  if (isNaN(config.port) || config.port < 1 || config.port > 65535) {
    console.warn("[CONFIG WARNING] Invalid PORT value detected; falling back to 5000.");
    config.port = 5000;
  }

  if (missing.length > 0) {
    console.warn(`[CONFIG WARNING] Missing recommended environment variables: ${missing.join(", ")}`);
  }

  if (config.nodeEnv === "production") {
    if (!config.mongoUri) {
      throw new Error("[FATAL CONFIG] MONGODB_URI must be configured in production mode.");
    }
    if (config.jwtSecret === "craftique_default_dev_secret_2026" || config.jwtSecret.length < 32) {
      throw new Error("[FATAL SECURITY] A secure random JWT_SECRET (min 32 chars) is required in production mode.");
    }
  }
}
