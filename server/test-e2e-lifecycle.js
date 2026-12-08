import mongoose from "mongoose";
import { config } from "./config/env.js";
import { User } from "./models/User.js";

const BASE = "http://localhost:5000/api";
let passed = 0;
let failed = 0;

function assert(cond, label, detail = "") {
  if (cond) {
    console.log(`  ✓ PASS: ${label}${detail ? " (" + detail + ")" : ""}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${label}${detail ? " (" + detail + ")" : ""}`);
    failed++;
  }
}

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  let data = null;
  try {
    data = await res.json();
  } catch (_) {}
  return { status: res.status, headers: res.headers, data };
}

async function waitForDbConnected() {
  for (let i = 0; i < 30; i++) {
    try {
      const { status, data } = await api("/health");
      if (status === 200 && data?.database === "connected") {
        return data;
      }
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Timed out waiting for MongoDB connection on /api/health");
}

async function runE2E() {
  console.log("\n=============================================================");
  console.log("   CRAFTIQUE FULL-STACK E2E LIFECYCLE & SECURITY TEST SUITE  ");
  console.log("=============================================================\n");

  const health = await waitForDbConnected();
  assert(
    health.status === "ok" && health.database === "connected" && typeof health.databaseMode === "string" && health.databaseMode !== "disconnected",
    "1. Live MongoDB database connected via /api/health with observable databaseMode",
    health.databaseMode
  );

  const ts = Date.now();
  const hoAEmail = `e2e_ho_a_${ts}@craftique.com`;
  const hoBEmail = `e2e_ho_b_${ts}@craftique.com`;
  const builderEmail = `e2e_builder_${ts}@craftique.com`;
  const proEmail = `e2e_pro_${ts}@craftique.com`;

  console.log("\n--- A. Security Hardening & Injection Tests ---");

  const secRes = await fetch(`${BASE}/health`);
  assert(
    secRes.headers.get("x-content-type-options") === "nosniff" &&
      secRes.headers.get("x-frame-options") === "DENY" &&
      secRes.headers.get("referrer-policy") === "strict-origin-when-cross-origin" &&
      !secRes.headers.get("x-powered-by"),
    "Security headers present and X-Powered-By disabled"
  );

  const nosqlQuery = await api("/requests?status[$ne]=x");
  assert(nosqlQuery.status === 400, "NoSQL operator injection in GET /api/requests query rejected (HTTP 400)");

  const nosqlLogin = await api("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: { $gt: "" }, password: { $gt: "" } })
  });
  assert(nosqlLogin.status === 400, "NoSQL operator injection in POST /api/auth/login body rejected (HTTP 400)");

  console.log("\n--- B. Three-Role Registration & JWT Authentication ---");

  async function registerAndVerify(name, email, role) {
    const reg = await api("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password: "Password@123", confirmPassword: "Password@123", role })
    });
    if (reg.status !== 201) return { reg, token: null, id: null };

    if (!mongoose.connection.readyState) {
      await mongoose.connect(config.mongoUri);
    }
    await User.updateOne(
      { email: email.toLowerCase() },
      { $set: { emailVerified: true, emailVerifiedAt: new Date(), emailVerificationTokenHash: null, emailVerificationExpiresAt: null } }
    );

    const login = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password: "Password@123", role })
    });
    return { reg, login, token: login.data?.user?.token || null, id: login.data?.user?.id || null };
  }

  const regHoA = await registerAndVerify("Homeowner Alpha", hoAEmail, "homeowner");
  const regHoB = await registerAndVerify("Homeowner Beta", hoBEmail, "homeowner");
  const regBuilder = await registerAndVerify("Builder Apex", builderEmail, "builder");
  const regPro = await registerAndVerify("Studio Maya", proEmail, "professional");

  assert(regHoA.reg.status === 201 && Boolean(regHoA.token), "Homeowner A registered with JWT");
  assert(regHoB.reg.status === 201 && Boolean(regHoB.token), "Homeowner B registered with JWT");
  assert(regBuilder.reg.status === 201 && Boolean(regBuilder.token), "Builder registered with JWT");
  assert(regPro.reg.status === 201 && Boolean(regPro.token), "Professional registered with JWT");

  const hoAToken = regHoA.token;
  const hoBToken = regHoB.token;
  const builderToken = regBuilder.token;
  const proToken = regPro.token;
  const hoAId = regHoA.id;

  const privEscReq = await api("/requests", {
    method: "POST",
    headers: { Authorization: `Bearer ${builderToken}` },
    body: JSON.stringify({
      title: "Unauthorized Builder Request",
      serviceType: "General Construction",
      location: "Chandigarh",
      budget: "10,00,000",
      description: "Attempting to create a homeowner request as a builder."
    })
  });
  assert(privEscReq.status === 403, "Privilege escalation blocked: Builder cannot create homeowner request (HTTP 403)");

  const hoProviders = await api("/providers", { headers: { Authorization: `Bearer ${hoAToken}` } });
  const hoProviderDetail = await api("/providers/builder_apex_01", { headers: { Authorization: `Bearer ${hoAToken}` } });
  assert(hoProviders.status === 200 && hoProviderDetail.status === 200, "Homeowner can browse provider directory and provider profiles (HTTP 200)");

  const builderProviders = await api("/providers", { headers: { Authorization: `Bearer ${builderToken}` } });
  const builderProviderDetail = await api("/providers/builder_apex_01", { headers: { Authorization: `Bearer ${builderToken}` } });
  assert(builderProviders.status === 403 && builderProviderDetail.status === 403, "Competitor privacy enforced: Builder blocked from GET /api/providers & /:id (HTTP 403)");

  const proProviders = await api("/providers", { headers: { Authorization: `Bearer ${proToken}` } });
  const proProviderDetail = await api("/providers/professional_maya_01", { headers: { Authorization: `Bearer ${proToken}` } });
  assert(proProviders.status === 403 && proProviderDetail.status === 403, "Competitor privacy enforced: Professional blocked from GET /api/providers & /:id (HTTP 403)");

  console.log("\n--- C. Full Business Lifecycle: Request -> Provider -> Quote -> Accept/Decline -> Project ---");

  const req1Res = await api("/requests", {
    method: "POST",
    headers: { Authorization: `Bearer ${hoAToken}` },
    body: JSON.stringify({
      title: "Sector 10 Modern Villa Construction",
      serviceType: "General Construction",
      location: "Sector 10, Chandigarh",
      budget: "85,00,000",
      description: "Complete structural build and interior fit-out for 4500 sq ft residential villa.",
      providerId: "builder_apex_01",
      providerName: "Apex Structural Ltd.",
      providerRole: "builder"
    })
  });
  const req2Res = await api("/requests", {
    method: "POST",
    headers: { Authorization: `Bearer ${hoAToken}` },
    body: JSON.stringify({
      title: "Acoustic Studio Interior Design",
      serviceType: "Interior Architecture",
      location: "Phase 5, Mohali",
      budget: "15,00,000",
      description: "Acoustic treatment and custom millwork for home recording studio.",
      providerId: "professional_maya_01",
      providerName: "Maya Sharma",
      providerRole: "professional"
    })
  });
  assert(req1Res.status === 201 && req2Res.status === 201, "Homeowner A created two service requests persisted in MongoDB");
  const req1Id = req1Res.data.data.id;
  const req2Id = req2Res.data.data.id;

  const idorDel = await api(`/requests/${req1Id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${hoBToken}` }
  });
  assert(idorDel.status === 403, "IDOR blocked: Homeowner B cannot delete Homeowner A's request (HTTP 403)");

  const idorEdit = await api(`/requests/${req1Id}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${hoBToken}` },
    body: JSON.stringify({ title: "Hijacked Title" })
  });
  assert(idorEdit.status === 403, "IDOR blocked: Homeowner B cannot edit Homeowner A's request (HTTP 403)");

  const editReq1 = await api(`/requests/${req1Id}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${hoAToken}` },
    body: JSON.stringify({ title: "Sector 10 Modern Villa Construction (Updated)", budget: "90,00,000" })
  });
  assert(
    editReq1.status === 200 && editReq1.data?.data?.title === "Sector 10 Modern Villa Construction (Updated)" && editReq1.data?.data?.budget === "90,00,000",
    "Homeowner A edited pending request and changes persisted in MongoDB"
  );

  const pagedReqs = await api("/requests?page=1&limit=2");
  assert(
    pagedReqs.status === 200 && pagedReqs.data?.pagination?.page === 1 && pagedReqs.data?.pagination?.limit === 2 && pagedReqs.data.data.length <= 2,
    "GET /api/requests supports pagination (?page=1&limit=2)"
  );

  const ghostQuote = await api("/quotes", {
    method: "POST",
    headers: { Authorization: `Bearer ${builderToken}` },
    body: JSON.stringify({ requestId: "650000000000000000000099", amount: 500000 })
  });
  assert(ghostQuote.status === 404, "Quote against non-existent requestId rejected (HTTP 404)");

  const quote1Res = await api("/quotes", {
    method: "POST",
    headers: { Authorization: `Bearer ${builderToken}` },
    body: JSON.stringify({
      requestId: req1Id,
      homeownerId: "forged_attacker_id",
      amount: 8200000,
      timeline: "9 Months",
      description: "Full structural and architectural turnkey execution with M30 concrete."
    })
  });
  assert(
    quote1Res.status === 201 && quote1Res.data?.data?.homeownerId === hoAId,
    "Quote created and forged homeownerId overridden with authoritative MongoDB Request owner"
  );
  const quote1Id = quote1Res.data.data.id;

  const dupQuote = await api("/quotes", {
    method: "POST",
    headers: { Authorization: `Bearer ${builderToken}` },
    body: JSON.stringify({ requestId: req1Id, amount: 8100000 })
  });
  assert(dupQuote.status === 409, "Duplicate active quote by same provider for same request blocked (HTTP 409)");

  const idorAccept = await api(`/quotes/${quote1Id}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${hoBToken}` },
    body: JSON.stringify({ status: "accepted" })
  });
  assert(idorAccept.status === 403, "IDOR blocked: Homeowner B cannot accept Homeowner A's quote (HTTP 403)");

  const acceptRes = await api(`/quotes/${quote1Id}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${hoAToken}` },
    body: JSON.stringify({ status: "accepted" })
  });
  assert(
    acceptRes.status === 200 &&
      acceptRes.data?.data?.status === "accepted" &&
      acceptRes.data?.project?.stage === "Inception" &&
      acceptRes.data?.project?.status === "active",
    "Homeowner A accepted quote -> active Project initialized at stage Inception"
  );
  const projectId = acceptRes.data.project.id;

  const reqsAfterAccept = await api("/requests");
  const updatedReq1 = reqsAfterAccept.data.data.find((r) => r.id === req1Id);
  assert(updatedReq1?.status === "Scope Approved", "Linked Request automatically transitioned to Scope Approved upon quote acceptance");

  const idorProj = await api(`/projects/${projectId}`, {
    headers: { Authorization: `Bearer ${hoBToken}` }
  });
  assert(idorProj.status === 403, "IDOR blocked: Homeowner B cannot access Homeowner A's project (HTTP 403)");

  const skipStage = await api(`/projects/${projectId}/stage`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${builderToken}` },
    body: JSON.stringify({ stage: "Handover" })
  });
  assert(skipStage.status === 400, "Stage skipping (Inception -> Handover) rejected (HTTP 400)");

  const stages = ["Civil Foundation", "Structural Framing", "MEP Installation", "Finishing", "Handover"];
  let allStagesOk = true;
  let finalStatus = "";
  for (const st of stages) {
    const res = await api(`/projects/${projectId}/stage`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${builderToken}` },
      body: JSON.stringify({ stage: st })
    });
    if (res.status !== 200 || res.data?.data?.stage !== st) {
      allStagesOk = false;
      break;
    }
    finalStatus = res.data.data.status;
  }
  assert(allStagesOk && finalStatus === "completed", "Sequential 6-stage lifecycle (Inception -> Handover) persisted and marked completed");

  const mutateHandover = await api(`/projects/${projectId}/stage`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${builderToken}` },
    body: JSON.stringify({ stage: "Finishing" })
  });
  assert(mutateHandover.status === 400, "Terminal Handover stage immutability enforced (HTTP 400)");

  const declineReq2 = await api(`/requests/${req2Id}/status`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${proToken}` },
    body: JSON.stringify({ status: "Declined" })
  });
  assert(declineReq2.status === 200 && declineReq2.data?.data?.status === "Declined", "Professional can persist Request status = Declined in MongoDB");

  const hoAProjects = await api("/projects", { headers: { Authorization: `Bearer ${hoAToken}` } });
  const builderProjects = await api("/projects", { headers: { Authorization: `Bearer ${builderToken}` } });
  const hoBProjects = await api("/projects", { headers: { Authorization: `Bearer ${hoBToken}` } });
  assert(
    hoAProjects.data.data.some((p) => p.id === projectId) &&
      builderProjects.data.data.some((p) => p.id === projectId) &&
      hoBProjects.data.data.length === 0,
    "Dashboard project lists strictly synchronized and isolated across all three roles"
  );

  console.log("\n-------------------------------------------------------------");
  console.log(`E2E Results: ${passed} Passed, ${failed} Failed.`);
  console.log("-------------------------------------------------------------\n");
  if (mongoose.connection.readyState) {
    await mongoose.disconnect();
  }
  if (failed > 0) process.exit(1);
}

runE2E().catch((err) => {
  console.error("E2E suite crashed:", err);
  process.exit(1);
});
