import crypto from "crypto";
import mongoose from "mongoose";
import { config } from "./config/env.js";
import { User } from "./models/User.js";

const API = "http://localhost:5000/api";
let passed = 0;
let failed = 0;

function check(label, cond, detail = "") {
  if (cond) {
    passed++;
    console.log(`[PASS] ${label}${detail ? " — " + detail : ""}`);
  } else {
    failed++;
    console.error(`[FAIL] ${label}${detail ? " — " + detail : ""}`);
  }
}

async function api(path, opts = {}) {
  const res = await fetch(`${API}${path}`, {
    method: opts.method || "GET",
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const body = await res.json().catch(() => null);
  return { status: res.status, body };
}

const ts = Date.now();
const pw = `Verify!${ts}`;
const createdEmails = [];

await mongoose.connect(config.mongoUri);

try {
  console.log("\n=== CRAFTIQUE EMAIL VALIDATION & VERIFICATION TEST SUITE ===\n");

  const rawEmail = `  Test.User_${ts}@Gmail.COM  `;
  const normalizedEmail = `test.user_${ts}@gmail.com`;
  createdEmails.push(normalizedEmail);

  const regValid = await api("/auth/register", {
    method: "POST",
    body: { name: "Verification Tester", email: rawEmail, password: pw, confirmPassword: pw, role: "homeowner" }
  });
  check(
    "1-3. Valid new email with uppercase & whitespace normalized, unverified, no JWT issued",
    regValid.status === 201 &&
      regValid.body?.user?.email === normalizedEmail &&
      regValid.body?.user?.emailVerified === false &&
      regValid.body?.user?.token === null &&
      regValid.body?.requiresVerification === true,
    `status=${regValid.status}, email=${regValid.body?.user?.email}, deliveryConfigured=${regValid.body?.emailDelivery?.configured}, sent=${regValid.body?.emailDelivery?.sent}`
  );

  const dbUser = await User.findOne({ email: normalizedEmail }).select("+emailVerificationTokenHash +emailVerificationExpiresAt");
  check(
    "4. Verification token stored as SHA-256 hash with expiry (never plaintext)",
    Boolean(dbUser?.emailVerificationTokenHash) &&
      /^[a-f0-9]{64}$/.test(dbUser.emailVerificationTokenHash) &&
      dbUser.emailVerificationExpiresAt instanceof Date &&
      dbUser.emailVerificationExpiresAt.getTime() > Date.now(),
    `hashLen=${dbUser?.emailVerificationTokenHash?.length}`
  );

  const badEmails = [
    "missing-at-symbol.com",
    "two@@at.com",
    "@nodomainlocal.com",
    "nolocal@",
    "nodot@domain",
    "has space@gmail.com",
    "consec..dots@gmail.com",
    ".leadingdot@gmail.com",
    "bad@-hyphen.com"
  ];
  let badOk = 0;
  for (const bad of badEmails) {
    const r = await api("/auth/register", {
      method: "POST",
      body: { name: "Bad Email", email: bad, password: pw, confirmPassword: pw, role: "homeowner" }
    });
    if (r.status === 400 && r.body?.error === "Please enter a valid email address.") badOk++;
  }
  check("5. Malformed email syntax cases rejected (HTTP 400)", badOk === badEmails.length, `${badOk}/${badEmails.length}`);

  const badDomain = await api("/auth/register", {
    method: "POST",
    body: { name: "Bad Domain", email: `nobody@nonexistent-craftique-domain-${ts}.invalid`, password: pw, confirmPassword: pw, role: "homeowner" }
  });
  check(
    "6. Nonexistent mail domain rejected (HTTP 400)",
    badDomain.status === 400 && badDomain.body?.error === "Please enter a valid email address.",
    `status=${badDomain.status}, error=${badDomain.body?.error}`
  );

  const dupCase = await api("/auth/register", {
    method: "POST",
    body: { name: "Dup Casing", email: `TEST.USER_${ts}@GMAIL.COM`, password: pw, confirmPassword: pw, role: "homeowner" }
  });
  check(
    "7. Duplicate email with different casing rejected (HTTP 409)",
    dupCase.status === 409 && dupCase.body?.error === "This email address is already registered. Please log in.",
    `status=${dupCase.status}, error=${dupCase.body?.error}`
  );

  const loginBefore = await api("/auth/login", {
    method: "POST",
    body: { email: rawEmail, password: pw }
  });
  check(
    "8. Login before email verification blocked (HTTP 403, no JWT)",
    loginBefore.status === 403 && !loginBefore.body?.user?.token,
    `status=${loginBefore.status}, code=${loginBefore.body?.code}`
  );

  const expiredRaw = crypto.randomBytes(32).toString("hex");
  const expiredHash = crypto.createHash("sha256").update(expiredRaw).digest("hex");
  await User.updateOne(
    { email: normalizedEmail },
    { $set: { emailVerificationTokenHash: expiredHash, emailVerificationExpiresAt: new Date(Date.now() - 60_000) } }
  );
  const verifyExpired = await api(`/auth/verify-email?token=${expiredRaw}`);
  check(
    "9. Expired verification token rejected (HTTP 410)",
    verifyExpired.status === 410 && verifyExpired.body?.error === "This verification link has expired. Request a new one.",
    `status=${verifyExpired.status}, error=${verifyExpired.body?.error}`
  );

  const validRaw = crypto.randomBytes(32).toString("hex");
  const validHash = crypto.createHash("sha256").update(validRaw).digest("hex");
  await User.updateOne(
    { email: normalizedEmail },
    { $set: { emailVerificationTokenHash: validHash, emailVerificationExpiresAt: new Date(Date.now() + 3600_000) } }
  );
  const verifyValid = await api(`/auth/verify-email?token=${validRaw}`);
  check(
    "10. Valid verification token verifies email (HTTP 200)",
    verifyValid.status === 200 &&
      verifyValid.body?.message === "Your email has been verified successfully." &&
      verifyValid.body?.user?.emailVerified === true,
    `status=${verifyValid.status}`
  );

  const verifyReplay = await api(`/auth/verify-email?token=${validRaw}`);
  check(
    "11. Reused verification token rejected (HTTP 400 replay protection)",
    verifyReplay.status === 400,
    `status=${verifyReplay.status}`
  );

  const loginAfter = await api("/auth/login", {
    method: "POST",
    body: { email: rawEmail, password: pw }
  });
  check(
    "12. Login after verification succeeds with JWT (HTTP 200)",
    loginAfter.status === 200 && Boolean(loginAfter.body?.user?.token),
    `status=${loginAfter.status}`
  );

  const resendStatuses = [];
  for (let i = 0; i < 4; i++) {
    const rr = await api("/auth/resend-verification", {
      method: "POST",
      body: { email: `ratelimit_${ts}@gmail.com` }
    });
    resendStatuses.push(rr.status);
  }
  check(
    "13. Resend rate limiting enforced (4th attempt -> HTTP 429; honest 503 when SMTP unconfigured)",
    resendStatuses[3] === 429 && (resendStatuses[0] === 503 || resendStatuses[0] === 200),
    `statuses=[${resendStatuses.join(", ")}]`
  );

  const loginExisting = await api("/auth/login", {
    method: "POST",
    body: { email: "  AMANJOT@CRAFTIQUE.LOCAL ", password: "Password@123" }
  });
  check(
    "14. Existing account compatibility preserved with normalized login (HTTP 200)",
    loginExisting.status === 200 && Boolean(loginExisting.body?.user?.token),
    `status=${loginExisting.status}`
  );
} finally {
  await User.deleteMany({ email: { $in: createdEmails } });
  await mongoose.disconnect();
}

console.log(`\nEmail Verification Results: ${passed} Passed, ${failed} Failed.`);
if (failed > 0) process.exit(1);
