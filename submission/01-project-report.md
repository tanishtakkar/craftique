# CRAFTIQUE — Architectural Construction Management Platform
## Complete Academic Project Report

---

## 1. Project Abstract

**CRAFTIQUE** is a full-stack architectural construction and project management web platform designed to connect **Homeowners**, **Builders**, and **Design Professionals** (Architects and Interior Designers) across the complete residential and commercial construction lifecycle. Unlike informal broker-led or spreadsheet-driven construction workflows, CRAFTIQUE enforces structured, database-backed state transitions from initial service request submission through competitive quotation evaluation, single-source-of-truth project initialization, and six-stage sequential construction milestone tracking.

The platform is architected as a **unified multi-page web application** served under `/craftique/` with **embedded React 19 Islands** (`ProjectsTrackerIsland` and `TechnicalBulletinsIsland`), backed by a **Node.js + Express REST API** and **MongoDB (Mongoose ODM)** persistence layer. Security is enforced across all layers using **bcrypt** password hashing, **JSON Web Token (JWT)** authentication, strict **Role-Based Access Control (RBAC)**, competitor-privacy isolation on the provider directory, NoSQL operator-injection guards, file-signature validation on architectural blueprint uploads, and database-level uniqueness constraints preventing duplicate project creation.

End-to-end verification achieved **53/53** backend unit and security audit tests, **29/29** automated E2E lifecycle tests, **15/15** live API workflow acceptance tests (including persistence across backend restart), **6/6** browser privacy checks, **0** TypeScript compilation errors, and a clean Vite production build.

---

## 2. Problem Statement

Residential and commercial construction projects frequently suffer from structural coordination failures:
1. **Fragmented Communication & Scope Drift**: Homeowners share project briefs, budgets, and architectural drawings across scattered messaging apps, resulting in misaligned expectations and unrecorded scope changes.
2. **Opaque Quotation Comparison**: Builders and design professionals submit inconsistent estimates without standardized pricing, timelines, or binding scope definitions linked to a specific request.
3. **Lack of Structured Milestone Governance**: Once work begins, neither homeowners nor contractors share a synchronized, auditable stage tracker capable of preventing stage-skipping or premature project closure.
4. **Role & Competitor Privacy Leakage**: Naive marketplace directories allow competing builders and professionals to scrape competitor profiles, pricing benchmarks, and portfolios instead of focusing on homeowner service requests.
5. **Unreliable Client-Only Prototypes**: Many academic and early-stage web applications rely on browser `localStorage` or mock JSON arrays, causing data loss across devices, insecure authorization, and broken cross-role synchronization.

---

## 3. Project Objectives

1. **Unified Multi-Role Platform**: Deliver a single cohesive web application (`/craftique/`) serving Homeowner, Builder, and Professional roles with dedicated, role-gated dashboards and a consistent architectural typography and visual design system.
2. **Authoritative Database Persistence**: Make MongoDB (via Mongoose schemas and indexes) the authoritative system of record for users, service requests, quotations, and active projects, persisting reliably across backend restarts.
3. **Enforced Construction Lifecycle**: Model and enforce the complete workflow `Service Request → Quotation → Acceptance → Project Initialization (Inception) → 6-Stage Sequential Progression → Handover (Completed)`.
4. **Role-Based Access Control & Competitor Privacy**: Implement JWT authentication and server-side RBAC so homeowners browse vetted providers and manage requests/quotes, while builders and professionals are strictly blocked (`HTTP 403`) from browsing competing provider profiles.
5. **Integrity & Security Hardening**: Prevent duplicate active quotes (`HTTP 409`), duplicate project creation (sparse unique index + idempotent acceptance), IDOR cross-user mutations (`HTTP 403`), NoSQL operator injection (`HTTP 400`), and spoofed file uploads.
6. **Automated Verification**: Validate backend security, API lifecycle integrity, TypeScript type safety, and production bundling through repeatable automated test suites.

---

## 4. Proposed Solution

CRAFTIQUE addresses these challenges through a layered, API-driven full-stack solution:
- **Unified Frontend with Embedded React 19 Islands**: Preserves a refined, fast-loading dark architectural multi-page experience (`index.html`, `login.html`, `signup.html`, `explore.html`, `about.html`, and role portals under `homeowner/`, `builder/`, and `professional/`) while mounting interactive React 19 components (`ProjectsTrackerIsland` for live 6-stage milestone progression and `TechnicalBulletinsIsland` for Explore bulletins) directly inside designated DOM containers via `src/islands/mountIslands.jsx`.
- **RESTful Express Backend**: Exposes modular, authenticated REST routes (`/api/auth`, `/api/requests`, `/api/providers`, `/api/quotes`, `/api/projects`, and `/api/health`) with centralized error sanitization and HTTP security headers.
- **Transactional & Compensating Quote Acceptance**: Accepting a quotation atomically transitions the quote to `accepted`, initializes exactly one `Project` at stage `Inception`, and updates the linked `Request` to `Scope Approved`, with MongoDB replica-set transaction support and compensating rollback on standalone instances.
- **Strict Sequential Stage Governance**: Enforces the six permitted stages (`Inception`, `Civil Foundation`, `Structural Framing`, `MEP Installation`, `Finishing`, `Handover`) sequentially, blocking stage skips, backward regressions, and post-`Handover` mutations.

---

## 5. Functional and Non-Functional Requirements

### 5.1 Functional Requirements
- **FR-01 User Registration & Login**: Users register with full name, email, password, password confirmation, location, and role (`homeowner`, `builder`, `professional`) and authenticate via JWT.
- **FR-02 Service Request Lifecycle**: Homeowners create, edit, and delete their own construction service requests (title, service type, location, budget, scope description, and optional architectural file attachments in PDF/PNG/JPG/WebP).
- **FR-03 Provider Directory (Homeowner & Public Only)**: Homeowners and unauthenticated guests browse vetted builders and professionals and inspect public profiles; authenticated builders and professionals are strictly blocked (`HTTP 403`).
- **FR-04 Quotation Submission & Governance**: Builders and professionals view incoming homeowner requests and submit structured quotations (amount, timeline, scope description, notes). Duplicate active quotes from the same provider on the same request are rejected (`HTTP 409`).
- **FR-05 Quotation Decision & Project Initialization**: Only the request's owning homeowner can accept or reject a quote (`HTTP 403` otherwise). Acceptance creates exactly one `Project` at `Inception` and marks the linked request `Scope Approved`.
- **FR-06 Six-Stage Project Tracking**: Both the homeowner and assigned provider view synchronized project status via the React 19 `ProjectsTrackerIsland` and advance stages sequentially through all six stages until terminal `Handover` (`status: "completed"`).

### 5.2 Non-Functional Requirements
- **NFR-01 Security**: Password hashing via `bcryptjs` (10 salt rounds), signed JWTs (`jsonwebtoken`), HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), disabled `X-Powered-By`, CORS origin allow-listing, auth rate limiting, and NoSQL injection guards.
- **NFR-02 Data Consistency**: Database-level unique indexes (`User.email`, `Project.quoteId` sparse unique), authoritative server-derived `homeownerId` on quotes, and compensating rollback if project creation or quote update fails.
- **NFR-03 Usability & Responsive Design**: Consistent typography tokens (`Cormorant Garamond` editorial headings + `Inter` UI body + tabular lining numerals) verified at desktop (`1280×800`) and mobile (`390×844`) viewports with zero horizontal overflow.
- **NFR-04 Reliability & Environment Safety**: Fail-closed behavior when the database is offline (`HTTP 503`), strict production fail-fast guards prohibiting local database fallback or demo seeding in `NODE_ENV=production`, and graceful shutdown on `SIGINT`/`SIGTERM`.

---

## 6. Technology Stack and Justification

| Layer | Technology | Version | Technical Justification |
| :--- | :--- | :--- | :--- |
| **Frontend Bundler** | Vite (MPA mode) | `6.2.3` | Fast HMR in development and optimized multi-entry production bundles for all 8 HTML entry points under `/craftique/`. |
| **UI Component Layer** | React & React DOM | `19.0.1` | Powers interactive islands (`ProjectsTrackerIsland`, `TechnicalBulletinsIsland`) with declarative state management without duplicating the entire application into a second SPA. |
| **Styling & Typography** | Tailwind CSS + Custom CSS Tokens | `4.1.14` | Utility classes paired with shared architectural CSS custom properties (`css/custom.css`), `Cormorant Garamond`, and `Inter`. |
| **Type Checking** | TypeScript (`tsc --noEmit`) | `~5.8.2` | Validates Vite configuration and typed client modules with zero compilation errors. |
| **Backend Runtime & API** | Node.js + Express | Express `4.21.2` | Lightweight, modular middleware and REST routing architecture well-suited for JSON APIs and multipart file uploads. |
| **Database & ODM** | MongoDB + Mongoose | Mongoose `9.11.3` | Flexible document model for architectural scopes and embedded attachment metadata, with strict schema validation, enums, and compound indexes. |
| **Local Dev Persistence** | `mongodb-memory-server` (WiredTiger) | `11.3.0` | Provides an explicit, development-only (`ALLOW_LOCAL_DB_FALLBACK=true`) persistent WiredTiger MongoDB instance stored on disk at `server/.mongodb-data` when Atlas is unreachable. |
| **Authentication & Security** | `bcryptjs` + `jsonwebtoken` | `3.0.3` / `9.0.3` | Industry-standard salted password hashing and stateless bearer JWT verification. |
| **File Uploads** | `multer` + Magic-Byte Validation | `2.5.0` | Enforces 5 MB size limits, filename sanitization, and binary header signature checks (PDF/PNG/JPG/WebP). |

---

## 7. System Architecture

CRAFTIQUE follows a **3-tier client–server architecture**:
1. **Presentation Tier (Browser — Port `3000` in dev / static `dist/` in prod)**: Unified MPA pages under `/craftique/` combined with modular ES services (`js/services/*`, `src/services/*`) and embedded React 19 Islands (`src/islands/*`).
2. **Application Tier (Express API — Port `5000`)**: Stateless REST API with middleware for CORS, security headers, JWT authentication (`server/middleware/auth.js`), role enforcement (`server/middleware/roles.js`), multipart uploads (`server/middleware/upload.js`), and sanitized error handling (`server/middleware/errorHandler.js`).
3. **Data Tier (MongoDB)**: Four core collections (`users`, `requests`, `quotes`, `projects`) managed via Mongoose ODM, plus local disk storage (`server/uploads/`) for verified architectural attachments.

*(See [02-architecture-diagrams.md](./02-architecture-diagrams.md) for all five visual Mermaid architecture diagrams.)*

---

## 8. Unified Frontend Architecture (Including React Islands)

Earlier iterations briefly experimented with a separate `/craftique/react` SPA, which was intentionally **merged and retired** so users experience **one unified application** at `/craftique/`:
- **Multi-Page Entry Points (`vite.config.ts`)**: `index.html`, `login.html`, `signup.html`, `explore.html`, `about.html`, `homeowner/index.html`, `builder/index.html`, and `professional/index.html`.
- **Legacy Route Redirect**: A Vite dev middleware (`legacyReactRedirect`) transparently redirects any legacy `/craftique/react*` URLs (`HTTP 302`) to their unified `/craftique/` equivalents.
- **React 19 Islands Architecture (`src/islands/mountIslands.jsx`)**:
  - Uses a `WeakMap` (`mountedRoots`) to safely mount and re-render React 19 roots via `createRoot()` inside `<StrictMode>` without duplicating mounts.
  - **`ProjectsTrackerIsland.jsx`**: Mounted inside `#homeowner-projects-section`, `#active-projects` (Builder), and `#current-projects` (Professional). Fetches live projects from `GET /api/projects`, visualizes the 6-stage progress stepper, and submits sequential stage advances via `PUT /api/projects/:id/stage`.
  - **`TechnicalBulletinsIsland.jsx`**: Mounted inside `#architectural-bulletins` on `explore.html`, displaying verified industry bulletins or a clean empty state (all placeholder Lorem Ipsum mock feeds were removed).
- **Shared Typography & Design System (`css/custom.css`)**: Defines global font tokens (`--font-display`, `--font-sans`), tabular numerals (`font-variant-numeric: tabular-nums lining-nums`), dark matte charcoal surfaces, and muted gold accents consistently across every page and role portal.

---

## 9. Backend Architecture and REST API Structure

The backend entry point (`server/index.js`) validates environment configuration (`server/config/env.js`), connects to MongoDB (`server/config/db.js`), seeds development demo accounts/requests (strictly skipped when `NODE_ENV=production`), and mounts five API routers plus `/api/health`:

| Route Prefix | Endpoints | Access Control | Responsibility |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET /` | Public | Reports server status, database connection state (`connected`/`disconnected`), `databaseMode` (`atlas`, `local-persistent`, `disconnected`), and uptime. |
| `/api/auth` | `POST /register`, `POST /login`, `GET /me` | Public (rate-limited) / JWT for `/me` | Account creation, bcrypt credential verification, JWT issuance, and session validation. |
| `/api/providers` | `GET /`, `GET /:id` | Public & `homeowner` only (**`403` for `builder` & `professional`**) | Verified provider directory and profile lookup with competitor-privacy enforcement. |
| `/api/requests` | `GET /`, `POST /`, `PUT /:id`, `PUT /:id/status`, `DELETE /:id`, `GET /:id/attachment/:filename` | Auth / Role-specific (`homeowner` for create/edit/delete) | Service request CRUD, pagination (`page`, `limit`), status updates, and authenticated blueprint download. |
| `/api/quotes` | `GET /`, `POST /`, `PUT /:id` | JWT + Role (`builder`/`professional` create & withdraw; `homeowner` accept/reject) | Quotation creation with duplicate guard (`409`), ownership verification, and atomic acceptance + project initialization. |
| `/api/projects` | `GET /`, `GET /:id`, `PUT /:id/stage` | JWT + Participant-only (`homeownerId` or `providerId`) | Synchronized project listing, participant-gated dossier view, and strict sequential 6-stage progression. |

---

## 10. Database Design and Schema Descriptions

All persistent application data resides in MongoDB via four Mongoose models (`server/models/`):

1. **`User` (`server/models/User.js`)**
   - Fields: `name` (min 2 chars), `email` (unique, lowercase, regex-validated), `passwordHash` (excluded from JSON via `toJSON`), `role` (`enum: ["homeowner", "builder", "professional"]`), `location`, `companyName`, `timestamps`.
   - Methods: `comparePassword(candidatePassword)` via `bcryptjs.compare`.
2. **`Request` (`server/models/Request.js`)**
   - Fields: `title` (min 4 chars), `serviceType`, `location`, `budget`, `description` (min 15 chars), `status` (`enum: ["Pending Review", "Under Evaluation", "Scope Approved", "Declined"]`), `createdBy` (`ObjectId` ref `User`), `homeownerId`, `homeownerName`, `providerId`, `providerName`, `providerRole`, `projectType`, `attachments` (embedded subdocuments storing filename, originalName, mimeType, size, path, uploadedAt), `timestamps`.
   - Indexes: `{ createdBy: 1, createdAt: -1 }`, `{ homeownerId: 1 }`, `{ providerId: 1 }`, `{ status: 1 }`.
3. **`Quote` (`server/models/Quote.js`)**
   - Fields: `requestId` (`ObjectId` ref `Request`), `homeownerId` (authoritatively derived from MongoDB `Request`), `providerId`, `providerName`, `providerRole` (`enum: ["builder", "professional"]`), `title`, `projectType`, `location`, `budget`, `amount` (Number, min `0`), `timeline`, `description`, `notes`, `status` (`enum: ["sent", "accepted", "rejected", "withdrawn"]`), `timestamps`.
   - Indexes: `{ homeownerId: 1, createdAt: -1 }`, `{ providerId: 1, createdAt: -1 }`, `{ requestId: 1 }`.
4. **`Project` (`server/models/Project.js`)**
   - Fields: `title`, `requestId` (`ObjectId` ref `Request`), `quoteId` (`ObjectId` ref `Quote`, **`unique: true, sparse: true`**), `homeownerId`, `providerId`, `homeownerName`, `providerName`, `providerRole`, `projectType`, `budget`, `timeline`, `scope`, `notes`, `location`, `stage` (`enum: ["Inception", "Civil Foundation", "Structural Framing", "MEP Installation", "Finishing", "Handover"]`), `status` (`enum: ["active", "completed", "paused"]`), `timestamps`.
   - Indexes: `{ quoteId: 1 }` (unique, sparse), `{ homeownerId: 1, createdAt: -1 }`, `{ providerId: 1, createdAt: -1 }`.

---

## 11. Authentication and Role-Based Access Control (RBAC)

- **Registration & Password Hashing**: Passwords (minimum 6 characters, matched with `confirmPassword`) are hashed using `bcryptjs.hash(password, 10)` before storage; `passwordHash` is stripped from all serialized API responses.
- **JWT Session Tokens**: Signed with `config.jwtSecret` and `config.jwtExpiresIn` (default `7d`), encoding `{ id, email, role, name }`. Verified on every protected endpoint by `requireAuth` (`server/middleware/auth.js`), returning `HTTP 401` for missing, malformed, or expired tokens.
- **Role Enforcement (`requireRole` & Route Guards)**:
  - **Homeowner**: Can access Explore Network, create/edit/delete own service requests, compare and accept/reject received quotes, and track own active projects.
  - **Builder**: Blocked from Explore Network / `/api/providers` (`HTTP 403` + UI navigation removal + client guard `guardExploreAccess()`), views incoming homeowner requests, submits/withdraws own quotes, and progresses assigned projects.
  - **Professional**: Same competitor-privacy isolation (`HTTP 403` on `/api/providers`), views incoming requests, submits architectural/design quotations, and tracks assigned projects.

---

## 12. Homeowner, Builder, and Professional Workflows

1. **Homeowner Workflow**: Logs in → optionally browses vetted builders/professionals on **Explore Network** → submits a structured **Service Request** (with optional blueprint attachment) → reviews incoming **Quotations** from builders/professionals → clicks **Accept Quotation** → request automatically transitions to `Scope Approved` and a single **Project** launches at `Inception` → monitors real-time progress through `Handover` via the embedded React 19 `ProjectsTrackerIsland`.
2. **Builder Workflow**: Logs in to the **Builder Portal** (no competitor directory access) → reviews eligible homeowner briefs under **Incoming Requests** → submits a binding **Quotation** (price, timeline, scope, notes) → once accepted, accesses the synchronized **Active Project** → advances construction milestones sequentially (`Inception → Civil Foundation → Structural Framing → MEP Installation → Finishing → Handover`).
3. **Professional Workflow**: Logs in to the **Professional Portal** (no competitor directory access) → reviews architectural/interior design briefs → submits scoped proposals or updates request evaluation status (`Under Evaluation` / `Declined`) → tracks active design-build projects in the synchronized React 19 tracker.

---

## 13. Security Implementation

- **Authentication & Rate Limiting**: `authRateLimiter` caps login/register attempts per IP (30 per 15 min in production; 200 in development).
- **Competitor Privacy Isolation**: `restrictProviderDirectory` in `server/routes/providerRoutes.js` inspects optional JWTs and returns `HTTP 403` to authenticated `builder` and `professional` accounts on both `GET /api/providers` and `GET /api/providers/:id`.
- **IDOR Prevention**: Every `PUT`/`DELETE` on requests, `PUT` on quotes, and `GET`/`PUT` on projects verifies that `req.user.id` matches the authoritative document owner/participant (`HTTP 403` otherwise).
- **NoSQL Injection Guards**: Request query filters and login payloads explicitly validate primitive `string` types, rejecting MongoDB operator objects (e.g., `{ "$ne": "" }`) with `HTTP 400`.
- **File Upload Hardening**: `multer` enforces extension whitelisting and 5 MB limits; `validateFileSignature()` reads the first 12 bytes of uploaded files to verify authentic `%PDF-`, PNG, JPEG, or RIFF/WEBP magic bytes; attachment downloads block path traversal (`../`) and require authentication.
- **HTTP Security Headers & Sanitized Errors**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, disabled `X-Powered-By`, and centralized `errorHandler` that converts Mongoose `CastError`/`ValidationError` into clean `HTTP 400` JSON without leaking stack traces.

---

## 14. Testing Methodology and Actual Test Results

Testing combined four complementary layers executed directly against the repository:
1. **Backend Unit, Middleware & Security Audit (`npm run test:server`)**: **53 / 53 passed** (fail-closed offline detection, JWT validation, CastError sanitization, upload signature & path-traversal rejection, RBAC matrix, compensating rollback, and stage transition rules).
2. **Automated E2E Lifecycle & Security Suite (`npm run test:e2e`)**: **29 / 29 passed** against live MongoDB persistence (NoSQL injection rejection, 3-role JWT flows, competitor privacy `403`, IDOR checks, duplicate quote `409`, quote acceptance → `Scope Approved` + `Inception` project, 6-stage progression, and terminal `Handover` immutability).
3. **Full Real API Acceptance Workflow + Restart Persistence**: **15 / 15 steps passed** plus **5 / 5 restart persistence checks** verified after terminating and restarting the Express server, followed by targeted cleanup of only the dedicated test records.
4. **Browser Verification, Static Type Check & Production Build**: **6 / 6 unified browser privacy checks passed**, `npm run lint` (`tsc --noEmit`) passed with **0 errors**, and `npm run build` (`vite build`) produced all 8 production HTML/JS/CSS bundles cleanly.

*(Full evidence and local-vs-Atlas database distinction are detailed in [03-testing-report.md](./03-testing-report.md).)*

---

## 15. Limitations and Future Enhancements

### Current Known Limitations
1. **Production MongoDB Atlas Connectivity (External Network Constraint)**: While the production fail-fast configuration is implemented and verified, the current development host IP is not whitelisted in the MongoDB Atlas cluster's Network Access list (producing TLS `SSL alert number 80` during handshake). Local development verification therefore runs against the persistent WiredTiger local fallback (`databaseMode: "local-persistent"`, stored in `server/.mongodb-data`), which is strictly disabled when `NODE_ENV=production`.
2. **Real-Time Push Notifications**: Cross-role updates synchronize reliably on API fetch/refresh rather than via WebSockets / Server-Sent Events.
3. **Payment & Escrow Integration**: Quotations and project budgets are tracked as structured records without live payment gateway or milestone escrow disbursement.
4. **Bundle Code Splitting**: The unified Vite bundle (`dist/assets/app-*.js`, ~570 kB raw / ~164 kB gzipped) currently emits a chunk-size advisory warning and can be further split via dynamic imports.

### Future Enhancements
1. **MongoDB Atlas Deployment & CI/CD**: Whitelist production deployment server IPs (or configure VPC Peering / PrivateLink) in MongoDB Atlas and automate tests in GitHub Actions.
2. **Real-Time Messaging & WebSocket Alerts**: Add Socket.IO for instant homeowner–builder chat, quote alerts, and live stage-change notifications.
3. **Cloud Object Storage**: Migrate architectural blueprint attachments from local `server/uploads/` to encrypted S3 / Google Cloud Storage with signed URLs.
4. **Milestone Escrow & Digital Contracts**: Integrate e-signature workflows and stage-gated milestone payments.

---

## 16. Conclusion

CRAFTIQUE successfully fulfills its objective of delivering a secure, database-backed, unified architectural construction management platform. By combining a cohesive multi-page frontend with embedded React 19 Islands, a hardened Express REST API, strict RBAC and competitor-privacy enforcement, and verified MongoDB persistence, the platform demonstrates production-aligned full-stack engineering practices ready for academic evaluation and live demonstration.
