import mongoose from "mongoose";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { config } from "./env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let isConnected = false;
let localMongoServer = null;
let databaseMode = "disconnected";
let activeDatabaseMode = "disconnected";

function resolveConnectedMode() {
  if (activeDatabaseMode && activeDatabaseMode !== "disconnected") {
    return activeDatabaseMode;
  }
  if (localMongoServer) return "local-persistent";
  const host = mongoose.connection?.host || "";
  if (host.includes("mongodb.net") || config.mongoUri.startsWith("mongodb+srv://")) {
    return "atlas";
  }
  return "mongodb";
}

mongoose.connection.on("connected", () => {
  isConnected = true;
  databaseMode = resolveConnectedMode();
});

mongoose.connection.on("reconnected", () => {
  isConnected = true;
  databaseMode = resolveConnectedMode();
});

mongoose.connection.on("disconnected", () => {
  isConnected = false;
  databaseMode = "disconnected";
});

mongoose.connection.on("error", (err) => {
  isConnected = false;
  console.error(`[DATABASE ERROR] Connection error: ${err.message}`);
});

export function isPlaceholderUri(uri) {
  if (!uri || typeof uri !== "string" || !uri.trim()) return true;
  const trimmed = uri.trim();
  return (
    trimmed.includes("<") ||
    trimmed.includes(">") ||
    trimmed.includes("username:password") ||
    trimmed.includes("<username>") ||
    trimmed.includes("<password>") ||
    trimmed.includes("cluster0.mongodb.net") ||
    trimmed.includes("craftique-cluster.mongodb.net") ||
    trimmed.includes("replace_with_") ||
    trimmed.includes("your-cluster") ||
    (!trimmed.startsWith("mongodb://") && !trimmed.startsWith("mongodb+srv://"))
  );
}

async function startLocalFallbackMongo() {
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const dbPath = path.resolve(__dirname, "../.mongodb-data");
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath, { recursive: true });
  }
  try {
    localMongoServer = await MongoMemoryServer.create({
      instance: {
        dbName: "craftique",
        dbPath,
        storageEngine: "wiredTiger"
      }
    });
  } catch (_) {
    localMongoServer = await MongoMemoryServer.create({
      instance: {
        dbName: "craftique"
      }
    });
  }
  return localMongoServer.getUri("craftique");
}

export async function connectDB() {
  if (isPlaceholderUri(config.mongoUri)) {
    isConnected = false;
    databaseMode = "disconnected";
    console.warn("[DATABASE NOTICE] MONGODB_URI is not configured or contains placeholder credentials. Persistence disabled (fail-closed mode).");
    return false;
  }

  try {
    const conn = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 4000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10
    });
    isConnected = true;
    activeDatabaseMode = config.mongoUri.startsWith("mongodb+srv://") ? "atlas" : "mongodb";
    databaseMode = activeDatabaseMode;
    console.log(`[DATABASE INFO] MongoDB Connected (${databaseMode}): ${conn.connection.host} (readyState=${mongoose.connection.readyState})`);
    return true;
  } catch (error) {
    isConnected = false;
    databaseMode = "disconnected";
    console.error(`[DATABASE ERROR] Primary MongoDB Connection Failed: ${error.message}`);

    if (config.nodeEnv === "production") {
      console.error("[DATABASE FATAL] Production mode does not permit local fallback databases. Verify MongoDB Atlas connectivity and IP whitelist.");
      return false;
    }

    if (config.allowLocalDbFallback) {
      try {
        console.log("[DATABASE INFO] ALLOW_LOCAL_DB_FALLBACK=true (development only). Starting local persistent MongoDB server...");
        const localUri = await startLocalFallbackMongo();
        activeDatabaseMode = "local-persistent";
        const localConn = await mongoose.connect(localUri, {
          dbName: "craftique",
          serverSelectionTimeoutMS: 5000,
          socketTimeoutMS: 45000,
          maxPoolSize: 10
        });
        isConnected = true;
        databaseMode = activeDatabaseMode;
        console.log(`[DATABASE INFO] MongoDB Connected (Local Persistent Instance): ${localConn.connection.host}:${localConn.connection.port}/${localConn.connection.name} (readyState=${mongoose.connection.readyState})`);
        return true;
      } catch (fallbackErr) {
        isConnected = false;
        databaseMode = "disconnected";
        console.error(`[DATABASE ERROR] Local MongoDB Fallback Failed: ${fallbackErr.message}`);
        return false;
      }
    } else {
      console.warn("[DATABASE NOTICE] Local fallback is disabled (set ALLOW_LOCAL_DB_FALLBACK=true in development to enable).");
    }

    return false;
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export function getDatabaseMode() {
  return isDatabaseConnected() ? resolveConnectedMode() : "disconnected";
}

export async function closeDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    isConnected = false;
    console.log("[DATABASE INFO] MongoDB connection closed.");
  }
  if (localMongoServer) {
    try {
      await localMongoServer.stop();
      localMongoServer = null;
    } catch (_) {}
  }
}
