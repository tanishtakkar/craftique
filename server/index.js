import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { config, validateEnv } from "./config/env.js";
import { connectDB, closeDB, isDatabaseConnected, getDatabaseMode } from "./config/db.js";
import authRoutes, { ensureDemoUsersSeeded } from "./routes/authRoutes.js";
import requestRoutes, { ensureRequestsSeeded } from "./routes/requestRoutes.js";
import providerRoutes from "./routes/providerRoutes.js";
import quoteRoutes from "./routes/quoteRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

validateEnv();

const app = express();
app.disable("x-powered-by");

app.use(
  cors({
    origin: (origin, callback) => {
      const isLocalNetwork = origin && /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(origin);
      if (!origin || origin === config.clientOrigin || isLocalNetwork) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"]
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "CRAFTIQUE Backend API",
    database: isDatabaseConnected() ? "connected" : "disconnected",
    databaseMode: getDatabaseMode(),
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime())
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/quotes", quoteRoutes);
app.use("/api/projects", projectRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

let server;

async function startServer() {
  const connected = await connectDB();
  if (!connected && config.nodeEnv === "production") {
    console.error("[CRAFTIQUE SERVER] Aborting production startup: required MongoDB connection failed.");
    process.exit(1);
  }
  if (connected) {
    await ensureDemoUsersSeeded();
    await ensureRequestsSeeded();
  }

  server = app.listen(config.port, () => {
    console.log(`[CRAFTIQUE SERVER] Running on http://localhost:${config.port} in ${config.nodeEnv} mode`);
    console.log(`[CRAFTIQUE SERVER] Database Status: ${isDatabaseConnected() ? "connected" : "disconnected"} (${getDatabaseMode()})`);
  });
}

startServer();

async function handleShutdown(signal) {
  console.log(`\n[CRAFTIQUE SERVER] Received ${signal}. Initiating graceful shutdown...`);
  if (server) {
    server.close(async () => {
      await closeDB();
      console.log("[CRAFTIQUE SERVER] Process terminated gracefully.");
      process.exit(0);
    });
  } else {
    await closeDB();
    process.exit(0);
  }
}

process.on("SIGINT", () => handleShutdown("SIGINT"));
process.on("SIGTERM", () => handleShutdown("SIGTERM"));

export default app;
