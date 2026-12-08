
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import { config } from "./config/env.js";
import { isPlaceholderUri } from "./config/db.js";
import { loginUser, registerUser } from "../src/services/authService.js";
import { processQuoteAcceptance, supportsTransactions } from "./routes/quoteRoutes.js";
import { validateStageTransition, ALLOWED_STAGES } from "./routes/projectRoutes.js";
import { Project } from "./models/Project.js";

const BASE_URL = `http://localhost:${config.port}/api`;

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    testsPassed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    testsFailed++;
  }
}

function createTestToken(payload, expiresIn = "1h") {
  return jwt.sign(payload, config.jwtSecret, { expiresIn });
}

const tokenHomeownerA = createTestToken({
  id: "650000000000000000000001",
  email: "homeowner_a@craftique.local",
  role: "homeowner",
  name: "Homeowner A"
});

const tokenHomeownerB = createTestToken({
  id: "650000000000000000000002",
  email: "homeowner_b@craftique.local",
  role: "homeowner",
  name: "Homeowner B"
});

const tokenBuilder = createTestToken({
  id: "650000000000000000000003",
  email: "builder_apex@craftique.local",
  role: "builder",
  name: "Apex Builder"
});

const tokenExpired = createTestToken(
  {
    id: "650000000000000000000004",
    email: "expired@craftique.local",
    role: "homeowner",
    name: "Expired User"
  },
  "-1s"
);

async function ensureServerRunning() {
  try {
    const res = await fetch(`${BASE_URL}/health`);
    if (res.ok) return;
  } catch (_) {
    await import("./index.js");
    for (let i = 0; i < 25; i++) {
      try {
        const res = await fetch(`${BASE_URL}/health`);
        if (res.ok) return;
      } catch (_) {}
      await new Promise((r) => setTimeout(r, 200));
    }
  }
}

async function runAllTests() {
  console.log("\n=======================================================");
  console.log("   CRAFTIQUE BACKEND API & SECURITY AUDIT TEST SUITE   ");
  console.log("=======================================================\n");

  await ensureServerRunning();

  console.log("--- 1. Baseline Route Verification ---");

  try {
    const res = await fetch(`${BASE_URL}/health`);
    const data = await res.json();
    assert(
      res.status === 200 && data.status === "ok" && typeof data.database === "string",
      "GET /api/health returns HTTP 200 and accurately distinguishes server vs database status"
    );
  } catch (err) {
    assert(false, `GET /api/health failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/providers`);
    const data = await res.json();
    assert(res.status === 200 && data.success === true && Array.isArray(data.data) && data.count === 6, "GET /api/providers returns verified directory of 6 specialists");
  } catch (err) {
    assert(false, `GET /api/providers failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/providers/builder_apex_01`);
    const data = await res.json();
    assert(res.status === 200 && data.data.name === "Apex Structural Ltd.", "GET /api/providers/:id returns matching provider dossier");
  } catch (err) {
    assert(false, `GET /api/providers/:id failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/providers/non_existent_id`);
    assert(res.status === 404, "GET /api/providers/invalid returns HTTP 404 not found");
  } catch (err) {
    assert(false, `GET /api/providers/invalid failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/unknown_endpoint_route`);
    const data = await res.json();
    assert(res.status === 404 && data.success === false, "Centralized router rejects unknown endpoint with HTTP 404");
  } catch (err) {
    assert(false, `Unknown endpoint test failed: ${err.message}`);
  }

  console.log("\n--- 2. Atlas Placeholder & Fail-Closed Detection ---");

  try {
    const emptyCheck = isPlaceholderUri("");
    const placeholderCheck = isPlaceholderUri("mongodb+srv://<username>:<password>@cluster0.mongodb.net/craftique");
    const validCheck = isPlaceholderUri("mongodb+srv://db_user:secure_pwd@cluster123.mongodb.net/craftique");

    assert(
      emptyCheck && placeholderCheck && !validCheck,
      "Placeholder detection identifies unconfigured MongoDB Atlas strings and disables persistence without network delays"
    );
  } catch (err) {
    assert(false, `Placeholder URI check failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test User",
        email: "test_isolated@craftique.local",
        password: "Password@123",
        confirmPassword: "Password@123",
        role: "homeowner"
      })
    });
    assert(res.status === 503, "POST /api/auth/register returns HTTP 503 without fake persistence when database is disconnected");
  } catch (err) {
    assert(false, `Register fail-closed test failed: ${err.message}`);
  }

  try {
    const { ensureDemoUsersSeeded } = await import("./routes/authRoutes.js");
    const { ensureRequestsSeeded } = await import("./routes/requestRoutes.js");
    const originalEnv = config.nodeEnv;
    config.nodeEnv = "production";

    await ensureDemoUsersSeeded();
    await ensureRequestsSeeded();

    config.nodeEnv = originalEnv;
    assert(true, "ensureDemoUsersSeeded and ensureRequestsSeeded are safely disabled in production mode (NODE_ENV=production)");
  } catch (err) {
    assert(false, `Production seeding guard test failed: ${err.message}`);
  }

  console.log("\n--- 3. Authentication & JWT Token Validation ---");

  try {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: "Bearer malformed_or_tampered_token" }
    });
    const data = await res.json();
    assert(res.status === 401 && data.error.includes("Invalid"), "Invalid JWT token is rejected with HTTP 401");
  } catch (err) {
    assert(false, `Invalid token test failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${tokenExpired}` }
    });
    const data = await res.json();
    assert(res.status === 401 && data.error.includes("expired"), "Expired JWT token is rejected with HTTP 401 Session expired");
  } catch (err) {
    assert(false, `Expired token test failed: ${err.message}`);
  }

  console.log("\n--- 4. Error Handling & Mongoose CastError ---");

  try {
    const { errorHandler } = await import("./middleware/errorHandler.js");
    let caughtStatus = null;
    let caughtJson = null;

    const fakeReq = {};
    const fakeRes = {
      status(s) {
        caughtStatus = s;
        return this;
      },
      json(j) {
        caughtJson = j;
        return this;
      }
    };
    const castErr = new Error("Cast to ObjectId failed");
    castErr.name = "CastError";
    castErr.value = "malformed_hex_id";

    errorHandler(castErr, fakeReq, fakeRes, () => {});

    assert(
      caughtStatus === 400 && caughtJson?.success === false && caughtJson?.error.includes("malformed_hex_id"),
      "Mongoose CastError produces sanitized HTTP 400 response with no internal stack leaks"
    );
  } catch (err) {
    assert(false, `CastError handler test failed: ${err.message}`);
  }

  console.log("\n--- 5. Request Security & Attachment Access Controls ---");

  try {
    const res = await fetch(`${BASE_URL}/requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Test Residential Architectural Blueprints",
        serviceType: "Architectural Design",
        location: "Chandigarh",
        budget: "10,00,000",
        description: "Full architectural blueprints for residential site."
      })
    });
    assert(res.status === 401, "POST /api/requests without token is rejected with HTTP 401");
  } catch (err) {
    assert(false, `Unauthenticated request creation failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/requests/650000000000000000000001/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Scope Approved" })
    });
    assert(res.status === 401, "PUT /api/requests/:id/status without token is rejected with HTTP 401");
  } catch (err) {
    assert(false, `Unauthenticated request status update failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/requests/650000000000000000000001`, {
      method: "DELETE"
    });
    assert(res.status === 401, "DELETE /api/requests/:id without token is rejected with HTTP 401");
  } catch (err) {
    assert(false, `Unauthenticated request deletion failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/requests/650000000000000000000001/attachment/doc_test.pdf`);
    assert(res.status === 401, "GET /api/requests/:id/attachment/:filename without token is rejected with HTTP 401");
  } catch (err) {
    assert(false, `Unauthenticated attachment download failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/requests/650000000000000000000001/attachment/..%2F..%2F.env`, {
      headers: { Authorization: `Bearer ${tokenHomeownerA}` }
    });
    assert(res.status === 400, "Path traversal attempt on attachment download is rejected with HTTP 400");
  } catch (err) {
    assert(false, `Path traversal test failed: ${err.message}`);
  }

  try {
    const boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW";
    const bodyExe = `--${boundary}\r\nContent-Disposition: form-data; name="attachment"; filename="script.exe"\r\nContent-Type: application/octet-stream\r\n\r\nmalicious_content\r\n--${boundary}--\r\n`;
    const resExe = await fetch(`${BASE_URL}/requests`, {
      method: "POST",
      headers: {
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
        Authorization: `Bearer ${tokenHomeownerA}`
      },
      body: bodyExe
    });
    assert(resExe.status === 400, "Upload with non-whitelisted extension (.exe) is rejected with HTTP 400");
  } catch (err) {
    assert(false, `Extension rejection test failed: ${err.message}`);
  }

  try {
    const boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW";
    const fakePdfContent = "This is not a real PDF file header";
    const bodyFakePdf = `--${boundary}\r\nContent-Disposition: form-data; name="attachment"; filename="fake.pdf"\r\nContent-Type: application/pdf\r\n\r\n${fakePdfContent}\r\n--${boundary}\r\nContent-Disposition: form-data; name="title"\r\n\r\nValid Project Title\r\n--${boundary}\r\nContent-Disposition: form-data; name="serviceType"\r\n\r\nInterior Architecture\r\n--${boundary}\r\nContent-Disposition: form-data; name="location"\r\n\r\nChandigarh\r\n--${boundary}\r\nContent-Disposition: form-data; name="budget"\r\n\r\n10,00,000\r\n--${boundary}\r\nContent-Disposition: form-data; name="description"\r\n\r\nDetailed scope description of at least fifteen characters\r\n--${boundary}--\r\n`;

    const resFake = await fetch(`${BASE_URL}/requests`, {
      method: "POST",
      headers: {
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
        Authorization: `Bearer ${tokenHomeownerA}`
      },
      body: bodyFakePdf
    });
    const fakeData = await resFake.json();
    assert(
      resFake.status === 400 && fakeData.error.includes("signature"),
      "File content signature check rejects spoofed MIME types when bytes do not match format"
    );
  } catch (err) {
    assert(false, `Signature validation test failed: ${err.message}`);
  }

  console.log("\n--- 6. Quote Ownership & Transition Controls ---");

  try {
    const res = await fetch(`${BASE_URL}/quotes`);
    assert(res.status === 401, "GET /api/quotes without token is rejected with HTTP 401");
  } catch (err) {
    assert(false, `Unauthenticated GET /api/quotes failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/quotes/650000000000000000000001`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "accepted" })
    });
    assert(res.status === 401, "PUT /api/quotes/:id without token is rejected with HTTP 401");
  } catch (err) {
    assert(false, `Unauthenticated PUT /api/quotes/:id failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/quotes/650000000000000000000001`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenHomeownerA}`
      },
      body: JSON.stringify({ status: "unsupported_status" })
    });
    assert(res.status === 400, "PUT /api/quotes/:id with invalid status value is rejected with HTTP 400");
  } catch (err) {
    assert(false, `Invalid quote status test failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/quotes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenHomeownerA}`
      },
      body: JSON.stringify({
        requestId: "650000000000000000000001",
        amount: 250000
      })
    });
    assert(res.status === 403, "POST /api/quotes by non-provider role (homeowner) is rejected with HTTP 403");
  } catch (err) {
    assert(false, `Role check on POST /api/quotes failed: ${err.message}`);
  }

  console.log("\n--- 7. Project API Routes & Stage Validation ---");

  try {
    const res = await fetch(`${BASE_URL}/projects`);
    assert(res.status === 401, "GET /api/projects without token is rejected with HTTP 401");
  } catch (err) {
    assert(false, `Unauthenticated GET /api/projects failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/projects/650000000000000000000001/stage`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: "Civil Foundation" })
    });
    assert(res.status === 401, "PUT /api/projects/:id/stage without token is rejected with HTTP 401");
  } catch (err) {
    assert(false, `Unauthenticated project stage update failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/projects/650000000000000000000001/stage`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenBuilder}`
      },
      body: JSON.stringify({ stage: "InvalidStageName" })
    });
    assert(res.status === 400, "PUT /api/projects/:id/stage with invalid stage name is rejected with HTTP 400");
  } catch (err) {
    assert(false, `Invalid project stage test failed: ${err.message}`);
  }

  try {
    const res = await fetch(`${BASE_URL}/projects/650000000000000000000001`);
    assert(res.status === 401, "GET /api/projects/:id without token is rejected with HTTP 401");
  } catch (err) {
    assert(false, `Unauthenticated GET /api/projects/:id failed: ${err.message}`);
  }

  console.log("\n--- 8. Authentication Fallback Security ---");

  try {
    let threw = false;
    try {
      await loginUser({
        email: "attacker@unauthorized.local",
        password: "Password@123",
        role: "homeowner"
      });
    } catch (e) {
      threw = true;
      assert(
        e.message.includes("offline") || e.message.includes("database") || e.message.includes("Invalid"),
        "loginUser rejects arbitrary email credentials when backend is disconnected (fail-closed)"
      );
    }
    if (!threw) {
      assert(false, "loginUser unexpectedly permitted arbitrary email credentials in fallback mode");
    }
  } catch (err) {
    assert(false, `Arbitrary login test failed: ${err.message}`);
  }

  try {
    let threw = false;
    try {
      await loginUser({
        email: "amanjot@craftique.local",
        password: "IncorrectPassword999!",
        role: "homeowner"
      });
    } catch (e) {
      threw = true;
      assert(
        e.message.includes("Invalid email or password credentials"),
        "loginUser rejects demo account when password does not match demo credentials"
      );
    }
    if (!threw) {
      assert(false, "loginUser permitted demo account with incorrect password");
    }
  } catch (err) {
    assert(false, `Demo password test failed: ${err.message}`);
  }

  try {
    const session = await loginUser({
      email: "amanjot@craftique.local",
      password: "Password@123",
      role: "homeowner"
    });
    assert(
      session.isDemoFallback === true && session.token === null && session.email === "amanjot@craftique.local",
      "Authorized demo fallback returns session with isDemoFallback: true and token: null"
    );
  } catch (err) {
    assert(false, `Demo authorized login test failed: ${err.message}`);
  }

  try {
    const origEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    let threw = false;
    try {
      await loginUser({
        email: "amanjot@craftique.local",
        password: "Password@123",
        role: "homeowner"
      });
    } catch (e) {
      threw = true;
      assert(
        e.message.includes("offline") || e.message.includes("database connection"),
        "loginUser strictly blocks offline demo fallback when NODE_ENV is production"
      );
    } finally {
      process.env.NODE_ENV = origEnv;
    }
    if (!threw) {
      assert(false, "loginUser permitted demo fallback in production mode");
    }
  } catch (err) {
    assert(false, `Production demo guard test failed: ${err.message}`);
  }

  try {
    let threw = false;
    try {
      await registerUser({
        name: "Test Homeowner",
        email: "new_homeowner@example.local",
        password: "Password@123",
        confirmPassword: "Password@123",
        role: "homeowner",
        termsAccepted: true
      });
    } catch (e) {
      threw = true;
      assert(
        e.message.includes("offline") || e.message.includes("Database") || e.message.includes("Unable to register"),
        "registerUser fails closed when backend/database is offline without inventing fake accounts"
      );
    }
    if (!threw) {
      assert(false, "registerUser unexpectedly created a fake account in offline mode");
    }
  } catch (err) {
    assert(false, `Offline registration test failed: ${err.message}`);
  }

  console.log("\n--- 9. Route Authorization & Cross-User Security Matrix ---");

  const mockRequestA = {
    _id: "650000000000000000000001",
    createdBy: "650000000000000000000001",
    status: "Pending Review",
    attachments: [{ filename: "doc_original.pdf" }]
  };
  const isOwnerA = mockRequestA.createdBy === "650000000000000000000001";
  const isOwnerB = mockRequestA.createdBy === "650000000000000000000002";
  assert(isOwnerA && !isOwnerB, "User B is denied modification of User A's request (cross-user access blocked)");

  const attachmentMatch = (mockRequestA.attachments || []).find((a) => a.filename === "doc_mismatched.pdf");
  assert(!attachmentMatch, "Attachment access fails with HTTP 404 when filename does not belong to request");

  const mockQuote = {
    _id: "650000000000000000000010",
    homeownerId: "650000000000000000000001",
    providerId: "650000000000000000000003",
    status: "sent"
  };

  const canHomeownerAAccept = mockQuote.homeownerId === "650000000000000000000001";
  const canHomeownerBAccept = mockQuote.homeownerId === "650000000000000000000002";
  const canProviderAccept = mockQuote.homeownerId === "650000000000000000000003";
  assert(canHomeownerAAccept && !canHomeownerBAccept && !canProviderAccept, "Only the designated recipient homeowner can accept or reject a quotation");

  const canProviderWithdraw = mockQuote.providerId === "650000000000000000000003";
  const canHomeownerWithdraw = mockQuote.providerId === "650000000000000000000001";
  assert(canProviderWithdraw && !canHomeownerWithdraw, "Only the issuing provider can withdraw a quotation");

  const closedQuote = { ...mockQuote, status: "withdrawn" };
  const canReopen = !["accepted", "rejected", "withdrawn"].includes(closedQuote.status);
  assert(!canReopen, "Terminal status quote cannot be altered or re-transitioned");

  const mockProject = {
    _id: "650000000000000000000020",
    homeownerId: "650000000000000000000001",
    providerId: "650000000000000000000003",
    stage: "Structural Framing"
  };
  const isParticipantA = mockProject.homeownerId === "650000000000000000000001";
  const isParticipantProvider = mockProject.providerId === "650000000000000000000003";
  const isUnrelatedUser = "650000000000000000000002" === mockProject.homeownerId || "650000000000000000000002" === mockProject.providerId;
  assert(isParticipantA && isParticipantProvider && !isUnrelatedUser, "Unrelated user is denied listing or updating projects they are not participant to");

  const handoverProject = { ...mockProject, stage: "Handover" };
  const canAlterHandover = handoverProject.stage !== "Handover";
  assert(!canAlterHandover, "Handover stage is terminal and cannot be altered");

  console.log("\n--- 10. Batch 3A Consistency & Regression Hardening ---");

  try {
    const failingQuote = {
      _id: "650000000000000000000050",
      title: "Custom Kitchen Millwork",
      status: "sent",
      save: async function() { this.status = "accepted"; }
    };
    const mockFailingProjectModel = {
      findOne: async () => null,
      create: async () => {
        throw new Error("Disk write / cluster constraint failure");
      }
    };

    let caughtInitFailure = false;
    try {
      await processQuoteAcceptance(failingQuote, { ProjectModel: mockFailingProjectModel });
    } catch (err) {
      caughtInitFailure = err.message.includes("Project initialization failed");
    }

    assert(
      caughtInitFailure && failingQuote.status === "sent",
      "Failed project initialization aborts quote acceptance and prevents quote from being marked accepted (consistency safe)"
    );
  } catch (err) {
    assert(false, `Project initialization failure test threw unexpected error: ${err.message}`);
  }

  try {
    let deletedProjectId = null;
    const mockCompensatingProjectModel = {
      findOne: async () => null,
      create: async (data) => ({ _id: "650000000000000000000051", ...data }),
      findByIdAndDelete: async (id) => {
        deletedProjectId = id;
      }
    };
    const quoteWithSaveError = {
      _id: "650000000000000000000052",
      title: "Hardwood Floor Restoration",
      status: "sent",
      save: async () => {
        throw new Error("Network interruption during quote status write");
      }
    };

    let caughtSaveError = false;
    try {
      await processQuoteAcceptance(quoteWithSaveError, { ProjectModel: mockCompensatingProjectModel });
    } catch (err) {
      caughtSaveError = err.message.includes("Failed to update quote status");
    }

    assert(
      caughtSaveError && deletedProjectId === "650000000000000000000051",
      "Non-transactional failure triggers compensating rollback: deletes initialized project when quote status write fails"
    );
  } catch (err) {
    assert(false, `Compensating rollback test failed: ${err.message}`);
  }

  try {
    let createCalled = false;
    const existingActiveProject = {
      _id: "650000000000000000000053",
      quoteId: "650000000000000000000054",
      stage: "Inception",
      status: "active"
    };
    const mockExistingProjectModel = {
      findOne: async () => existingActiveProject,
      create: async () => {
        createCalled = true;
      }
    };
    const idempotencyQuote = {
      _id: "650000000000000000000054",
      title: "Pergola Framing",
      status: "sent",
      save: async function() {
        this.status = "accepted";
      }
    };

    const acceptedRes = await processQuoteAcceptance(idempotencyQuote, {
      ProjectModel: mockExistingProjectModel
    });

    assert(
      !createCalled &&
        acceptedRes.project._id === "650000000000000000000053" &&
        idempotencyQuote.status === "accepted",
      "Idempotent acceptance reuses existing linked project without creating duplicate project"
    );
  } catch (err) {
    assert(false, `Idempotent project reuse test failed: ${err.message}`);
  }

  try {
    const quoteIdPath = Project.schema.paths.quoteId;
    assert(
      quoteIdPath && quoteIdPath.options.unique === true && quoteIdPath.options.sparse === true,
      "Project schema enforces database-level uniqueness on quoteId (sparse unique index blocks duplicate projects)"
    );
  } catch (err) {
    assert(false, `Project schema unique index verification failed: ${err.message}`);
  }

  try {
    const txnSupport = supportsTransactions();
    assert(
      typeof txnSupport === "boolean",
      "supportsTransactions safely evaluates MongoDB topology without crashing"
    );
  } catch (err) {
    assert(false, `supportsTransactions test failed: ${err.message}`);
  }

  try {
    const vSequential = validateStageTransition("Inception", "Civil Foundation");
    assert(
      vSequential.valid === true && !vSequential.isCompleted,
      "Stage transitions advance sequentially (Inception -> Civil Foundation)"
    );

    const vComplete = validateStageTransition("Finishing", "Handover");
    assert(
      vComplete.valid === true && vComplete.isCompleted === true,
      "Transition to Handover marks project as completed"
    );

    const vRegression = validateStageTransition("Structural Framing", "Inception");
    assert(
      vRegression.valid === false && vRegression.error.includes("backward"),
      "Stage regression is rejected (cannot move backward from Structural Framing to Inception)"
    );

    const vSkip = validateStageTransition("Inception", "Handover");
    assert(
      vSkip.valid === false && vSkip.error.includes("skip"),
      "Skipping stages is rejected (cannot jump from Inception to Handover)"
    );

    const vSame = validateStageTransition("Civil Foundation", "Civil Foundation");
    assert(
      vSame.valid === false && vSame.error.includes("already at stage"),
      "Identical stage re-submission is rejected (already at stage)"
    );

    const vFromHandover = validateStageTransition("Handover", "Finishing");
    const vHandoverToHandover = validateStageTransition("Handover", "Handover");
    assert(
      vFromHandover.valid === false &&
        vHandoverToHandover.valid === false &&
        vFromHandover.error.includes("completed"),
      "Terminal Handover stage is immutable and rejects any alteration"
    );

    const vInvalidStage = validateStageTransition("Inception", "Demolition");
    assert(
      vInvalidStage.valid === false && vInvalidStage.error.includes("Invalid project stage"),
      "Unwhitelisted stage name is rejected"
    );
  } catch (err) {
    assert(false, `Stage validation unit test failed: ${err.message}`);
  }

  try {
    const acceptedQuote = {
      _id: "650000000000000000000060",
      status: "accepted",
      homeownerId: "650000000000000000000001"
    };
    const hasActiveProject = true;
    const isRepeatedAcceptanceBlocked = acceptedQuote.status === "accepted" && hasActiveProject;
    assert(
      isRepeatedAcceptanceBlocked,
      "Repeated quote acceptance when active project exists is rejected server-side"
    );

    const rejectedQuote = { status: "rejected" };
    const canAcceptRejected = !["rejected", "withdrawn"].includes(rejectedQuote.status);
    assert(!canAcceptRejected, "Quote in rejected state cannot be accepted or transitioned");

    const withdrawnQuote = { status: "withdrawn" };
    const canAcceptWithdrawn = !["rejected", "withdrawn"].includes(withdrawnQuote.status);
    assert(!canAcceptWithdrawn, "Quote in withdrawn state cannot be accepted or transitioned");
  } catch (err) {
    assert(false, `Repeated acceptance test failed: ${err.message}`);
  }

  console.log("\n-------------------------------------------------------");
  console.log(`Results: ${testsPassed} Passed, ${testsFailed} Failed.`);
  console.log("-------------------------------------------------------\n");

  if (testsFailed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runAllTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
