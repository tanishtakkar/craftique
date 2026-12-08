import dns from "dns";

const MAX_EMAIL_LENGTH = 254;
const MAX_LOCAL_LENGTH = 64;
const MAX_LABEL_LENGTH = 63;
const MX_LOOKUP_TIMEOUT_MS = 2500;

const RESERVED_NON_ROUTABLE_TLDS = new Set(["local", "demo", "test", "example", "localhost", "invalid"]);

export function normalizeEmail(rawEmail) {
  if (typeof rawEmail !== "string") return "";
  return rawEmail.trim().toLowerCase();
}

export function validateEmailSyntax(rawEmail) {
  const normalized = normalizeEmail(rawEmail);

  if (!normalized || normalized.length > MAX_EMAIL_LENGTH) {
    return { valid: false, normalized, error: "Please enter a valid email address." };
  }

  if (/\s/.test(normalized)) {
    return { valid: false, normalized, error: "Please enter a valid email address." };
  }

  const parts = normalized.split("@");
  if (parts.length !== 2) {
    return { valid: false, normalized, error: "Please enter a valid email address." };
  }

  const [localPart, domainPart] = parts;
  if (!localPart || !domainPart || localPart.length > MAX_LOCAL_LENGTH) {
    return { valid: false, normalized, error: "Please enter a valid email address." };
  }

  if (localPart.startsWith(".") || localPart.endsWith(".") || localPart.includes("..")) {
    return { valid: false, normalized, error: "Please enter a valid email address." };
  }

  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(localPart)) {
    return { valid: false, normalized, error: "Please enter a valid email address." };
  }

  if (domainPart.startsWith(".") || domainPart.endsWith(".") || domainPart.includes("..")) {
    return { valid: false, normalized, error: "Please enter a valid email address." };
  }

  const labels = domainPart.split(".");
  if (labels.length < 2) {
    return { valid: false, normalized, error: "Please enter a valid email address." };
  }

  for (const label of labels) {
    if (!label || label.length > MAX_LABEL_LENGTH) {
      return { valid: false, normalized, error: "Please enter a valid email address." };
    }
    if (label.startsWith("-") || label.endsWith("-") || !/^[a-z0-9-]+$/.test(label)) {
      return { valid: false, normalized, error: "Please enter a valid email address." };
    }
  }

  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,63}$/.test(tld)) {
    return { valid: false, normalized, error: "Please enter a valid email address." };
  }

  return { valid: true, normalized, domain: domainPart, tld };
}

export async function verifyEmailDomainMx(domain) {
  if (!domain || typeof domain !== "string") {
    return { valid: false, status: "invalid-domain", error: "Please enter a valid email address." };
  }

  const labels = domain.toLowerCase().split(".");
  const tld = labels[labels.length - 1];

  if (tld === "invalid") {
    return { valid: false, status: "nonexistent-domain", error: "Please enter a valid email address." };
  }

  if (RESERVED_NON_ROUTABLE_TLDS.has(tld) && process.env.NODE_ENV !== "production") {
    return { valid: true, status: "skipped-local-tld" };
  }

  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      const err = new Error("DNS MX lookup timed out");
      err.code = "ETIMEOUT";
      reject(err);
    }, MX_LOOKUP_TIMEOUT_MS);
  });

  try {
    const records = await Promise.race([dns.promises.resolveMx(domain), timeoutPromise]);
    clearTimeout(timeoutId);

    const hasValidExchange = Array.isArray(records) && records.some((r) => r && r.exchange && r.exchange.trim() !== "");
    if (!hasValidExchange) {
      return { valid: false, status: "no-mx-records", error: "Please enter a valid email address." };
    }
    return { valid: true, status: "mx-verified", mxCount: records.length };
  } catch (err) {
    clearTimeout(timeoutId);
    const code = err?.code || "";

    if (code === "ENOTFOUND" || code === "ENODATA") {
      return { valid: false, status: "nonexistent-domain", error: "Please enter a valid email address." };
    }

    // Transient DNS resolver or timeout errors must not falsely reject legitimate domains
    console.warn(`[EMAIL MX WARN] Transient DNS lookup failure for "${domain}" (${code || err.message}); allowing registration to proceed to email verification.`);
    return { valid: true, status: "dns-transient-bypass" };
  }
}
