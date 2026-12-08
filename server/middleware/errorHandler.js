export function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    error: `API route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, req, res, next) {
  console.error(`[SERVER ERROR] ${err.name || "Error"}: ${err.message}`);

  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        success: false,
        error: "File upload exceeds maximum allowed size (5 MB limit)."
      });
    }
    return res.status(400).json({
      success: false,
      error: `Upload error: ${err.message}`
    });
  }

  if (err.message && (err.message.includes("Invalid file format") || err.message.includes("File extension not permitted"))) {
    return res.status(400).json({
      success: false,
      error: err.message
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      error: `Invalid resource identifier format: "${err.value}". Expected a valid 24-character hexadecimal ID.`
    });
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      success: false,
      error: messages.join("; ") || "Schema validation failed."
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({
      success: false,
      error: `An entry with this ${field} already exists.`
    });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      error: "Invalid authentication token. Please sign in again."
    });
  }
  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      error: "Authentication token has expired. Please sign in again."
    });
  }

  const status = err.statusCode || err.status || 500;
  const message = status === 500 && process.env.NODE_ENV === "production"
    ? "Internal server error occurred."
    : err.message || "An unexpected error occurred.";

  res.status(status).json({
    success: false,
    error: message
  });
}
