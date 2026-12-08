import fs from "fs";
import path from "path";

export function validateFileSignature(filePath, originalName) {
  let fd = null;
  try {
    const ext = path.extname(originalName).toLowerCase();
    const buffer = Buffer.alloc(12);
    fd = fs.openSync(filePath, "r");
    fs.readSync(fd, buffer, 0, 12, 0);

    if (ext === ".pdf") {
      return buffer.slice(0, 5).toString("ascii") === "%PDF-";
    }
    if (ext === ".png") {
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    }
    if (ext === ".jpg" || ext === ".jpeg") {
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (ext === ".webp") {
      const isRiff = buffer.slice(0, 4).toString("ascii") === "RIFF";
      const isWebp = buffer.slice(8, 12).toString("ascii") === "WEBP";
      return isRiff && isWebp;
    }
    return false;
  } catch (err) {
    console.warn(`[FILE VALIDATION WARN] Signature verification failed: ${err.message}`);
    return false;
  } finally {
    if (fd !== null) {
      try {
        fs.closeSync(fd);
      } catch (closeErr) {
        console.warn(`[FILE VALIDATION WARN] Could not close file descriptor: ${closeErr.message}`);
      }
    }
  }
}
