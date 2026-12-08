import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

export function parseBearerToken(authHeader) {
  if (!authHeader) return { present: false, token: null, malformed: false };
  if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
    return { present: true, token: null, malformed: true };
  }
  const token = authHeader.slice(7).trim();
  return { present: true, token: token || null, malformed: !token };
}

export function verifyOptionalToken(req) {
  const parsed = parseBearerToken(req.headers.authorization);
  if (!parsed.present) {
    return { user: null, error: null };
  }
  if (parsed.malformed) {
    return { user: null, error: { status: 401, message: "Invalid authentication header format." } };
  }

  try {
    const decoded = jwt.verify(parsed.token, config.jwtSecret);
    return { user: decoded, error: null };
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return { user: null, error: { status: 401, message: "Session expired. Please sign in again." } };
    }
    return { user: null, error: { status: 401, message: "Invalid authentication credentials." } };
  }
}
