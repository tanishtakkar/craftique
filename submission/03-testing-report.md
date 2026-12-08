# CRAFTIQUE — Testing Methodology & Verified Evidence Report

This report documents the actual, executed verification results for the CRAFTIQUE full-stack application. All numbers below reflect real command executions and live API runs against the existing repository.

---

## 1. Executive Test Summary

| Verification Suite | Command / Method | Result | Coverage Scope |
| :--- | :--- | :---: | :--- |
| **Backend Unit & Security Audit** | `npm run test:server` (`server/test-backend.js`) | **53 / 53 PASS** | Health & fail-closed offline guards, JWT validation, Mongoose `CastError` sanitization, file-signature & path-traversal checks, RBAC matrix, compensating rollback, stage transition rules. |
| **Automated E2E Lifecycle & Security** | `npm run test:e2e` (`server/test-e2e-lifecycle.js`) | **29 / 29 PASS** | Live MongoDB persistence, NoSQL operator-injection rejection, 3-role JWT flows, competitor-privacy `403`, IDOR prevention, duplicate quote `409`, quote acceptance → `Scope Approved` + `Inception`, 6-stage lifecycle, terminal `Handover` immutability. |
| **Full Real API Acceptance Workflow** | Dedicated API acceptance run + server restart | **15 / 15 PASS** (+ **5 / 5** restart checks) | Complete end-to-end Homeowner + Builder + Unauthorized Outsider lifecycle, verified persisted across a full Express process restart, followed by safe targeted cleanup of only the test records. |
| **Unified Browser Privacy & UI Checks** | Live Chrome verification (`1280×800` & `390×844`) | **6 / 6 PASS** | Verified Explore Network access for Homeowner/Guest, strict removal & `403`/redirect guard for Builder & Professional, removal of placeholder Lorem Ipsum feed, zero console errors, zero horizontal overflow. |
| **TypeScript Static Type Check** | `npm run lint` (`tsc --noEmit`) | **0 Errors** | Clean TypeScript verification across project configuration and typed modules. |
| **Vite Production Build** | `npm run build` (`vite build`) | **PASS** | `104` modules transformed in `6.61s`; all 8 unified MPA HTML bundles + shared CSS/JS built cleanly. |

---

## 2. Database Verification Environment — Local Persistence vs. Production Atlas

To maintain strict engineering transparency, local development database verification is explicitly distinguished from production MongoDB Atlas connectivity:

| Environment | Database Mode | Verification Status | Notes |
| :--- | :--- | :---: | :--- |
| **Local Development** | `local-persistent` (WiredTiger on disk at `server/.mongodb-data`, enabled strictly via `ALLOW_LOCAL_DB_FALLBACK=true` in `NODE_ENV=development`) | **VERIFIED** | Real MongoDB engine with Mongoose schemas, unique/compound indexes, and full data persistence verified across backend server restarts. |
| **Production (MongoDB Atlas)** | `atlas` (`MONGODB_URI` in `.env`, `ALLOW_LOCAL_DB_FALLBACK` disabled/ignored when `NODE_ENV=production`) | **UNRESOLVED (External Network Action Required)** | Connection from the current development host fails during TLS handshake (`SSL alert number 80`) because the current host IP is not whitelisted in MongoDB Atlas Network Access. Production fail-fast guards (`process.exit(1)` when Atlas is unreachable in `NODE_ENV=production`) are implemented and verified. |

> **Required External Action for Production Atlas Deployment:** Add the production server's static IP address (or configure Atlas VPC Peering / PrivateLink) in MongoDB Atlas → *Network Access*, and set valid `MONGODB_URI`, `JWT_SECRET` (≥ 32 chars), and `NODE_ENV=production`. Do **not** use `0.0.0.0/0` as a permanent production shortcut.

---

## 3. Detailed Suite Breakdown

### 3.1 Backend Unit & Security Audit (`npm run test:server` — 53/53 Passed)
Executed via `node server/test-backend.js`:
1. **Baseline Route Verification (5/5)**: `/api/health` status separation, `/api/providers` directory & dossier lookup, `404` on invalid provider ID and unknown routes.
2. **Atlas Placeholder & Fail-Closed Detection (3/3)**: Placeholder `MONGODB_URI` detection without network stalls, `HTTP 503` on `/api/auth/register` when DB is offline, demo seeding disabled in `NODE_ENV=production`.
3. **Authentication & JWT Validation (2/2)**: Invalid and expired JWTs rejected with `HTTP 401`.
4. **Error Handling & Mongoose CastError (1/1)**: Invalid ObjectIds return sanitized `HTTP 400` without leaking internal stack traces.
5. **Request Security & Attachment Controls (7/7)**: Unauthenticated `POST`/`PUT`/`DELETE`/download rejected (`401`), path traversal rejected (`400`), `.exe` extension rejected (`400`), spoofed MIME magic bytes rejected.
6. **Quote Ownership & Transition Controls (4/4)**: Unauthenticated access (`401`), invalid status (`400`), homeowner quote creation rejected (`403`).
7. **Project API & Stage Validation (4/4)**: Unauthenticated access (`401`), unwhitelisted stage name (`400`).
8. **Authentication Fallback Security (5/5)**: Fail-closed offline login, strict production block on demo fallback, fail-closed registration.
9. **Route Authorization & Cross-User Matrix (7/7)**: Cross-user request modification blocked, wrong-owner quote acceptance blocked, provider-only quote withdrawal, terminal quote immutability, non-participant project denial, terminal `Handover` immutability.
10. **Consistency & Regression Hardening (15/15)**: Failed project init aborts quote acceptance, compensating rollback deletes initialized project if quote save fails, idempotent acceptance reuses linked project, sparse unique index on `Project.quoteId`, sequential stage checks (blocks skip, regression, duplicate submission, and post-Handover mutation).

### 3.2 Automated E2E Lifecycle & Security (`npm run test:e2e` — 29/29 Passed)
Executed via `node server/test-e2e-lifecycle.js` against live `http://localhost:5000/api`:
- Verified `/api/health` reports `database: "connected"` (`databaseMode: "local-persistent"`).
- Verified HTTP security headers present and `X-Powered-By` disabled.
- Verified NoSQL operator injection in `GET /api/requests` query and `POST /api/auth/login` body rejected (`HTTP 400`).
- Verified 3-role registration/JWT flows (`homeowner`, `builder`, `professional`).
- Verified privilege escalation block: Builder cannot create a homeowner request (`HTTP 403`).
- Verified competitor privacy: Homeowner can access `GET /api/providers` (`200`), while Builder and Professional receive `HTTP 403`.
- Verified IDOR blocks on Request edit/delete, Quote acceptance, and Project access (`HTTP 403`).
- Verified forged `homeownerId` on `POST /api/quotes` is overwritten with the authoritative MongoDB Request owner.
- Verified duplicate active quote rejected (`HTTP 409`).
- Verified quote acceptance creates 1 Project at `Inception` and transitions linked Request to `Scope Approved`.
- Verified stage skipping (`Inception → Handover`) rejected (`HTTP 400`), sequential 6-stage completion to `Handover` (`status: "completed"`), and post-Handover immutability (`HTTP 400`).

### 3.3 Full Real API Workflow Acceptance + Restart Persistence (15/15 + 5/5 Passed)
Executed with dedicated timestamped test accounts (`ho_accept_*@craftique.test`, `builder_accept_*@craftique.test`, `unauth_accept_*@craftique.test`):
1. Registered & logged in Homeowner (`201`, `200`).
2. Created construction service request (`201`, `Pending Review`).
3. Registered & logged in Builder (`201`, `200`).
4. Confirmed request appeared in Builder Incoming Requests (`200`).
5. Submitted quotation (`amount: 6250000`, `timeline: "14 Months"`, `201`).
6. Re-authenticated as Homeowner (`200`).
7. Confirmed quotation appeared in Homeowner Received Quotes (`200`, `status: "sent"`).
8. Accepted quotation (`200`).
9. Confirmed **exactly 1** Project created at `Inception` (`status: "active"`).
10. Confirmed linked Request transitioned to `Scope Approved`.
11. Re-authenticated as Builder and confirmed the exact same Project appeared.
12. Progressed project through all 6 permitted stages (`Inception → Civil Foundation → Structural Framing → MEP Installation → Finishing → Handover`).
13. Confirmed both Homeowner and Builder observed `stage: "Handover"`, `status: "completed"`.
14. Confirmed unauthorized outsider received `403` on both `GET /api/projects/:id` and `PUT /api/projects/:id/stage`.
15. Confirmed duplicate quote (`409`) and duplicate quote acceptance / project creation (`400`) were blocked.
16. **Restart Persistence (5/5)**: Terminated and restarted `npm run server`; verified re-login, Request (`Scope Approved`), Quote (`accepted`), and Project (`Handover` / `completed`) persisted identically.
17. **Safe Cleanup**: Removed only the dedicated acceptance test records; confirmed pre-existing users (`36`) and requests (`14`) remained intact.

### 3.4 Unified Browser Privacy & Responsive Checks (6/6 Passed)
Verified in Chrome at desktop (`1280×800`) and mobile (`390×844`):
1. Homeowner can access Explore Network and browse providers.
2. Builder navigation contains no Explore Network link and direct access to `/craftique/explore.html` redirects back to Builder Portal (`HTTP 403` at API layer).
3. Professional navigation contains no Explore Network link and direct access to `/craftique/explore.html` redirects back to Professional Portal (`HTTP 403` at API layer).
4. Explore Network Technical Bulletins island displays clean empty state (all placeholder Lorem Ipsum records removed).
5. Global typography tokens (`Cormorant Garamond` + `Inter` + tabular numerals) verified consistently across Homeowner, Builder, and Professional dashboards.
6. Zero console errors and `0px` horizontal overflow at desktop and mobile viewports.

### 3.5 Static Type Check & Production Build
- `npm run lint` (`tsc --noEmit`): exited with code `0` (**0 errors**).
- `npm run build` (`vite build`): exited with code `0` in `6.61s`, generating all 8 unified entry HTML bundles (`index.html`, `login.html`, `signup.html`, `about.html`, `explore.html`, `homeowner/index.html`, `builder/index.html`, `professional/index.html`) plus compiled CSS (`22.49 kB`) and JS (`570.70 kB`, `164.50 kB` gzipped).
