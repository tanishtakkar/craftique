# CRAFTIQUE — Complete Backend Codebase Audit & University Viva Documentation Package

> **Document Role**: Senior Backend Architecture Audit, Concept-to-Code Mapping & Viva Defense Manual  
> **Project Repository**: `craftique-main` (Full-Stack Architectural & Construction Service Coordination Platform)  
> **Core Syllabus Scope**: 1. Express.js | 2. Node.js | 3. Multer | 4. Authentication & Authorization | 5. MongoDB & Mongoose  
> **Verification Baseline**: `53 / 53` Automated Backend Security & Consistency Tests Passing (`npm run test:server`)  
> **Persistence Disclosure**: Codebase implements complete Mongoose schemas, indexes, and dual-mode transactions, but operates in **fail-closed mode (`HTTP 503`)** in the current environment because `.env` contains a placeholder cluster URI (`craftique-cluster.mongodb.net`) detected by `isPlaceholderUri()`. Live MongoDB Atlas persistence is **not verified** without live credentials.

---

## Table of Contents
1. **Project Architecture Overview & Viva Executive Summary**
2. **Complete Project Structure & File-by-File Audit**
3. **Complete Concept-to-Code Mapping Tables (Express, Node, Multer, Auth, MongoDB/Mongoose)**
4. **In-Depth Syllabus Concept Explanations (Mapped to Actual Code)**
5. **Function-by-Function Deep Code Audit (35 Functions with 12-Point Breakdown & Verbatim Code)**
6. **Complete End-to-End CRAFTIQUE Backend Workflows (Workflows A through H with Flowcharts)**
7. **Database Relationship Diagrams (ER Diagram & Complete Schema Matrix)**
8. **High-Yield Code Snippets Index for Viva Demonstration**
9. **Code Audit Findings, Documentation Discrepancies & Security Considerations**
10. **Top 20 University Viva Questions & Detailed Model Answers**
11. **Examiner Cross-Question Preparation (Deep Follow-Up Traps & Defenses)**
12. **Final Quick-Revision Sheet (All 17 Endpoints & Key Constants)**

---

# 1. Project Architecture Overview & Viva Executive Summary

## 1.1 System Purpose & Domain Context
**CRAFTIQUE** is a full-stack architectural and construction service coordination platform engineered to connect three distinct stakeholder roles across a unified project lifecycle:
1. **Homeowners (`role: "homeowner"`)**: Clients who publish residential or commercial construction service requests, attach architectural drawings/blueprints (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`), review incoming commercial quotations, accept or reject bids, and monitor construction milestones.
2. **Builders (`role: "builder"`)**: General contractors and structural construction firms (e.g., *Apex Structural Ltd.*, *Northline Builders*, *UrbanFrame Construction*) who evaluate client service requests, download technical blueprint attachments, submit commercial quotations, and advance active projects through sequential construction stages.
3. **Professionals (`role: "professional"`)**: Specialized architectural, interior design, and MEP (Mechanical, Electrical, Plumbing) consultants (e.g., *Ar. Maya Sharma*, *Arjun Design Studio*, *Rohan Electrical Services*) who bid on specialized architectural/engineering requests and execute project phases.

## 1.2 Dual-Mode Full-Stack Architecture (MPA + React SPA + Express REST API)
Inspection of the repository reveals a **hybrid two-tier frontend + modular REST backend architecture**:
* **Backend Tier (`server/`)**: Built on **Node.js (ES Modules)** and **Express.js 4.21.2**, backed by **MongoDB** and **Mongoose 9.11.3** ODM, **bcryptjs 3.0.3** for salted password hashing, **jsonwebtoken 9.0.3** for stateless Bearer authentication, and **Multer 2.5.0** for multi-tier validated disk file uploads. Listening on port `5000` (`http://localhost:5000/api`).
* **Primary Interactive Frontend Tier (`src/` + `react.html`)**: A **React 19 Single-Page Application (SPA)** bundled by **Vite 6.2.3** (`http://localhost:3000/craftique/react.html`), communicating with the Express backend through a centralized **Axios 1.20.0** HTTP client (`src/services/apiClient.js`) and domain service modules (`authService.js`, `quoteService.js`, `projectService.js`, `feedService.js`), managed globally by `CraftiqueContext.jsx`.
* **Static Multi-Page Portal Tier (`index.html`, `login.html`, `signup.html`, `explore.html`, `about.html`, `homeowner/`, `builder/`, `professional/`, `js/`)**: Standalone HTML5 pages powered by legacy browser-storage scripts (`js/ui.js`, `js/auth.js`, `js/requests.js`, `js/quotes.js`, `js/projects.js`, `js/app.js`). **Important Viva Distinction**: The `js/` scripts operate purely against browser `localStorage` and `sessionStorage` (`craftique_users`, `craftique_requests`, `craftique_quotes`, `craftique_projects`, `craftique_current_user`) and do **not** call the Express backend. All real backend API calls originate from the React SPA (`src/services/*` and `src/context/CraftiqueContext.jsx`) and the automated test runner (`server/test-backend.js`).

## 1.3 Critical Persistence & Environment Reality Check (Viva Defense Must-Know)
> **[!IMPORTANT] Evidence-Based Persistence Status**
> In the current project environment, **live MongoDB Atlas persistence is NOT verified**.
> * **Why?** The file `.env` contains a placeholder cluster hostname (`craftique-cluster.mongodb.net`), and `.env.example` contains `mongodb+srv://<username>:<password>@cluster0.mongodb.net/craftique?retryWrites=true&w=majority`.
> * **How the Backend Responds**: During server startup (`server/index.js` line 75), `connectDB()` in `server/config/db.js` (lines 50–55) invokes `isPlaceholderUri(config.mongoUri)` (lines 27–42). Because `isPlaceholderUri()` explicitly matches `"cluster0.mongodb.net"`, `"craftique-cluster.mongodb.net"`, `"<username>"`, and `"<password>"`, it immediately returns `true`, logs `[DATABASE NOTICE] MONGODB_URI is not configured or contains placeholder credentials. Persistence disabled (fail-closed mode).`, and returns `false` without attempting a network socket connection.
> * **Fail-Closed Guarantee**: Every database-dependent endpoint in `authRoutes.js`, `requestRoutes.js`, `quoteRoutes.js`, and `projectRoutes.js` calls `isDatabaseConnected()` (`mongoose.connection.readyState === 1`). When disconnected (`readyState === 0`), all database routes immediately return **HTTP `503 Service Unavailable`** instead of faking persistence in memory.

---

# 2. Complete Project Structure & File-by-File Audit

## 2.1 High-Level Directory Tree
```text
craftique-main/
├── .env                                  # Local environment variables (git-ignored, contains secrets/URI)
├── .env.example                          # Sanitized template for environment configuration
├── .gitignore                            # Git exclusion rules (node_modules, .env, server/uploads, dist)
├── package.json                          # NPM manifest, scripts, dependencies, and "type": "module"
├── package-lock.json & bun.lock          # Deterministic dependency lockfiles
├── vite.config.ts                        # Vite MPA + SPA bundler & dev server configuration (Port 3000)
├── tsconfig.json                         # TypeScript compiler & JSX type-checking rules (noEmit)
├── netlify.toml                          # Static hosting redirect and security header rules
├── server/                               # === BACKEND CORE (Node.js + Express + Mongoose + Multer) ===
│   ├── index.js                          # Express app initialization, middleware pipeline, route mounting, shutdown
│   ├── test-backend.js                   # 53-assertion automated backend integration & security test suite
│   ├── config/
│   │   ├── env.js                        # dotenv loader, config object export, and validateEnv()
│   │   └── db.js                         # Mongoose connection lifecycle, isPlaceholderUri(), fail-closed checks
│   ├── middleware/
│   │   ├── auth.js                       # requireAuth() JWT Bearer token verification middleware
│   │   ├── roles.js                      # requireRole(...allowedRoles) RBAC closure middleware
│   │   ├── upload.js                     # Multer diskStorage, crypto random naming, extension & MIME filter
│   │   └── errorHandler.js               # notFoundHandler (404) & centralized 4-arg errorHandler
│   ├── models/
│   │   ├── User.js                       # User Mongoose schema, comparePassword() method, toJSON sanitizer
│   │   ├── Request.js                    # Request & embedded attachmentSchema, virtual date formatter
│   │   ├── Quote.js                      # Quote Mongoose schema linking Request, Homeowner, and Provider
│   │   └── Project.js                    # Project Mongoose schema with unique sparse index on quoteId
│   └── routes/
│       ├── authRoutes.js                 # /api/auth: register, login, me, ensureDemoUsersSeeded()
│       ├── requestRoutes.js              # /api/requests: CRUD, Multer upload, magic-byte check, protected download
│       ├── providerRoutes.js             # /api/providers: static specialist directory & search/filter
│       ├── quoteRoutes.js                # /api/quotes: list, issue, accept/reject/withdraw, dual-mode consistency
│       └── projectRoutes.js              # /api/projects: list, get by ID, sequential stage state machine
├── src/                                  # === REACT SPA FRONTEND (Connects to Express Backend) ===
│   ├── services/
│   │   ├── apiClient.js                  # Axios instance, Bearer token interceptor, normalizeApiError()
│   │   ├── authService.js                # loginUser(), registerUser(), production-guarded demo fallback
│   │   ├── quoteService.js               # fetchQuotes(), submitQuote(), updateQuoteStatus()
│   │   ├── projectService.js             # fetchProjects(), updateProjectStage(), ALLOWED_STAGES
│   │   └── feedService.js                # fetchBulletins() with AbortSignal and simulation modes
│   ├── context/
│   │   └── CraftiqueContext.jsx          # Global state orchestration for Auth, Requests, Quotes, Projects
│   ├── components/                       # UI & workflow components (RequestForm, RequestItem, QuoteSection, ProjectSection, etc.)
│   ├── pages/                            # Route views (RequestsPage, LoginPage, SignupPage, ExplorePage, etc.)
│   ├── data/
│   │   └── mockData.js                   # INITIAL_PROVIDERS (used by backend providerRoutes.js) & sample requests
│   ├── App.jsx                           # React Router DOM route definitions
│   └── main.jsx                          # React DOM root mounting entry
└── js/                                   # === LEGACY STATIC MPA SCRIPTS (Browser LocalStorage Only) ===
    ├── ui.js, auth.js, requests.js, quotes.js, projects.js, app.js
```

## 2.2 Detailed File-by-File Backend & Configuration Audit

### A. Root Configuration & Package Files

#### 1. `package.json`
* **1. What is this file?**: The Node Package Manager (NPM) project manifest at the root of the repository (`Lines 1–48`).
* **2. Why does it exist?**: Defines the module system (`"type": "module"`), executable CLI scripts (`dev`, `server`, `test:server`, `build`, `lint`), and production/development dependency versions.
* **3. Responsibility**: Tells Node.js to treat all `.js` files as native ECMAScript Modules (ESM) rather than CommonJS, and locks compatible library versions.
* **4. Viva Syllabus Concepts Implemented**: Node.js `package.json`, `npm`, ES Modules (`"type": "module"`), Dependencies vs. `devDependencies`, NPM Scripts.
* **5. Important Scripts / Configurations**:
  * `"type": "module"` (`Line 5`) — Enables `import`/`export` syntax across `server/` and `src/`.
  * `"server": "node server/index.js"` (`Line 8`) — Launches the Express backend server.
  * `"test:server": "node server/test-backend.js"` (`Line 9`) — Runs the 53-test backend audit suite.
  * Core Backend Dependencies (`Lines 19–31`): `axios` (`^1.20.0`), `bcryptjs` (`^3.0.3`), `cors` (`^2.8.6`), `dotenv` (`^17.2.3`), `express` (`^4.21.2`), `jsonwebtoken` (`^9.0.3`), `mongoose` (`^9.11.3`), `multer` (`^2.5.0`).
* **6. Interacting Files**: Read by Node.js runtime, `npm`, `vite`, and `tsc`.

#### 2. `.env.example` & `.env`
* **1. What is this file?**: Environment variable definition files (`Lines 1–19`). `.env` holds active runtime environment variables (excluded from Git via `.gitignore` line 20), while `.env.example` provides a safe committed template.
* **2. Why does it exist?**: Decouples sensitive deployment configuration (ports, database connection strings, JWT signing secrets, upload limits) from application source code (12-Factor App methodology).
* **3. Responsibility**: Supplies key-value pairs injected into `process.env` by `dotenv`.
* **4. Viva Syllabus Concepts Implemented**: Node.js Environment Variables (`process.env`), `dotenv`, Configuration Security, Secret Management.
* **5. Important Keys (`Lines 12–19`)**:
  * `PORT=5000`
  * `NODE_ENV=development`
  * `MONGODB_URI`
  * `JWT_SECRET`
  * `JWT_EXPIRES_IN=7d`
  * `MAX_FILE_SIZE_BYTES=5242880` (5 MB in bytes: $5 \times 1024 \times 1024 = 5,242,880$)
  * `UPLOAD_DIR=./server/uploads`
  * `CLIENT_ORIGIN=http://localhost:3000`
* **6. Interacting Files**: Loaded by `server/config/env.js`.

---

### B. Backend Configuration Folder (`server/config/`)

#### 3. `server/config/env.js`
* **1. What is this file?**: Centralized backend configuration loader and validator (`Lines 1–27`).
* **2. Why does it exist?**: Avoids scattering raw `process.env.*` accesses and fallback strings across multiple route and middleware files.
* **3. Responsibility**: Calls `dotenv.config()`, parses integer values (`PORT`, `MAX_FILE_SIZE_BYTES`), provides safe development defaults, and warns if production security requirements are violated.
* **4. Viva Syllabus Concepts Implemented**: Node.js ES Modules (`import`/`export`), `dotenv`, `process.env`, Type coercion (`parseInt`), Security posture validation.
* **5. Important Functions & Exports**:
  * `config` object (`Lines 4–13`) — Exports normalized settings (`port`, `nodeEnv`, `mongoUri`, `jwtSecret`, `jwtExpiresIn`, `maxFileSizeBytes`, `uploadDir`, `clientOrigin`).
  * `validateEnv()` (`Lines 15–27`) — Checks for missing `JWT_SECRET` and logs a `[SECURITY WARN]` if `nodeEnv === "production"` while the default development secret (`"craftique_default_dev_secret_2026"`) is still active.
* **6. Interacting Files**: Imported by `server/index.js`, `server/config/db.js`, `server/middleware/auth.js`, `server/middleware/upload.js`, `server/routes/authRoutes.js`, `server/routes/requestRoutes.js`, and `server/test-backend.js`.

#### 4. `server/config/db.js`
* **1. What is this file?**: MongoDB Atlas connection manager and connection-state inspector (`Lines 1–92`).
* **2. Why does it exist?**: Manages the asynchronous Mongoose connection lifecycle, prevents DNS/network hangs when placeholder URIs are present, tracks live connection state, and closes connections cleanly on server shutdown.
* **3. Responsibility**: Establishes the Mongoose connection pool, exposes real-time database readiness (`readyState === 1`), and enforces fail-closed behavior when unconfigured.
* **4. Viva Syllabus Concepts Implemented**: MongoDB connection, Mongoose `mongoose.connect()`, Connection pooling (`maxPoolSize: 10`), Timeouts (`serverSelectionTimeoutMS: 5000`, `socketTimeoutMS: 45000`), Event-driven architecture (`mongoose.connection.on`), `async/await`, `try/catch`, Fail-closed design.
* **5. Important Functions**:
  * `isPlaceholderUri(uri)` (`Lines 27–42`) — Inspects a URI string for placeholder tokens (`<username>`, `cluster0.mongodb.net`, `craftique-cluster.mongodb.net`, etc.) or invalid schemes.
  * `connectDB()` (`Lines 50–71`) — Connects to MongoDB if URI is valid; returns `Promise<boolean>`.
  * `isDatabaseConnected()` (`Lines 79–81`) — Checks `mongoose.connection.readyState === 1`.
  * `closeDB()` (`Lines 86–92`) — Calls `await mongoose.connection.close()` if `readyState !== 0`.
* **6. Interacting Files**: Imported by `server/index.js`, `server/routes/authRoutes.js`, `server/routes/requestRoutes.js`, `server/routes/quoteRoutes.js`, `server/routes/projectRoutes.js`, and `server/test-backend.js`.

---

### C. Backend Server Entry Point (`server/index.js`)

#### 5. `server/index.js`
* **1. What is this file?**: The main Express.js application entry point and HTTP server bootstrapper (`Lines 1–95`).
* **2. Why does it exist?**: Initializes the Express app, registers global middleware in the exact required sequence, mounts modular routers under `/api/*`, attaches 404 and global error handlers, binds the TCP port via `app.listen()`, triggers non-production database seeding, and handles OS termination signals (`SIGINT`, `SIGTERM`).
* **3. Responsibility**: Orchestrates the entire HTTP request-response pipeline from incoming socket connection to response transmission or centralized error formatting.
* **4. Viva Syllabus Concepts Implemented**: Express application creation (`express()`), `app.use()`, CORS middleware, `express.json()`, `express.urlencoded()`, Custom security headers middleware (`req, res, next`), `app.get("/api/health")`, Modular routing, Error-handling middleware registration order, `app.listen()`, Node.js `process.uptime()`, `process.on("SIGINT" | "SIGTERM")`, Graceful shutdown.
* **5. Important Functions & Handlers**:
  * CORS Origin Validator (`Lines 24–30`)
  * Security Headers Middleware (`Lines 42–47`)
  * Health Check Handler `GET /api/health` (`Lines 50–58`)
  * Server Startup Callback in `app.listen()` (`Lines 72–80`)
  * `handleShutdown(signal)` (`Lines 83–90`)
* **6. Interacting Files**: Imports `env.js`, `db.js`, `authRoutes.js`, `requestRoutes.js`, `providerRoutes.js`, `quoteRoutes.js`, `projectRoutes.js`, and `errorHandler.js`. Imported by `server/test-backend.js`.

---

### D. Backend Middleware Folder (`server/middleware/`)

#### 6. `server/middleware/auth.js`
* **1. What is this file?**: Stateless JWT authentication guard middleware (`Lines 1–32`).
* **2. Why does it exist?**: Protects private API endpoints by verifying that the caller possesses a valid, non-expired JSON Web Token issued by the server.
* **3. Responsibility**: Extracts the Bearer token from `req.headers.authorization`, cryptographically verifies it using `jwt.verify(token, config.jwtSecret)`, attaches the decoded user identity `{ id, email, role, name }` to `req.user`, or short-circuits with HTTP `401 Unauthorized`.
* **4. Viva Syllabus Concepts Implemented**: Express Middleware (`req, res, next`), Bearer Token parsing, JWT verification (`jwt.verify()`), Token expiry (`TokenExpiredError`), HTTP `401 Unauthorized`.
* **5. Important Functions**:
  * `requireAuth(req, res, next)` (`Lines 4–32`).
* **6. Interacting Files**: Uses `server/config/env.js`. Imported by `authRoutes.js`, `requestRoutes.js`, `quoteRoutes.js`, and `projectRoutes.js`.

#### 7. `server/middleware/roles.js`
* **1. What is this file?**: Role-Based Access Control (RBAC) authorization middleware factory (`Lines 1–22`).
* **2. Why does it exist?**: Restricts role-specific actions (such as submitting a commercial quotation, which is restricted to `"builder"` and `"professional"` roles) even after a user is authenticated.
* **3. Responsibility**: Returns a configured Express middleware function that compares `req.user.role` (case-insensitively) against a whitelist of `...allowedRoles`. Returns `401` if `req.user` is missing, `403 Forbidden` if the role is not permitted, or calls `next()`.
* **4. Viva Syllabus Concepts Implemented**: Higher-order functions / Closures in JavaScript, Express Authorization Middleware, Role-Based Access Control (RBAC), HTTP `401` vs `403`.
* **5. Important Functions**:
  * `requireRole(...allowedRoles)` (`Lines 1–22`).
* **6. Interacting Files**: Imported by `server/routes/quoteRoutes.js` (`Line 6`, used at `Line 142`).

#### 8. `server/middleware/upload.js`
* **1. What is this file?**: Multer multipart file upload configuration and first-tier validator (`Lines 1–67`).
* **2. Why does it exist?**: Parses `multipart/form-data` requests containing architectural blueprints/photos, enforces file size and format restrictions, and stores files on disk with cryptographically random filenames.
* **3. Responsibility**: Ensures `server/uploads` directory exists, configures `multer.diskStorage` (`destination` and `filename`), enforces a 5 MB file size limit (`config.maxFileSizeBytes`), and filters uploads by extension (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`) and MIME type (`application/pdf`, `image/png`, `image/jpeg`, `image/webp`).
* **4. Viva Syllabus Concepts Implemented**: Multer configuration, `multer.diskStorage()`, Filename sanitization (`crypto.randomBytes(16)`), Extension & MIME whitelisting (`fileFilter`), File-size limits (`limits.fileSize`), Node.js `fs`, `path`, and `crypto` core modules.
* **5. Important Functions & Exports**:
  * `storage` (`multer.diskStorage` with `destination` at `Lines 31–33` and `filename` at `Lines 34–45`)
  * `fileFilter(req, file, cb)` (`Lines 49–59`)
  * `uploadAttachment` (`Lines 61–67`) — Configured Multer instance consumed via `uploadAttachment.single("attachment")`.
* **6. Interacting Files**: Uses `server/config/env.js`. Imported by `server/routes/requestRoutes.js`. Errors thrown here are caught by `server/middleware/errorHandler.js`.

#### 9. `server/middleware/errorHandler.js`
* **1. What is this file?**: Catch-all 404 route handler and centralized 4-parameter Express error-handling middleware (`Lines 1–83`).
* **2. Why does it exist?**: Guarantees that every unhandled error (Multer upload limits, invalid file types, Mongoose bad ObjectIds, schema validation failures, duplicate keys, JWT failures, or unexpected runtime errors) returns a structured, sanitized JSON response `{ success: false, error: "..." }` without crashing the Node.js process or leaking stack traces.
* **3. Responsibility**: Maps specific error classes/codes to accurate HTTP status codes (`400`, `401`, `404`, `409`, `413`, `500`).
* **4. Viva Syllabus Concepts Implemented**: Express 4-argument Error-Handling Middleware `(err, req, res, next)`, HTTP Status Codes (`400`, `401`, `404`, `409`, `413`, `500`), `MulterError` (`LIMIT_FILE_SIZE`), Mongoose `CastError`, `ValidationError`, MongoDB Duplicate Key (`err.code === 11000`), JWT Errors, Production error sanitization.
* **5. Important Functions**:
  * `notFoundHandler(req, res, next)` (`Lines 1–6`)
  * `errorHandler(err, req, res, next)` (`Lines 8–83`)
* **6. Interacting Files**: Mounted at the end of the pipeline in `server/index.js` (`Lines 68–69`) and unit-tested directly in `server/test-backend.js` (`Lines 223–250`).

---

### E. Backend Database Models Folder (`server/models/`)

#### 10. `server/models/User.js`
* **1. What is this file?**: Mongoose Schema and Model for platform users (`Lines 1–60`).
* **2. Why does it exist?**: Defines the structure, validation rules, unique email index, password verification method, and JSON serialization sanitizer for user accounts in the `users` collection.
* **3. Responsibility**: Validates user attributes (`name`, `email`, `passwordHash`, `role`, `location`, `companyName`), compares candidate passwords against stored bcrypt hashes, and strips `passwordHash` and `__v` when converting documents to JSON.
* **4. Viva Syllabus Concepts Implemented**: Mongoose `Schema` and `Model`, Schema Validation (`required`, `minlength`, `match` regex, `enum`), Unique Index (`unique: true` on `email`), Instance Methods (`userSchema.methods.comparePassword`, `userSchema.methods.toJSON`), `bcryptjs` (`bcrypt.compare()`).
* **5. Important Functions & Methods**:
  * `userSchema.methods.comparePassword(candidatePassword)` (`Lines 48–50`)
  * `userSchema.methods.toJSON()` (`Lines 53–58`)
* **6. Interacting Files**: Imported by `server/routes/authRoutes.js` and referenced via `ref: "User"` in `server/models/Request.js`.

#### 11. `server/models/Request.js`
* **1. What is this file?**: Mongoose Schema and Model for construction service requests and their embedded file attachments (`Lines 1–83`).
* **2. Why does it exist?**: Represents client project briefs posted by homeowners, storing both project specifications and an embedded array of uploaded attachment metadata documents.
* **3. Responsibility**: Enforces validation on `title` (min 4 chars), `serviceType`, `location`, `budget`, `description` (min 15 chars), and `status` enum (`"Pending Review"`, `"Under Evaluation"`, `"Scope Approved"`), references the creator `User` via `createdBy` (`ObjectId`), embeds `attachments` (`[attachmentSchema]`), and provides a virtual `formattedCreatedAt` property mapped into JSON output.
* **4. Viva Syllabus Concepts Implemented**: Embedded Subdocument Schemas (`attachmentSchema` with `{ _id: false }`), Document Referencing (`mongoose.Schema.Types.ObjectId`, `ref: "User"`), Mongoose Virtuals (`requestSchema.virtual("formattedCreatedAt")`), `toJSON` Transform (`_id` to `id`, `formattedCreatedAt` to `createdAt`).
* **5. Important Functions & Virtuals**:
  * `requestSchema.virtual("formattedCreatedAt").get(...)` (`Lines 65–71`)
  * `requestSchema.set("toJSON", { virtuals: true, transform: (doc, ret) => ... })` (`Lines 73–81`)
* **6. Interacting Files**: Imported by `server/routes/requestRoutes.js` and referenced via `ref: "Request"` in `server/models/Quote.js` and `server/models/Project.js`.

#### 12. `server/models/Quote.js`
* **1. What is this file?**: Mongoose Schema and Model for commercial quotations submitted by builders and professionals (`Lines 1–71`).
* **2. Why does it exist?**: Tracks commercial bids linking a target service request (`requestId`), the recipient homeowner (`homeownerId`), and the issuing specialist (`providerId`, `providerRole`), along with financial (`amount`), schedule (`timeline`), and lifecycle state (`status`).
* **3. Responsibility**: Validates positive numeric `amount` (`min: 0`), enforces `providerRole` enum (`["builder", "professional"]`) and `status` enum (`["sent", "accepted", "rejected", "withdrawn"]`), and normalizes `_id` to `id` in JSON responses.
* **4. Viva Syllabus Concepts Implemented**: Mongoose Schema & Model, `ObjectId` Reference (`requestId` -> `"Request"`), Numeric `min` validation, Enumerated state validation, `toJSON` transformation.
* **5. Important Methods**:
  * `quoteSchema.set("toJSON", { transform: (doc, ret) => ... })` (`Lines 63–69`)
* **6. Interacting Files**: Imported by `server/routes/quoteRoutes.js` and referenced via `ref: "Quote"` in `server/models/Project.js`.

#### 13. `server/models/Project.js`
* **1. What is this file?**: Mongoose Schema and Model for active construction projects initialized upon quote acceptance (`Lines 1–56`).
* **2. Why does it exist?**: Tracks the real-world execution of an accepted quotation across six sequential architectural/civil stages from `"Inception"` to `"Handover"`.
* **3. Responsibility**: Links `requestId` (`ref: "Request"`) and `quoteId` (`ref: "Quote"`), enforces a **database-level unique sparse index** on `quoteId` (`unique: true, sparse: true` at `Lines 17–18`) so a single quote can never spawn duplicate projects, and validates `stage` and `status` enums.
* **4. Viva Syllabus Concepts Implemented**: Mongoose Schema & Model, Unique and Sparse Indexes (`unique: true, sparse: true`), `ObjectId` References, State Machine Enum validation (`stage` and `status`).
* **5. Important Methods**:
  * `projectSchema.set("toJSON", { transform: (doc, ret) => ... })` (`Lines 48–54`)
* **6. Interacting Files**: Imported by `server/routes/quoteRoutes.js`, `server/routes/projectRoutes.js`, and `server/test-backend.js`.

---

### F. Backend Route Controllers Folder (`server/routes/`)

#### 14. `server/routes/authRoutes.js`
* **1. What is this file?**: Express Router handling user registration, login, session verification, and development demo user seeding (`Lines 1–209`). Mounted at `/api/auth`.
* **2. Why does it exist?**: Implements the complete identity lifecycle: onboarding new users with bcrypt-hashed passwords, authenticating existing users, issuing signed JWTs, and verifying active sessions.
* **3. Responsibility**: Validates registration/login payloads, enforces email uniqueness (`409 Conflict`), hashes passwords (`bcrypt.hash(password, 10)`), verifies passwords (`user.comparePassword(password)`), enforces role consistency during login (`403 Forbidden` on role mismatch), signs JWTs (`jwt.sign()`), and seeds 3 demo accounts in non-production environments when MongoDB is connected.
* **4. Viva Syllabus Concepts Implemented**: `express.Router()`, `POST` and `GET` endpoints, `bcryptjs` hashing & salt rounds (`10`), `jwt.sign()`, Route-level input validation, HTTP `201`, `200`, `400`, `401`, `403`, `404`, `409`, `503`, Production environment guards.
* **5. Important Functions & Route Handlers**:
  * `ensureDemoUsersSeeded()` (`Lines 36–58`)
  * `POST /api/auth/register` (`Lines 61–123`)
  * `POST /api/auth/login` (`Lines 126–180`)
  * `GET /api/auth/me` (`Lines 183–207`)
* **6. Interacting Files**: Imports `User.js`, `env.js`, `auth.js`, and `db.js`. Mounted by `server/index.js`.

#### 15. `server/routes/requestRoutes.js`
* **1. What is this file?**: Express Router handling construction service requests, Multer file uploads, binary magic-byte inspection, ownership-guarded updates/deletions, and protected attachment downloads (`Lines 1–358`). Mounted at `/api/requests`.
* **2. Why does it exist?**: Manages the core service request pipeline and implements multi-layer file security for architectural attachments.
* **3. Responsibility**: Lists filterable requests (`GET /`), processes authenticated multipart request creation (`POST /`), verifies binary file headers (`validateFileSignature`), cleans up orphan files on validation/DB failure (`cleanupUploadedFile`), enforces creator ownership on status updates (`PUT /:id/status`) and deletions (`DELETE /:id`), checks shared file references before unlinking on delete, and serves protected downloads (`GET /:id/attachment/:filename`) with path-traversal protection and role/ownership checks.
* **4. Viva Syllabus Concepts Implemented**: `express.Router()`, Query parameters (`req.query`), Route parameters (`req.params`), Multer middleware chaining (`uploadAttachment.single("attachment")`), `req.file` and `req.body`, Binary Buffer & File Descriptor I/O (`Buffer.alloc(12)`, `fs.openSync`, `fs.readSync`, `fs.unlinkSync`), Magic-byte validation, Ownership authorization (`403`), Path traversal defense (`path.basename`, `startsWith`), `res.sendFile()`, Mongoose `find()`, `create()`, `findById()`, `save()`, `countDocuments()`, `findByIdAndDelete()`, `insertMany()`.
* **5. Important Functions & Route Handlers**:
  * `validateFileSignature(filePath, originalName)` (`Lines 13–52`)
  * `ensureRequestsSeeded()` (`Lines 82–96`)
  * `GET /api/requests` (`Lines 99–122`)
  * `POST /api/requests` (`Lines 125–211`) & internal helper `cleanupUploadedFile()` (`Lines 130–134`)
  * `PUT /api/requests/:id/status` (`Lines 214–253`)
  * `DELETE /api/requests/:id` (`Lines 256–299`)
  * `GET /api/requests/:id/attachment/:filename` (`Lines 302–356`)
* **6. Interacting Files**: Imports `Request.js`, `upload.js`, `auth.js`, `db.js`, and `env.js`. Mounted by `server/index.js`.

#### 16. `server/routes/providerRoutes.js`
* **1. What is this file?**: Express Router serving the directory of verified builders and architectural professionals (`Lines 1–48`). Mounted at `/api/providers`.
* **2. Why does it exist?**: Provides public read endpoints to list, filter by role category, search by keyword, and retrieve individual specialist dossiers by ID.
* **3. Responsibility**: Filters the static `INITIAL_PROVIDERS` array (imported from `src/data/mockData.js`) using `req.query.category` and `req.query.search`, and looks up single providers by `req.params.id`.
* **4. Viva Syllabus Concepts Implemented**: `express.Router()`, `req.query` filtering, `req.params` lookup, Synchronous array transformations, HTTP `200` vs `404`. (Note: Uses static in-memory data rather than a Mongoose model.)
* **5. Important Route Handlers**:
  * `GET /api/providers` (`Lines 7–30`)
  * `GET /api/providers/:id` (`Lines 33–46`)
* **6. Interacting Files**: Imports `INITIAL_PROVIDERS` from `src/data/mockData.js`. Mounted by `server/index.js`.

#### 17. `server/routes/quoteRoutes.js`
* **1. What is this file?**: Express Router managing commercial quotations and dual-mode atomic/compensating quote acceptance (`Lines 1–294`). Mounted at `/api/quotes`.
* **2. Why does it exist?**: Enables builders/professionals to bid on service requests and enables homeowners to accept or reject bids, automatically initializing a construction `Project` upon acceptance with strict data consistency.
* **3. Responsibility**: Enforces role-aware quote listing (`GET /`), RBAC-guarded quote creation (`POST /` with `requireRole("builder", "professional")`), ownership-verified status transitions (`PUT /:id`), terminal state immutability, duplicate project prevention, and dual-mode consistency (`supportsTransactions()` + `processQuoteAcceptance()`).
* **4. Viva Syllabus Concepts Implemented**: RBAC (`requireRole`), Resource-level ownership (`quote.homeownerId === userId` vs `quote.providerId === userId`), State machine validation, MongoDB Multi-Document ACID Transactions (`mongoose.startSession()`, `startTransaction()`, `commitTransaction()`, `abortTransaction()`, `endSession()`), Compensating Transaction / Rollback Pattern, Idempotency.
* **5. Important Functions & Route Handlers**:
  * `supportsTransactions()` (`Lines 15–22`)
  * `processQuoteAcceptance(quote, options)` (`Lines 31–102`)
  * `GET /api/quotes` (`Lines 105–139`)
  * `POST /api/quotes` (`Lines 142–176`)
  * `PUT /api/quotes/:id` (`Lines 179–292`)
* **6. Interacting Files**: Imports `Quote.js`, `Project.js`, `auth.js`, `roles.js`, and `db.js`. Mounted by `server/index.js` and tested in `server/test-backend.js`.

#### 18. `server/routes/projectRoutes.js`
* **1. What is this file?**: Express Router managing active construction projects and sequential stage progression (`Lines 1–187`). Mounted at `/api/projects`.
* **2. Why does it exist?**: Allows project participants (the homeowner and the assigned provider) to track and advance construction execution through 6 ordered engineering phases.
* **3. Responsibility**: Lists participant-filtered projects (`GET /`), retrieves single project details with participant verification (`GET /:id`), and enforces strict sequential stage transitions (`PUT /:id/stage`) via `validateStageTransition()`, automatically marking `project.status = "completed"` when `"Handover"` is reached.
* **4. Viva Syllabus Concepts Implemented**: Participant-level authorization, Deterministic Finite State Machine (`ALLOWED_STAGES` + `validateStageTransition`), Immutability of terminal states (`"Handover"`), Mongoose `find()`, `findById()`, `save()`.
* **5. Important Functions & Route Handlers**:
  * `ALLOWED_STAGES` constant (`Lines 9–16`)
  * `validateStageTransition(currentStage, newStage)` (`Lines 24–69`)
  * `GET /api/projects` (`Lines 72–102`)
  * `GET /api/projects/:id` (`Lines 105–131`)
  * `PUT /api/projects/:id/stage` (`Lines 134–185`)
* **6. Interacting Files**: Imports `Project.js`, `auth.js`, and `db.js`. Mounted by `server/index.js` and tested in `server/test-backend.js`.

---

### G. Backend Automated Testing (`server/test-backend.js`) & Frontend API Service Connectors (`src/services/`)

#### 19. `server/test-backend.js`
* **1. What is this file?**: Standalone 53-assertion integration, security, and consistency test runner (`Lines 1–859`).
* **2. Why does it exist?**: Verifies all backend routes, JWT validation, RBAC, Multer file filters, magic-byte checks, path traversal defenses, CastError sanitization, offline auth fallback guards, and quote-to-project compensation logic without external test runner dependencies.
* **3. Responsibility**: Boots `server/index.js` if not already running (`ensureServerRunning()`), mints test JWTs (`createTestToken()`), executes HTTP `fetch()` requests and unit assertions across 10 test suites, and exits with code `0` (53/53 pass) or `1`.
* **4. Viva Syllabus Concepts Implemented**: Automated API testing, `jwt.sign()` test token generation (including expired tokens `expiresIn: "-1s"`), Multipart boundary construction, Mock injection for failure/rollback testing.
* **5. Important Functions**: `assert(condition, message)` (`Lines 22–30`), `createTestToken(payload, expiresIn)` (`Lines 33–35`), `ensureServerRunning()` (`Lines 68–83`), `runAllTests()` (`Lines 85–854`).

#### 20. `src/services/apiClient.js`, `authService.js`, `quoteService.js`, `projectService.js`
* **1. What are these files?**: The frontend-to-backend HTTP service layer in the React SPA.
* **2. Why do they exist?**: Encapsulate Axios configuration, automatic JWT `Authorization: Bearer <token>` injection, error normalization, and fail-closed demo fallback logic.
* **3. Important Functions**:
  * `src/services/apiClient.js`: `setAuthToken(token)` (`Lines 10–12`), `apiClient` request interceptor (`Lines 25–30`), `normalizeApiError(error)` (`Lines 36–102`).
  * `src/services/authService.js`: `isValidEmail(email)` (`Lines 39–43`), `loginUser({ email, password, role })` (`Lines 56–131`), `registerUser(...)` (`Lines 140–184`).
  * `src/services/quoteService.js`: `fetchQuotes(requestId)` (`Lines 19–35`), `submitQuote(quoteData)` (`Lines 44–72`), `updateQuoteStatus(quoteId, status)` (`Lines 84–104`).
  * `src/services/projectService.js`: `fetchProjects()` (`Lines 23–36`), `updateProjectStage(projectId, stage)` (`Lines 47–67`).

# 3. Complete Concept-to-Code Mapping Table

The table below maps every syllabus concept across **Express.js**, **Node.js**, **Multer**, **Authentication & Authorization**, and **MongoDB & Mongoose** to its exact implementation in the CRAFTIQUE repository. Features supported by a library but not invoked in the codebase are explicitly labeled **`THEORY ONLY / NOT USED IN THIS PROJECT`**.

## 3.1 Express.js Concept-to-Code Map

| Technology / Concept | Folder | File | Function / Class / Method | Purpose | Related Files |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Express application creation** | `server/` | `index.js` (Line 19) | `const app = express()` | Instantiates the top-level Express HTTP application instance. | `server/test-backend.js` |
| **`app.listen()`** | `server/` | `index.js` (Lines 72–80) | `app.listen(config.port, async () => { ... })` | Binds the HTTP server to TCP port `5000` (`config.port`) and runs post-start DB connection & seeding. | `server/config/env.js`, `server/config/db.js` |
| **Routing (App-level)** | `server/` | `index.js` (Lines 50–58) | `app.get("/api/health", (req, res) => ...)` | Defines the top-level health check endpoint returning service status, DB state, and uptime. | `server/config/db.js` |
| **Express Router (`Router()`)** | `server/routes/` | `authRoutes.js` (L9), `requestRoutes.js` (L10), `providerRoutes.js` (L4), `quoteRoutes.js` (L9), `projectRoutes.js` (L6) | `const router = Router()` | Creates modular, mountable mini-applications for each resource domain. | `server/index.js` |
| **`app.use()` (Global Middleware & Mounting)** | `server/` | `index.js` (Lines 22–47, 61–69) | `app.use(cors(...))`, `app.use(express.json(...))`, `app.use("/api/...", router)` | Registers global request parsers, security headers, sub-routers, 404 handler, and error handler in sequence. | All files in `server/routes/` & `server/middleware/` |
| **Middleware (Custom & Third-Party)** | `server/middleware/`, `server/` | `auth.js` (L4), `roles.js` (L1), `upload.js` (L61), `errorHandler.js` (L1, L8), `index.js` (L22–47) | `requireAuth`, `requireRole`, `uploadAttachment`, `notFoundHandler`, `errorHandler` | Intercepts requests to enforce CORS, parse bodies, set security headers, verify JWTs, check roles, process files, and format errors. | All route files |
| **`req, res, next` Lifecycle** | `server/middleware/`, `server/routes/` | `auth.js` (L4), `roles.js` (L2), `errorHandler.js` (L1, L8), all route handlers | `(req, res, next) => { ... }` | Reads client input (`req`), sends HTTP responses (`res`), or forwards control/errors (`next()`, `next(error)`). | `server/index.js` |
| **Route Parameters (`req.params`)** | `server/routes/` | `requestRoutes.js` (L230, 262, 305, 315), `providerRoutes.js` (L34), `quoteRoutes.js` (L194), `projectRoutes.js` (L111, 148) | `req.params.id`, `req.params.filename` | Extracts dynamic URL segments (`/:id`, `/:id/status`, `/:id/attachment/:filename`, `/:id/stage`). | `server/middleware/errorHandler.js` (`CastError`) |
| **Query Parameters (`req.query`)** | `server/routes/` | `requestRoutes.js` (L108), `providerRoutes.js` (L8), `quoteRoutes.js` (L111) | `req.query.status`, `req.query.serviceType`, `req.query.category`, `req.query.search`, `req.query.requestId` | Filters collection listings via URL query strings (e.g., `?status=Pending%20Review`, `?requestId=...`). | `src/services/quoteService.js` |
| **Request & Response Handling** | `server/routes/` | All route files | `req.body`, `req.headers`, `res.status(code).json(...)`, `res.sendFile(filePath)` | Reads JSON/form payloads and headers; sends structured JSON payloads or binary file streams (`res.sendFile`). | `src/services/apiClient.js` |
| **HTTP Methods (`GET`, `POST`, `PUT`, `DELETE`)** | `server/routes/` | `authRoutes.js`, `requestRoutes.js`, `providerRoutes.js`, `quoteRoutes.js`, `projectRoutes.js` | `router.get()`, `router.post()`, `router.put()`, `router.delete()` | Maps CRUD and state-transition operations to standard RESTful HTTP verbs. | `server/index.js` (`methods` in CORS) |
| **HTTP Status Codes** | `server/routes/`, `server/middleware/` | All route & middleware files | `200`, `201`, `400`, `401`, `403`, `404`, `409`, `413`, `500`, `503` | Communicates exact outcome semantics (e.g., `201 Created`, `401 Unauthorized`, `403 Forbidden`, `409 Conflict`, `413 Payload Too Large`, `503 Service Unavailable`). | `src/services/apiClient.js` |
| **Error-Handling Middleware** | `server/middleware/` | `errorHandler.js` (Lines 8–83) | `export function errorHandler(err, req, res, next)` | Express 4-argument middleware catching all synchronous/asynchronous errors passed via `next(error)`. | `server/index.js` (Line 69) |
| **API Endpoints (16 Total)** | `server/` | `index.js` & `server/routes/*.js` | `/api/health`, `/api/auth/*`, `/api/requests/*`, `/api/providers/*`, `/api/quotes/*`, `/api/projects/*` | Complete REST API surface for the CRAFTIQUE platform. | `src/services/*.js`, `server/test-backend.js` |

---

## 3.2 Node.js Concept-to-Code Map

| Technology / Concept | Folder | File | Function / Class / Method | Purpose | Related Files |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Runtime Architecture (V8 + libuv + Event Loop)** | `server/` | `index.js`, `config/db.js`, `routes/*.js` | Node.js v22+ process executing JS via V8 and delegating async I/O to libuv | Executes non-blocking HTTP handling, bcrypt hashing, and Mongoose socket I/O on a single JS thread with worker pool offloading. | `package.json` |
| **Synchronous Execution** | `server/middleware/`, `server/routes/` | `upload.js` (L9–11), `requestRoutes.js` (L17–19, 132, 284, 345) | `fs.existsSync()`, `fs.mkdirSync()`, `fs.openSync()`, `fs.readSync()`, `fs.closeSync()`, `fs.unlinkSync()` | Performs deterministic local file-system checks, 12-byte header reads, directory setup, and immediate orphan file cleanup. | `server/config/env.js` |
| **Asynchronous Execution** | `server/config/`, `server/routes/` | `db.js` (L50, 86), `authRoutes.js`, `requestRoutes.js`, `quoteRoutes.js`, `projectRoutes.js` | `mongoose.connect()`, `bcrypt.hash()`, `bcrypt.compare()`, `User.findOne()`, `RequestModel.create()` | Offloads network I/O and CPU-intensive cryptographic hashing so the Event Loop stays responsive. | `server/models/*.js` |
| **Callbacks** | `server/` | `index.js` (L24, 72, 85, 92–93), `config/db.js` (L7, 11, 15), `middleware/upload.js` (L31, 34, 49) | Multer `cb(null, ...)`, CORS `callback(null, true)`, `mongoose.connection.on(...)`, `server.close(...)` | Continuation functions invoked when events fire or middleware validation completes. | `server/middleware/errorHandler.js` |
| **Promises** | `server/config/`, `src/services/` | `db.js` (L48), `feedService.js` (L90, 96, 102), `test-backend.js` (L80, 856) | `new Promise((r) => setTimeout(r, 200))`, `.catch(...)` | Represents eventual completion or failure of asynchronous operations. | All `async` functions |
| **`async` / `await`** | `server/`, `src/services/` | `index.js`, `db.js`, `User.js`, `authRoutes.js`, `requestRoutes.js`, `quoteRoutes.js`, `projectRoutes.js` | `async (req, res, next) => { await ... }` | Syntactic sugar over Promises allowing asynchronous code to be written and reasoned about sequentially. | `src/context/CraftiqueContext.jsx` |
| **`try` / `catch` Exception Handling** | `server/routes/`, `server/middleware/`, `server/config/` | `db.js` (L57–70), `auth.js` (L16–31), all async route handlers | `try { ... } catch (error) { next(error); }` | Captures rejected Promises and synchronous exceptions in async routes, forwarding them to `errorHandler`. | `server/middleware/errorHandler.js` |
| **ES Modules (`import` / `export`)** | Root, `server/`, `src/` | `package.json` (L5: `"type": "module"`), all `.js`/`.jsx` files | `import express from "express"`, `export function ...`, `export default router` | Standard ECMAScript module system used across 100% of the project. | `server/index.js` (`import.meta.url`) |
| **CommonJS (`require` / `module.exports`)** | N/A | **THEORY ONLY / NOT USED IN THIS PROJECT** | N/A (`"type": "module"` is enforced in `package.json`) | Legacy Node.js module system; replaced in CRAFTIQUE by native ES Modules (`import`/`export` and `fileURLToPath(import.meta.url)`). | `server/index.js` (Lines 4, 14–15) |
| **Node Core Modules (`fs`, `path`, `crypto`, `url`)** | `server/` | `index.js` (L3–4), `middleware/upload.js` (L2–4), `routes/requestRoutes.js` (L2–3) | `crypto.randomBytes(16)`, `path.resolve()`, `path.extname()`, `path.basename()`, `fileURLToPath()` | Built-in Node.js APIs for cryptographic randomness, cross-platform file paths, and binary file inspection. | `server/test-backend.js` |
| **`npm` & `package.json` Scripts** | Root | `package.json` (Lines 6–47) | `npm run dev`, `npm run server`, `npm run test:server`, `npm run build`, `npm run lint` | Manages package dependencies (`dependencies` vs `devDependencies`) and task automation scripts. | `package-lock.json` |

---

## 3.3 Multer & File Security Concept-to-Code Map

| Technology / Concept | Folder | File | Function / Class / Method | Purpose | Related Files |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Multer Configuration** | `server/middleware/` | `upload.js` (Lines 61–67) | `export const uploadAttachment = multer({ storage, limits, fileFilter })` | Binds storage engine, 5 MB file size limit, and MIME/extension validator into a reusable middleware factory. | `server/config/env.js` |
| **Storage Engine: `DiskStorage`** | `server/middleware/` | `upload.js` (Lines 30–46) | `const storage = multer.diskStorage({ destination, filename })` | Streams uploaded files directly to `./server/uploads` on the local filesystem. | `server/routes/requestRoutes.js` |
| **Storage Engine: `MemoryStorage`** | N/A | **THEORY ONLY / NOT USED IN THIS PROJECT** | `multer.memoryStorage()` (Not used) | Stores files in RAM as `Buffer` objects (`req.file.buffer`); avoided in CRAFTIQUE to prevent RAM exhaustion on multi-megabyte blueprints. | `server/middleware/upload.js` |
| **`upload.single()`** | `server/routes/` | `requestRoutes.js` (Line 125) | `uploadAttachment.single("attachment")` | Accepts a single file from the multipart form field named `"attachment"` and populates `req.file`. | `src/components/RequestForm.jsx`, `src/context/CraftiqueContext.jsx` (L108) |
| **`upload.array()`** | N/A | **THEORY ONLY / NOT USED IN THIS PROJECT** | `upload.array(fieldName, maxCount)` (Not used) | Accepts multiple files under a single field name; CRAFTIQUE uses `.single("attachment")` per request. | `server/routes/requestRoutes.js` |
| **`upload.fields()`** | N/A | **THEORY ONLY / NOT USED IN THIS PROJECT** | `upload.fields([{ name, maxCount }])` (Not used) | Accepts multiple files across multiple differently named form fields. | N/A |
| **`req.file`** | `server/routes/` | `requestRoutes.js` (Lines 131–133, 158–167, 179–187, 206–208) | `req.file.filename`, `req.file.originalname`, `req.file.mimetype`, `req.file.size`, `req.file.path` | Provides metadata and disk path of the uploaded file to the `POST /api/requests` handler. | `server/models/Request.js` (`attachmentSchema`) |
| **`req.files`** | N/A | **THEORY ONLY / NOT USED IN THIS PROJECT** | `req.files` (Not used) | Populated only by `upload.array()` or `upload.fields()`; not used since `.single()` populates `req.file`. | N/A |
| **`req.body` (Multipart Text Fields)** | `server/routes/` | `requestRoutes.js` (Line 127) | `const { title, serviceType, location, budget, description } = req.body` | Populated by Multer alongside `req.file` when parsing `multipart/form-data` payloads. | `src/context/CraftiqueContext.jsx` (Lines 103–107) |
| **File-Size Limits** | `server/middleware/`, `server/middleware/` | `upload.js` (Lines 63–65), `errorHandler.js` (Lines 12–18) | `limits: { fileSize: config.maxFileSizeBytes }` (5 MB = `5242880` bytes) | Rejects files larger than 5 MB with `MulterError` (`LIMIT_FILE_SIZE`), converted to HTTP `413 Payload Too Large`. | `server/config/env.js` (Line 10) |
| **MIME Type Validation** | `server/middleware/` | `upload.js` (Lines 14–19, 52) | `ALLOWED_MIME_TYPES.has(file.mimetype)` | Whitelists `"application/pdf"`, `"image/png"`, `"image/jpeg"`, and `"image/webp"`. | `server/middleware/errorHandler.js` (Line 26) |
| **File Extension Validation** | `server/middleware/` | `upload.js` (Lines 21–27, 37–41, 50–52) | `ALLOWED_EXTENSIONS.has(ext)` | Whitelists `".pdf"`, `".png"`, `".jpg"`, `".jpeg"`, and `".webp"` in both `fileFilter` and `filename`. | `server/test-backend.js` (Lines 316–331) |
| **Magic-Byte Validation (Binary Signature)** | `server/routes/` | `requestRoutes.js` (Lines 13–52, 158–167) | `validateFileSignature(filePath, originalName)` | Reads first 12 bytes via `fs.readSync` to verify binary file headers (`%PDF-`, `\x89PNG\r\n\x1a\n`, `\xFF\xD8\xFF`, `RIFF....WEBP`) and deletes spoofed files. | `server/test-backend.js` (Lines 333–354) |
| **Filename Generation** | `server/middleware/` | `upload.js` (Lines 34–45) | `` `doc_${Date.now()}_${randomHex}${sanitizedExt}` `` | Combines timestamp and 16 cryptographic random bytes (`32` hex chars) to prevent collisions and directory traversal on write. | `crypto` module |
| **Path Traversal Protection** | `server/routes/` | `requestRoutes.js` (Lines 305–308, 332, 342–345) | Rejects `..`, `/`, `\`; applies `path.basename()`; verifies `filePath.startsWith(uploadDirectory)` | Blocks directory escape attacks (e.g., `../../.env`) on the download endpoint with HTTP `400` / `404`. | `server/test-backend.js` (Lines 305–313) |
| **File Downloads & Authorization** | `server/routes/`, `src/components/` | `requestRoutes.js` (Lines 302–356), `RequestItem.jsx` (Lines 31–69) | `GET /api/requests/:id/attachment/:filename` (`res.sendFile`), `handleDownloadAttachment` (`responseType: "blob"`) | Verifies JWT (`requireAuth`), checks creator ownership or `builder`/`professional` role, verifies attachment membership on request, and streams file. | `src/services/apiClient.js` |

---

## 3.4 Authentication & Authorization Concept-to-Code Map

| Technology / Concept | Folder | File | Function / Class / Method | Purpose | Related Files |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Registration** | `server/routes/`, `src/services/` | `authRoutes.js` (Lines 61–123), `authService.js` (Lines 140–184) | `router.post("/register", ...)`, `registerUser(...)` | Validates user input, checks duplicate email (`409`), hashes password with bcrypt, creates `User` in MongoDB, and returns signed JWT (`201`). | `server/models/User.js` |
| **Login** | `server/routes/`, `src/services/` | `authRoutes.js` (Lines 126–180), `authService.js` (Lines 56–131) | `router.post("/login", ...)`, `loginUser(...)` | Finds user by email, verifies bcrypt hash, checks role match (`403` if mismatched), and returns signed JWT (`200`). | `server/models/User.js` |
| **Password Hashing (`bcryptjs`)** | `server/routes/` | `authRoutes.js` (Lines 44, 94) | `await bcrypt.hash(password, 10)` | One-way salted cryptographic hashing of plaintext passwords prior to `User.create()`. | `server/models/User.js` (`passwordHash`) |
| **Hash Comparison** | `server/models/`, `server/routes/` | `User.js` (Lines 48–50), `authRoutes.js` (Line 148) | `userSchema.methods.comparePassword`, `bcrypt.compare(candidatePassword, this.passwordHash)` | Extracts salt from stored `passwordHash` and verifies candidate password in constant time. | `server/routes/authRoutes.js` |
| **Salt & Cost Factor** | `server/routes/` | `authRoutes.js` (Lines 44, 94) | Cost factor `10` ($2^{10} = 1,024$ key expansion rounds) | Auto-generates a unique 128-bit random salt per user and applies 1,024 blowfish rounds to defeat rainbow-table and brute-force attacks. | `bcryptjs` |
| **JWT (`jsonwebtoken`)** | `server/routes/`, `server/middleware/` | `authRoutes.js` (L3, 103, 160), `auth.js` (L1, 17) | `jwt.sign(...)`, `jwt.verify(...)` | Stateless RFC 7519 JSON Web Token creation and verification using HMAC-SHA256 (`HS256`). | `server/config/env.js` (`jwtSecret`, `jwtExpiresIn`) |
| **`jwt.sign()` & Payload Structure** | `server/routes/` | `authRoutes.js` (Lines 103–107, 160–164) | `jwt.sign({ id: user._id, email: user.email, role: user.role, name: user.name }, config.jwtSecret, { expiresIn: config.jwtExpiresIn })` | Embeds user identity claims (`id`, `email`, `role`, `name`) and signs with server secret. | `server/test-backend.js` (`createTestToken`) |
| **`jwt.verify()`** | `server/middleware/` | `auth.js` (Line 17) | `const decoded = jwt.verify(token, config.jwtSecret)` | Validates cryptographic signature and `exp` timestamp; returns decoded payload or throws `JsonWebTokenError` / `TokenExpiredError`. | `server/middleware/errorHandler.js` (Lines 59–71) |
| **Token Expiry** | `server/config/`, `server/middleware/` | `env.js` (Line 9: `"7d"`), `auth.js` (Lines 21–25) | `JWT_EXPIRES_IN=7d`, `error.name === "TokenExpiredError"` | Automatically invalidates tokens after 7 days; returns HTTP `401` `"Session expired. Please sign in again."` | `server/test-backend.js` (Lines 58–66, 207–215) |
| **Bearer Token Transport** | `src/services/`, `server/middleware/` | `apiClient.js` (Lines 25–30), `auth.js` (Lines 5–14) | `config.headers.Authorization = \`Bearer ${authToken}\``, `authHeader.startsWith("Bearer ")` | Transmits JWT in HTTP `Authorization` request header and splits on `" "` to extract token string. | All protected routes |
| **Authentication Middleware** | `server/middleware/` | `auth.js` (Lines 4–32) | `export function requireAuth(req, res, next)` | Verifies caller identity and populates `req.user`. | `authRoutes.js`, `requestRoutes.js`, `quoteRoutes.js`, `projectRoutes.js` |
| **Authorization Middleware (RBAC)** | `server/middleware/` | `roles.js` (Lines 1–22) | `export function requireRole(...allowedRoles)` | Enforces role membership (e.g., `requireRole("builder", "professional")` on `POST /api/quotes`). | `server/routes/quoteRoutes.js` (Line 142) |
| **User Ownership & Resource-Level Authorization** | `server/routes/` | `requestRoutes.js` (L236, 268, 321), `quoteRoutes.js` (L119–128, 227–243), `projectRoutes.js` (L82–91, 117, 155) | `request.createdBy.toString() !== req.user.id`, `quote.homeownerId !== userId`, `quote.providerId !== userId`, `project.providerId !== userId && project.homeownerId !== userId` | Ensures users can only mutate or view specific documents they own or participate in. | `server/test-backend.js` (Section 9) |
| **HTTP 401 vs HTTP 403** | `server/middleware/`, `server/routes/` | `auth.js` (401), `roles.js` (401 vs 403), `authRoutes.js` (L145: 401, L154: 403), `requestRoutes.js`, `quoteRoutes.js`, `projectRoutes.js` | `res.status(401)` (Unauthenticated) vs `res.status(403)` (Unauthorized / Forbidden) | Distinguishes missing/invalid credentials (`401`) from insufficient permissions/ownership (`403`). | `server/test-backend.js` |
| **Demo / Fallback Authentication** | `src/services/`, `server/routes/` | `authService.js` (Lines 7–32, 95–130), `authRoutes.js` (Lines 12–58) | `DEMO_USERS`, `isDemoFallback: true, token: null`, `ensureDemoUsersSeeded()` | Allows offline UI review for 3 hardcoded demo accounts in non-production environments while setting `token: null` so no fake backend calls can be made. | `src/context/CraftiqueContext.jsx` (Lines 179, 232, 265) |

---

## 3.5 MongoDB & Mongoose Concept-to-Code Map

| Technology / Concept | Folder | File | Function / Class / Method | Purpose | Related Files |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MongoDB Connection** | `server/config/` | `db.js` (Lines 50–71) | `await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000, socketTimeoutMS: 45000, maxPoolSize: 10 })` | Establishes pooled connection to MongoDB Atlas after passing `isPlaceholderUri()` check. | `server/index.js` (Line 75) |
| **Database, Collection, Document, Field** | `server/models/` | `User.js`, `Request.js`, `Quote.js`, `Project.js` | Database: `craftique`; Collections: `users`, `requests`, `quotes`, `projects` | Hierarchical NoSQL storage structure where Mongoose models map to pluralized MongoDB collections. | `.env.example` (Line 14) |
| **BSON & `ObjectId`** | `server/models/`, `server/middleware/` | `Request.js` (L50), `Quote.js` (L6), `Project.js` (L11, 15), `errorHandler.js` (L34) | `mongoose.Schema.Types.ObjectId`, 24-character hex identifier `_id` | Binary JSON serialization format and 12-byte unique primary/foreign key identifier (`_id`). | `server/test-backend.js` (Lines 238–247) |
| **Mongoose Schema & Model** | `server/models/` | `User.js` (L4, 60), `Request.js` (L3, 15, 83), `Quote.js` (L3, 71), `Project.js` (L3, 56) | `new mongoose.Schema(...)`, `mongoose.models.X \|\| mongoose.model("X", schema)` | Defines document structure, casting, validation, virtuals, methods, and compiles reusable Model classes. | All route files |
| **CRUD: `create()` & `insertMany()`** | `server/routes/` | `authRoutes.js` (L45, 95), `requestRoutes.js` (L90, 189), `quoteRoutes.js` (L44, 70, 154) | `User.create(...)`, `RequestModel.create(...)`, `RequestModel.insertMany(...)`, `Quote.create(...)`, `ProjectModel.create(...)` | Inserts new validated documents into MongoDB collections. | `server/models/*.js` |
| **CRUD: `find()`, `findOne()`, `findById()`, `countDocuments()`** | `server/routes/` | `authRoutes.js` (L42, 89, 142, 189), `requestRoutes.js` (L88, 113, 230, 262, 279, 315), `quoteRoutes.js` (L42, 68, 130, 194, 216), `projectRoutes.js` (L93, 111, 148) | `Model.find(query).sort({ createdAt: -1 })`, `Model.findOne(...)`, `Model.findById(id)`, `Model.countDocuments(...)` | Queries multiple or single documents by filter or `_id`, sorted newest-first (`createdAt: -1`). | `server/models/*.js` |
| **CRUD: Document Update via `findById()` + `doc.save()`** | `server/routes/` | `requestRoutes.js` (L230–244), `quoteRoutes.js` (L39–40, 87–88, 246–247), `projectRoutes.js` (L148–176) | `doc.status = ...; await doc.save()` | Loads document into memory to run ownership/state-machine checks first, then persists changes and triggers Mongoose validation via `.save()`. | `server/models/*.js` |
| **CRUD: `findByIdAndUpdate()`** | N/A | **THEORY ONLY / NOT USED IN THIS PROJECT** | `Model.findByIdAndUpdate(id, update, options)` (Not used) | Atomic direct update in MongoDB; CRAFTIQUE intentionally uses `findById()` + `doc.save()` instead so ownership (`403`) and state transition (`400`) checks run on the loaded document before mutation. | `requestRoutes.js`, `quoteRoutes.js`, `projectRoutes.js` |
| **CRUD: `findByIdAndDelete()`** | `server/routes/` | `requestRoutes.js` (Line 290), `quoteRoutes.js` (Line 93) | `await RequestModel.findByIdAndDelete(req.params.id)`, `await ProjectModel.findByIdAndDelete(project._id)` | Deletes a request after ownership & shared-file verification, or rolls back an orphaned project during quote acceptance compensation. | `server/test-backend.js` (Line 679) |
| **Schema Validation** | `server/models/`, `server/middleware/` | `User.js`, `Request.js`, `Quote.js`, `Project.js`, `errorHandler.js` (Lines 41–48) | `required`, `minlength`, `min`, `enum`, `match`, `trim`, `lowercase` | Enforces data integrity at the ODM layer before any write reaches MongoDB; errors caught as `ValidationError` (`400`). | `server/routes/*.js` |
| **References (`ref`)** | `server/models/` | `Request.js` (L50–51: `ref: "User"`), `Quote.js` (L6–7: `ref: "Request"`), `Project.js` (L11–12: `ref: "Request"`, L15–16: `ref: "Quote"`) | `type: mongoose.Schema.Types.ObjectId, ref: "..."` | Establishes normalized foreign-key relationships across `User`, `Request`, `Quote`, and `Project` schemas. | `server/models/*.js` |
| **`populate()`** | N/A | **THEORY ONLY / NOT USED IN THIS PROJECT** | `Query.prototype.populate()` (Not used in routes) | Replaces referenced `ObjectId` fields with full documents from the referenced collection. While `ref` is declared in `Request`, `Quote`, and `Project`, CRAFTIQUE denormalizes display names (`creatorName`, `homeownerName`, `providerName`) so list queries do not require `.populate()` joins. | `Request.js`, `Quote.js`, `Project.js` |
| **Embedding vs Referencing** | `server/models/` | `Request.js` (L3–13, L57: Embedded `attachments`), `Request.js`/`Quote.js`/`Project.js` (Referenced `ObjectId`s) | `attachments: [attachmentSchema]` (Embedded) vs `requestId` / `quoteId` / `createdBy` (Referenced) | Embeds tightly coupled 1-to-few file metadata inside `Request`, while referencing independent lifecycle entities (`User`, `Request`, `Quote`, `Project`). | `server/models/Request.js` |
| **Indexes (Unique & Sparse)** | `server/models/`, `server/middleware/` | `User.js` (L15: `unique: true` on `email`), `Project.js` (L17–18: `unique: true, sparse: true` on `quoteId`), `errorHandler.js` (L50–57: code `11000`) | `unique: true`, `sparse: true` | Enforces unique emails and guarantees at the database index level that a quote can initialize at most one project, while allowing null `quoteId`s via `sparse: true`. | `server/test-backend.js` (Lines 746–754) |
| **Transactions & ACID Properties** | `server/routes/` | `quoteRoutes.js` (Lines 15–61, 255–288) | `supportsTransactions()`, `mongoose.startSession()`, `session.startTransaction()`, `session.commitTransaction()`, `session.abortTransaction()`, `session.endSession()` | Executes multi-document ACID transactions on Replica Set / Sharded topologies, with automatic fallback to compensating rollback on standalone nodes. | `server/test-backend.js` (Lines 644–765) |

---

# 4. In-Depth Syllabus Concept Explanations (Mapped to CRAFTIQUE Source Code)

## 4.1 Topic 1: Express.js Architecture & Request Pipeline
### Why Express.js is Used in CRAFTIQUE
Node.js's native `http.createServer()` requires manual URL parsing, manual stream chunk concatenation for request bodies, manual CORS header management, and deeply nested `if/else` blocks for routing. **Express.js (`v4.21.2`)** provides a minimalist, declarative layer over Node's `http` module with:
1. **Sequential Middleware Pipeline (`app.use`)**: Modular functions that inspect, transform, or short-circuit `req` and `res` before reaching business logic.
2. **Modular Sub-Routers (`express.Router()`)**: Clean separation of concerns across 5 domain routers (`authRoutes`, `requestRoutes`, `providerRoutes`, `quoteRoutes`, `projectRoutes`).
3. **Centralized Error Interception**: A single 4-parameter middleware (`errorHandler(err, req, res, next)`) that catches all downstream failures.

### Exact Middleware Registration Order in `server/index.js`
In Express.js, **middleware execution order is strictly determined by registration order in source code**. In `server/index.js`:
1. **Step 1 — Environment Validation (`Line 17`)**: `validateEnv()` runs synchronously before the app handles any traffic.
2. **Step 2 — App Creation (`Line 19`)**: `const app = express();`
3. **Step 3 — CORS Policy (`Lines 22–35`)**: `app.use(cors({ origin: (origin, callback) => { ... }, credentials: true, methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], allowedHeaders: ["Content-Type", "Authorization", "Accept"] }))`. Allows requests with no origin (curl, Postman, automated tests) or matching `config.clientOrigin`, `http://localhost:3000`, or `http://127.0.0.1:3000`.
4. **Step 4 — Payload Body Parsers (`Lines 38–39`)**:
   * `app.use(express.json({ limit: "10mb" }))` parses `application/json` payloads into `req.body`.
   * `app.use(express.urlencoded({ extended: true, limit: "10mb" }))` parses URL-encoded form bodies into `req.body`.
5. **Step 5 — Security Response Headers (`Lines 42–47`)**: Custom middleware setting `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `X-XSS-Protection: 1; mode=block`, then calling `next()`.
6. **Step 6 — Health Endpoint (`Lines 50–58`)**: `app.get("/api/health", ...)` returns live status and `isDatabaseConnected()`.
7. **Step 7 — Modular API Routers (`Lines 61–65`)**:
   * `app.use("/api/auth", authRoutes)`
   * `app.use("/api/requests", requestRoutes)`
   * `app.use("/api/providers", providerRoutes)`
   * `app.use("/api/quotes", quoteRoutes)`
   * `app.use("/api/projects", projectRoutes)`
8. **Step 8 — Catch-All 404 Handler (`Line 68`)**: `app.use(notFoundHandler)` — only reached if no route in Steps 6–7 matched the request URL/method.
9. **Step 9 — Global Error Handler (`Line 69`)**: `app.use(errorHandler)` — must be registered **last** so it intercepts errors passed via `next(err)` from any preceding middleware or route handler.

---

## 4.2 Topic 2: Node.js Runtime, Event Loop, libuv & ES Modules
### How Node.js Executes CRAFTIQUE Internally
* **V8 Engine**: Google's C++ JavaScript engine compiles CRAFTIQUE's JavaScript functions (`validateStageTransition`, `isPlaceholderUri`, route handlers) directly into native machine code via Just-In-Time (JIT) compilation and manages memory allocation (the JS heap, including `Buffer.alloc(12)` in `requestRoutes.js`).
* **Event Loop & Single-Threaded Orchestration**: All JavaScript callbacks, route handlers, and middleware functions run on a single main thread. Why doesn't the server freeze when one user hashes a password or queries MongoDB?
* **`libuv` & Asynchronous Non-Blocking I/O**: Whenever CRAFTIQUE invokes an `async` operation—such as `await bcrypt.hash(password, 10)` (`authRoutes.js:94`), `await mongoose.connect(...)` (`db.js:58`), or `await RequestModel.find(query)` (`requestRoutes.js:113`)—Node.js delegates that work to **libuv** (the C library managing OS kernel async sockets and a worker thread pool). While libuv performs the network socket wait or CPU-intensive bcrypt blowfish rounds on background threads, the main Event Loop thread immediately processes other incoming HTTP requests. Once the operation completes, libuv queues the Promise resolution microtask back onto the Event Loop.
* **Intentional Synchronous File Operations (`fs.*Sync`)**: In two specific places, CRAFTIQUE uses synchronous `fs` methods:
  1. `server/middleware/upload.js` (`Lines 9–11`): `fs.existsSync(uploadDirectory)` and `fs.mkdirSync(uploadDirectory, { recursive: true })` run **once at module load time** before the server accepts requests, ensuring the `./server/uploads` folder is guaranteed to exist.
  2. `server/routes/requestRoutes.js` (`Lines 17–19`): `fs.openSync`, `fs.readSync(fd, buffer, 0, 12, 0)`, and `fs.closeSync(fd)` read only **12 bytes** from the already-written local file to verify its magic-byte header, and `fs.unlinkSync` (`Lines 132, 207, 284`) immediately deletes rejected or orphaned files so malicious payloads never linger on disk.
* **ES Modules (`"type": "module"`)**: Because `package.json` (`Line 5`) declares `"type": "module"`, Node.js uses standard ESM `import`/`export` syntax. Since CommonJS globals `__filename` and `__dirname` do not exist natively in ESM, `server/index.js` (`Lines 14–15`) reconstructs them using Node's `url` and `path` modules:
  ```javascript
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  ```

---

## 4.3 Topic 3: Multer Multipart Uploads & Four-Layer File Security
### Why Multer is Necessary
Standard `express.json()` and `express.urlencoded()` cannot parse binary file streams sent with `Content-Type: multipart/form-data`. **Multer (`v2.5.0`)** parses incoming multipart streams, separates text fields into `req.body`, and streams binary file payloads to storage while populating `req.file`.

### CRAFTIQUE's 4-Layer Defense-in-Depth for File Uploads & Downloads
1. **Layer 1 — Multer Pre-Write Filter & Size Limit (`server/middleware/upload.js`)**:
   * **Size Limit (`Lines 63–65`)**: `limits: { fileSize: config.maxFileSizeBytes }` (`5,242,880` bytes = 5 MB). Exceeding this aborts the stream and throws `MulterError` (`code: "LIMIT_FILE_SIZE"`), which `errorHandler.js` (`Lines 12–18`) translates into **HTTP `413 Payload Too Large`**.
   * **MIME & Extension Whitelist (`Lines 14–27, 49–59`)**: `fileFilter` checks both `path.extname(file.originalname).toLowerCase()` against `ALLOWED_EXTENSIONS` (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`) and `file.mimetype` against `ALLOWED_MIME_TYPES` (`application/pdf`, `image/png`, `image/jpeg`, `image/webp`).
2. **Layer 2 — Cryptographic Random Filename Generation (`server/middleware/upload.js`, `Lines 34–45`)**:
   * Never trusts the client's `file.originalname` when saving to disk (which could contain `../../` or overwrite existing files).
   * Generates 16 cryptographically strong random bytes (`crypto.randomBytes(16).toString("hex")`) and formats the filename as `doc_${Date.now()}_${randomHex}${sanitizedExt}`.
3. **Layer 3 — Post-Write Binary Magic-Byte Signature Verification (`server/routes/requestRoutes.js`, `Lines 13–52, 158–167`)**:
   * An attacker can rename `malware.exe` to `blueprint.pdf` and spoof the HTTP header `Content-Type: application/pdf` to bypass Multer's `fileFilter`.
   * Inside `POST /api/requests`, `validateFileSignature(req.file.path, req.file.originalname)` opens the file descriptor and reads the first **12 raw bytes** into a `Buffer`:
     * `.pdf`: Bytes `0..4` in ASCII must equal `"%PDF-"`.
     * `.png`: Bytes `0..7` must equal `[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]` (`\x89PNG\r\n\x1a\n`).
     * `.jpg` / `.jpeg`: Bytes `0..2` must equal `[0xff, 0xd8, 0xff]`.
     * `.webp`: Bytes `0..3` in ASCII must equal `"RIFF"` AND bytes `8..11` in ASCII must equal `"WEBP"`.
   * If the binary signature fails—or if any subsequent body field validation or database check fails—`cleanupUploadedFile()` (`Lines 130–134`) immediately deletes the file from disk via `fs.unlinkSync(req.file.path)`.
4. **Layer 4 — Authenticated, Ownership-Checked & Traversal-Protected Download (`GET /api/requests/:id/attachment/:filename`, `Lines 302–356`)**:
   * Files in `./server/uploads` are **not** exposed via `express.static()`.
   * Every download requires:
     1. Valid JWT (`requireAuth`).
     2. Raw filename rejection if it contains `".."`, `"/"`, or `"\\"` (`Lines 305–308`, returns `400`).
     3. Request existence check via `RequestModel.findById(req.params.id)` (`Lines 315–318`, returns `404`).
     4. Role/Ownership authorization: caller must be the request creator (`request.createdBy.toString() === req.user.id`) OR hold `"builder"` / `"professional"` role (`Lines 321–329`, returns `403`).
     5. Subdocument membership verification: `safeFilename = path.basename(rawFilename)` must exist in `request.attachments` (`Lines 332–339`, returns `404`).
     6. Canonical path containment check: `filePath.startsWith(uploadDirectory)` and `fs.existsSync(filePath)` (`Lines 342–350`), followed by `res.sendFile(filePath)` (`Line 352`).

---

## 4.4 Topic 4: Authentication (bcryptjs + JWT) & Three-Tier Authorization
### Password Hashing with `bcryptjs`
* **Why Hashing Instead of Encryption?**: Encryption is two-way (reversible with a key); if the key is compromised, all user passwords are exposed. Cryptographic hashing (`bcryptjs`) is **one-way**.
* **Salt & Cost Factor (`10`)**: In `server/routes/authRoutes.js` (`Lines 44, 94`), `await bcrypt.hash(password, 10)` generates a random per-user salt and runs $2^{10} = 1,024$ rounds of the Eksblowfish algorithm. Even if two users choose the same password (`"Password@123"`), their stored `passwordHash` strings in MongoDB are completely different, defeating rainbow-table attacks.
* **Verification (`comparePassword`)**: In `server/models/User.js` (`Lines 48–50`), `bcrypt.compare(candidatePassword, this.passwordHash)` extracts the salt and cost factor embedded in `this.passwordHash`, hashes `candidatePassword` with that exact salt, and compares the result.
* **Output Sanitization**: In `server/models/User.js` (`Lines 53–58`), `userSchema.methods.toJSON` deletes `obj.passwordHash` and `obj.__v` whenever a `User` document is serialized.

### Stateless JWT Authentication
* **Token Structure & Signing**: In `authRoutes.js` (`Lines 103–107, 160–164`), `jwt.sign({ id: user._id, email: user.email, role: user.role, name: user.name }, config.jwtSecret, { expiresIn: config.jwtExpiresIn })` creates a 3-part token (`Header.Payload.Signature`) signed with HMAC-SHA256 (`HS256`) and valid for `"7d"`.
* **Verification**: In `server/middleware/auth.js` (`Lines 4–32`), `requireAuth` checks `req.headers.authorization.startsWith("Bearer ")`, extracts the token, calls `jwt.verify(token, config.jwtSecret)`, and sets `req.user = decoded`.

### Three Tiers of Authorization in CRAFTIQUE
1. **Tier 1 — Endpoint Authentication (`requireAuth` -> `401 Unauthorized`)**: Blocks unauthenticated callers lacking a valid Bearer JWT.
2. **Tier 2 — Role-Based Access Control (`requireRole("builder", "professional")` -> `403 Forbidden`)**: Blocks authenticated users whose `req.user.role` is not permitted for the endpoint (e.g., a homeowner trying to `POST /api/quotes`). Also enforced in `GET /api/quotes` (`Lines 119–128`) and `GET /api/projects` (`Lines 82–91`).
3. **Tier 3 — Resource-Level Ownership & Participant Checks (`403 Forbidden`)**:
   * **Requests (`requestRoutes.js:236, 268`)**: Only `request.createdBy.toString() === req.user.id` can update status or delete a request.
   * **Quotes (`quoteRoutes.js:227–243`)**: Only the recipient homeowner (`quote.homeownerId === userId`) can transition a quote to `"accepted"` or `"rejected"`. Only the issuing provider (`quote.providerId === userId`) can transition a quote to `"withdrawn"`.
   * **Projects (`projectRoutes.js:117, 155`)**: Only active project participants (`project.homeownerId === userId || project.providerId === userId`) can view a project (`GET /api/projects/:id`) or advance its stage (`PUT /api/projects/:id/stage`).

---

## 4.5 Topic 5: MongoDB, Mongoose ODM, Indexing & Dual-Mode Transactions
### Schema Design: Embedding vs. Referencing
CRAFTIQUE combines both NoSQL modeling patterns intentionally:
* **Embedding (`attachmentSchema` inside `Request.js`, `Lines 3–13, 57`)**: File attachment metadata (`filename`, `originalName`, `mimeType`, `size`, `path`, `uploadedAt`) is always loaded and displayed together with its parent service request and has a bounded 1-to-few cardinality. Therefore, it is embedded directly inside `Request.attachments` with `{ _id: false }`.
* **Referencing (`User` -> `Request` -> `Quote` -> `Project`)**: Users, Requests, Quotes, and Projects are independent domain entities queried separately by different roles and updated at different lifecycle stages. They link via `mongoose.Schema.Types.ObjectId` (`Request.createdBy`, `Quote.requestId`, `Project.requestId`, `Project.quoteId`).

### Unique & Sparse Indexes (`Project.js`, `Lines 14–19`)
In `server/models/Project.js`:
```javascript
quoteId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Quote",
  unique: true,
  sparse: true
}
```
* **`unique: true`**: Creates a unique B-tree index in MongoDB on `quoteId` so two projects can never be created for the same accepted quote (even under concurrent race conditions). Any duplicate insert throws MongoDB error code `11000` (`409 Conflict` in `errorHandler.js`).
* **`sparse: true`**: A standard unique index treats `null` / missing fields as a value, allowing at most one document without `quoteId`. A **sparse index** only indexes documents where `quoteId` is present, allowing standalone projects (without a `quoteId`) to coexist without index collisions.

### Dual-Mode Consistency: Multi-Document ACID Transactions vs. Compensating Rollback (`quoteRoutes.js`)
When a homeowner accepts a quote (`PUT /api/quotes/:id` with `{ status: "accepted" }`), **two collections** must be mutated together:
1. `Quote.status` must become `"accepted"`.
2. A new `Project` document must be initialized at `stage: "Inception"`, `status: "active"`.

Because MongoDB only supports multi-document ACID transactions on **Replica Sets** (`"ReplicaSetWithPrimary"`) or **Sharded Clusters** (`"Sharded"`), and throws an error if `startTransaction()` is called on a standalone node, `quoteRoutes.js` implements a **dual-mode consistency engine**:
* **Mode A — Replica Set / Sharded ACID Transaction (`supportsTransactions() === true`, `Lines 38–61, 255–283`)**:
  Starts a Mongoose `ClientSession` (`await mongoose.startSession()`), opens a transaction (`session.startTransaction()`), saves the quote with `{ session }`, creates the project with `{ session }`, and commits atomically (`await session.commitTransaction()`). If any error occurs, `await session.abortTransaction()` rolls back both collections automatically.
* **Mode B — Standalone Compensating Rollback Pattern (`supportsTransactions() === false`, `Lines 63–101`)**:
  1. Checks `ProjectModel.findOne({ quoteId: quote._id })` for idempotency; if no project exists, calls `ProjectModel.create(...)` **first** (`Lines 68–80`).
  2. If project creation fails (`Lines 81–84`), throws an error immediately **before** modifying `quote.status`, ensuring the quote is never falsely marked `"accepted"` without a project.
  3. Next, sets `quote.status = "accepted"` and calls `await quote.save()` (`Lines 86–88`).
  4. If `quote.save()` fails (`Lines 89–99`), executes a **compensating action**: calls `await ProjectModel.findByIdAndDelete(project._id)` to delete the newly created project so no orphaned project remains in the database!

# 5. Function-by-Function Deep Code Audit (With Verbatim Source & Line Numbers)

Every important backend function and route handler in CRAFTIQUE is documented below with all 12 required audit dimensions and exact verbatim code snippets.

---

## 5.1 Configuration & Database Connection Functions (`server/config/`)

### Function 1: `validateEnv()`
* **1. Exact File Path**: `server/config/env.js` (`Lines 15–27`)
* **2. Exact Function Name**: `validateEnv`
* **3. Function Purpose**: Validates at server startup that critical security environment variables (`JWT_SECRET`) are present and warns if the default development secret is inadvertently used when `NODE_ENV === "production"`.
* **4. Input Parameters**: None (reads module-scoped `config` object initialized at `Lines 4–13`).
* **5. Return Value / Response**: `undefined` (side-effect: logs warnings to `console.warn`).
* **6. Internal Execution Flow (Line by Line)**:
  * `Line 16`: Initializes an empty array `const missing = []`.
  * `Line 17`: Checks `if (!config.jwtSecret)`; if falsy, pushes `"JWT_SECRET"` into `missing`.
  * `Lines 19–21`: If `missing.length > 0`, logs `[CONFIG WARNING] Missing recommended environment variables: ...`.
  * `Lines 24–26`: Checks if `config.nodeEnv === "production"` AND `config.jwtSecret === "craftique_default_dev_secret_2026"`. If both are true, emits `[SECURITY WARN]` alerting operators that the fallback secret is active in production.
* **7. Conditions & Validations**: `if (!config.jwtSecret)`, `if (missing.length > 0)`, `if (config.nodeEnv === "production" && config.jwtSecret === "craftique_default_dev_secret_2026")`.
* **8. Database Operations**: None.
* **9. Middleware / Functions Called**: `console.warn`, `Array.prototype.push`, `Array.prototype.join`.
* **10. Error Handling**: Non-fatal startup warning (does not throw).
* **11. Syllabus Concept Demonstrated**: Node.js environment variable validation (`process.env`, `dotenv`) and production configuration security.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why does `env.js` use `parseInt(process.env.PORT || "5000", 10)` on Line 5 instead of assigning `process.env.PORT` directly?*
  * **A**: All values in `process.env` are strings in Node.js. `parseInt(..., 10)` explicitly converts the string `"5000"` or `"5242880"` into a base-10 JavaScript `Number` so numeric comparisons (such as Multer's `fileSize` byte limit) behave deterministically.

```javascript
// server/config/env.js (Lines 4–27)
export const config = {
  port: parseInt(process.env.PORT || "5000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "craftique_default_dev_secret_2026",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  maxFileSizeBytes: parseInt(process.env.MAX_FILE_SIZE_BYTES || "5242880", 10), // 5 MB
  uploadDir: process.env.UPLOAD_DIR || "./server/uploads",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:3000"
};

export function validateEnv() {
  const missing = [];
  if (!config.jwtSecret) missing.push("JWT_SECRET");

  if (missing.length > 0) {
    console.warn(`[CONFIG WARNING] Missing recommended environment variables: ${missing.join(", ")}`);
  }

  // Security warning for production deployments using default development secret
  if (config.nodeEnv === "production" && config.jwtSecret === "craftique_default_dev_secret_2026") {
    console.warn("[SECURITY WARN] Default development JWT_SECRET is active in production mode. Set a secure random secret in environment.");
  }
}
```

---

### Function 2: `isPlaceholderUri(uri)`
* **1. Exact File Path**: `server/config/db.js` (`Lines 27–42`)
* **2. Exact Function Name**: `isPlaceholderUri`
* **3. Function Purpose**: Detects whether a configured MongoDB connection string is empty, malformed, or contains template placeholder tokens (such as `<username>`, `cluster0.mongodb.net`, or `craftique-cluster.mongodb.net`), preventing unnecessary DNS SRV lookup delays when real credentials are not configured.
* **4. Input Parameters**: `uri` (`string`) — The MongoDB connection URI from `config.mongoUri`.
* **5. Return Value / Response**: `boolean` — `true` if the URI is unconfigured/placeholder; `false` if it appears to be a genuine MongoDB URI.
* **6. Internal Execution Flow (Line by Line)**:
  * `Line 28`: Guard clause returning `true` immediately if `!uri`, `typeof uri !== "string"`, or `!uri.trim()`.
  * `Line 29`: Trims whitespace via `const trimmed = uri.trim()`.
  * `Lines 30–41`: Evaluates a boolean disjunction checking for angle brackets (`<`, `>`), dummy credentials (`username:password`, `<username>`, `<password>`, `replace_with_`), known template hostnames (`cluster0.mongodb.net`, `craftique-cluster.mongodb.net`, `your-cluster`), or missing protocol scheme (`!trimmed.startsWith("mongodb://") && !trimmed.startsWith("mongodb+srv://")`).
* **7. Conditions & Validations**: 10 substring/prefix checks on `trimmed`.
* **8. Database Operations**: None (runs before `mongoose.connect()`).
* **9. Middleware / Functions Called**: `String.prototype.trim`, `String.prototype.includes`, `String.prototype.startsWith`.
* **10. Error Handling**: Type-safe guard on Line 28 prevents `TypeError` if `null` or `undefined` is passed.
* **11. Syllabus Concept Demonstrated**: Fail-closed database initialization and input sanitization.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why does our server log `[DATABASE NOTICE] MONGODB_URI is not configured or contains placeholder credentials` when we run `npm run server`?*
  * **A**: Because `.env` currently has `craftique-cluster.mongodb.net` in `MONGODB_URI`, which matches Line 37 of `isPlaceholderUri()`. This tells `connectDB()` to skip connecting and enter fail-closed mode immediately rather than waiting 5 seconds for a DNS timeout.

```javascript
// server/config/db.js (Lines 27–42)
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
```

---

### Function 3: `connectDB()`
* **1. Exact File Path**: `server/config/db.js` (`Lines 50–71`)
* **2. Exact Function Name**: `connectDB`
* **3. Function Purpose**: Asynchronously establishes a pooled connection to MongoDB using Mongoose with explicit timeout and pool size limits, or fails closed if `config.mongoUri` is a placeholder.
* **4. Input Parameters**: None (reads `config.mongoUri`).
* **5. Return Value / Response**: `Promise<boolean>` — Resolves to `true` when connected, or `false` if skipped/failed.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 51–55`: Calls `isPlaceholderUri(config.mongoUri)`. If `true`, sets `isConnected = false`, logs `[DATABASE NOTICE]`, and returns `false`.
  * `Lines 57–62`: Enters `try` block and awaits `mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000, socketTimeoutMS: 45000, maxPoolSize: 10 })`.
  * `Lines 63–65`: On connection success, sets `isConnected = true`, logs `[DATABASE INFO] MongoDB Connected: ${conn.connection.host}`, and returns `true`.
  * `Lines 66–70`: In `catch (error)`, sets `isConnected = false`, logs `[DATABASE ERROR] MongoDB Connection Failed: ${error.message}`, and returns `false` without crashing the Express process.
* **7. Conditions & Validations**: `if (isPlaceholderUri(config.mongoUri))`.
* **8. Database Operations**: Opens Mongoose connection pool (`maxPoolSize: 10`).
* **9. Middleware / Functions Called**: `isPlaceholderUri()`, `mongoose.connect()`.
* **10. Error Handling**: `try/catch` block catches network, DNS, or authentication errors from MongoDB Atlas and returns `false` cleanly.
* **11. Syllabus Concept Demonstrated**: MongoDB connection management, connection pooling, `async/await`, and `try/catch`.
* **12. Likely Viva Question & Answer**:
  * **Q**: *What do `serverSelectionTimeoutMS: 5000` and `maxPoolSize: 10` do in `connectDB()`?*
  * **A**: `serverSelectionTimeoutMS: 5000` instructs the MongoDB driver to fail within 5 seconds (instead of the 30-second default) if it cannot reach a primary replica set node. `maxPoolSize: 10` allows up to 10 concurrent TCP sockets in the connection pool so parallel requests don't block each other.

```javascript
// server/config/db.js (Lines 50–71)
export async function connectDB() {
  if (isPlaceholderUri(config.mongoUri)) {
    isConnected = false;
    console.warn("[DATABASE NOTICE] MONGODB_URI is not configured or contains placeholder credentials. Persistence disabled (fail-closed mode).");
    return false;
  }

  try {
    const conn = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10
    });
    isConnected = true;
    console.log(`[DATABASE INFO] MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    isConnected = false;
    console.error(`[DATABASE ERROR] MongoDB Connection Failed: ${error.message}`);
    return false;
  }
}
```

---

### Function 4 & 5: `isDatabaseConnected()` & `closeDB()`
* **1. Exact File Path**: `server/config/db.js` (`Lines 79–92`)
* **2. Exact Function Names**: `isDatabaseConnected` (`Lines 79–81`) and `closeDB` (`Lines 86–92`)
* **3. Function Purpose**:
  * `isDatabaseConnected()`: Queries Mongoose's live internal connection state (`readyState`) so routes can verify database availability before executing queries.
  * `closeDB()`: Gracefully drains and closes the Mongoose connection pool during server shutdown (`SIGINT` / `SIGTERM`).
* **4. Input Parameters**: None.
* **5. Return Value / Response**: `isDatabaseConnected()` returns `boolean` (`true` iff `readyState === 1`); `closeDB()` returns `Promise<void>`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Line 80`: Evaluates `return mongoose.connection.readyState === 1;` (`0` = disconnected, `1` = connected, `2` = connecting, `3` = disconnecting).
  * `Lines 87–91`: In `closeDB()`, checks `if (mongoose.connection.readyState !== 0)`. If active, awaits `mongoose.connection.close()`, sets `isConnected = false`, and logs `[DATABASE INFO] MongoDB connection closed.`.
* **7. Conditions & Validations**: `mongoose.connection.readyState === 1` and `mongoose.connection.readyState !== 0`.
* **8. Database Operations**: Connection state inspection and pool termination.
* **9. Middleware / Functions Called**: `mongoose.connection.close()`.
* **10. Error Handling**: Guarded by `readyState !== 0` so closing an already-disconnected client does not error.
* **11. Syllabus Concept Demonstrated**: Mongoose `Connection.prototype.readyState` and graceful resource cleanup.
* **12. Likely Viva Question & Answer**:
  * **Q**: *What are the four possible numeric values of `mongoose.connection.readyState`?*
  * **A**: `0` = Disconnected, `1` = Connected, `2` = Connecting, `3` = Disconnecting. `isDatabaseConnected()` returns `true` strictly when `readyState === 1`.

```javascript
// server/config/db.js (Lines 79–92)
export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export async function closeDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    isConnected = false;
    console.log("[DATABASE INFO] MongoDB connection closed.");
  }
}
```

---

## 5.2 Server Bootstrap, Health Check & Shutdown Functions (`server/index.js`)

### Function 6: `GET /api/health` & `app.listen()` Startup Callback
* **1. Exact File Path**: `server/index.js` (`Lines 50–58` and `Lines 72–80`)
* **2. Exact Function Names**: Anonymous route handler for `app.get("/api/health", ...)` and async startup callback for `app.listen(config.port, ...)`
* **3. Function Purpose**:
  * `GET /api/health`: Provides a real-time diagnostic endpoint reporting server status, database connection state (`"connected"` vs `"disconnected"`), ISO timestamp, and process uptime in seconds.
  * `app.listen` callback: Binds the Express server to `config.port` (`5000`), initiates `connectDB()`, and—only if `connected === true`—seeds initial demo users and sample requests.
* **4. Input Parameters**: `(req, res)` for `/api/health`; `()` for `app.listen` callback.
* **5. Return Value / Response**: HTTP `200 OK` JSON `{ status: "ok", service: "CRAFTIQUE Backend API", database: "connected"|"disconnected", timestamp, uptimeSeconds }`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 50–58`: Calls `isDatabaseConnected()`, `new Date().toISOString()`, and `Math.floor(process.uptime())`, sending them via `res.json(...)`.
  * `Lines 72–80`: Binds TCP port `config.port`, logs startup banner, awaits `connectDB()`, and if `connected` is truthy, sequentially awaits `ensureDemoUsersSeeded()` and `ensureRequestsSeeded()`.
* **7. Conditions & Validations**: `isDatabaseConnected() ? "connected" : "disconnected"` (`Line 54`); `if (connected)` (`Line 76`).
* **8. Database Operations**: Indirectly triggers `connectDB()`, `ensureDemoUsersSeeded()`, and `ensureRequestsSeeded()`.
* **9. Middleware / Functions Called**: `isDatabaseConnected()`, `process.uptime()`, `connectDB()`, `ensureDemoUsersSeeded()`, `ensureRequestsSeeded()`.
* **10. Error Handling**: Handled inside `connectDB()` and seeding functions so startup never crashes if MongoDB is offline.
* **11. Syllabus Concept Demonstrated**: Express `app.get()`, `app.listen()`, Node.js `process.uptime()`, asynchronous startup orchestration.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why does `/api/health` return HTTP 200 even when `database` is `"disconnected"`?*
  * **A**: Because `/api/health` reports the liveness of the **Express HTTP process** itself while explicitly exposing `database: "disconnected"` in the JSON payload so monitoring tools and test runners (`test-backend.js` Line 101) can distinguish an unreachable HTTP server from a disconnected database.

```javascript
// server/index.js (Lines 50–58, 72–80)
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "CRAFTIQUE Backend API",
    database: isDatabaseConnected() ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime())
  });
});
// ...
const server = app.listen(config.port, async () => {
  console.log(`[CRAFTIQUE SERVER] Running on http://localhost:${config.port} in ${config.nodeEnv} mode`);
  
  const connected = await connectDB();
  if (connected) {
    await ensureDemoUsersSeeded();
    await ensureRequestsSeeded();
  }
});
```

---

### Function 7: `handleShutdown(signal)`
* **1. Exact File Path**: `server/index.js` (`Lines 83–93`)
* **2. Exact Function Name**: `handleShutdown`
* **3. Function Purpose**: Intercepts OS termination signals (`SIGINT` from `Ctrl+C`, `SIGTERM` from container orchestrators) to stop accepting new HTTP requests, close active MongoDB connections, and exit cleanly with code `0`.
* **4. Input Parameters**: `signal` (`string`) — `"SIGINT"` or `"SIGTERM"`.
* **5. Return Value / Response**: Calls `process.exit(0)`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Line 84`: Logs `[CRAFTIQUE SERVER] Received ${signal}. Initiating graceful shutdown...`.
  * `Line 85`: Calls `server.close(async () => { ... })` to stop accepting new TCP connections while allowing in-flight HTTP requests to complete.
  * `Line 86`: Awaits `closeDB()` to close the Mongoose connection pool.
  * `Lines 87–88`: Logs completion message and calls `process.exit(0)`.
  * `Lines 92–93`: Registers event listeners on the Node.js `process` global for `"SIGINT"` and `"SIGTERM"`.
* **7. Conditions & Validations**: Triggered by OS signal events.
* **8. Database Operations**: Calls `closeDB()`.
* **9. Middleware / Functions Called**: `server.close()`, `closeDB()`, `process.exit(0)`, `process.on()`.
* **10. Error Handling**: Ensures clean socket teardown before process exit.
* **11. Syllabus Concept Demonstrated**: Node.js `process` events, event-driven lifecycle management, and graceful server shutdown.
* **12. Likely Viva Question & Answer**:
  * **Q**: *What is the difference between `SIGINT` and `SIGTERM`, and why do we handle both?*
  * **A**: `SIGINT` (Signal Interrupt) is sent when a developer presses `Ctrl+C` in the terminal, whereas `SIGTERM` (Signal Terminate) is sent by process managers like Docker, Kubernetes, PM2, or cloud hosts when stopping a service. Handling both prevents corrupted database writes and dangling sockets.

```javascript
// server/index.js (Lines 83–93)
async function handleShutdown(signal) {
  console.log(`\n[CRAFTIQUE SERVER] Received ${signal}. Initiating graceful shutdown...`);
  server.close(async () => {
    await closeDB();
    console.log("[CRAFTIQUE SERVER] Process terminated gracefully.");
    process.exit(0);
  });
}

process.on("SIGINT", () => handleShutdown("SIGINT"));
process.on("SIGTERM", () => handleShutdown("SIGTERM"));
```

---

## 5.3 Middleware Functions (`server/middleware/`)

### Function 8: `requireAuth(req, res, next)`
* **1. Exact File Path**: `server/middleware/auth.js` (`Lines 4–32`)
* **2. Exact Function Name**: `requireAuth`
* **3. Function Purpose**: Express authentication middleware that verifies the caller's Bearer JWT and attaches the decoded user identity `{ id, email, role, name }` onto `req.user`.
* **4. Input Parameters**:
  * `req` (`Express.Request`) — Incoming HTTP request containing `req.headers.authorization`.
  * `res` (`Express.Response`) — Outgoing HTTP response object.
  * `next` (`Express.NextFunction`) — Callback to pass control to the next middleware/route handler.
* **5. Return Value / Response**: Calls `next()` on valid token, or returns HTTP `401 Unauthorized` JSON payload on missing/expired/invalid token.
* **6. Internal Execution Flow (Line by Line)**:
  * `Line 5`: Reads `const authHeader = req.headers.authorization;`.
  * `Lines 7–12`: If `!authHeader` or `!authHeader.startsWith("Bearer ")`, immediately returns `res.status(401).json({ success: false, error: "Authentication required. Please sign in to access this resource." })`.
  * `Line 14`: Extracts the raw JWT string via `const token = authHeader.split(" ")[1];`.
  * `Lines 16–19`: Inside `try`, calls `const decoded = jwt.verify(token, config.jwtSecret);`, assigns `req.user = decoded;`, and invokes `next()`.
  * `Lines 20–31`: Inside `catch (error)`, checks `if (error.name === "TokenExpiredError")`. If true, returns HTTP `401` `"Session expired. Please sign in again."`. Otherwise returns HTTP `401` `"Invalid authentication credentials."`.
* **7. Conditions & Validations**: `if (!authHeader || !authHeader.startsWith("Bearer "))`, `if (error.name === "TokenExpiredError")`.
* **8. Database Operations**: None — JWT verification is 100% stateless and cryptographic.
* **9. Middleware / Functions Called**: `jwt.verify()`, `next()`.
* **10. Error Handling**: Local `try/catch` block translates `TokenExpiredError` and `JsonWebTokenError` directly into user-friendly `401` JSON responses.
* **11. Syllabus Concept Demonstrated**: JWT verification, Bearer token authentication, Express middleware (`req, res, next`), HTTP `401`.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why doesn't `requireAuth` query MongoDB on every request to check if the user is logged in?*
  * **A**: Because JWT authentication is **stateless**. The token payload `{ id, email, role, name, iat, exp }` is cryptographically signed with `config.jwtSecret` using HMAC-SHA256. By verifying the signature in memory via `jwt.verify()`, the server confirms authenticity without a database round-trip on every API call.

```javascript
// server/middleware/auth.js (Lines 4–32)
export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: "Authentication required. Please sign in to access this resource."
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded; // { id, email, role, name }
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        error: "Session expired. Please sign in again."
      });
    }
    return res.status(401).json({
      success: false,
      error: "Invalid authentication credentials."
    });
  }
}
```

---

### Function 9: `requireRole(...allowedRoles)`
* **1. Exact File Path**: `server/middleware/roles.js` (`Lines 1–22`)
* **2. Exact Function Name**: `requireRole`
* **3. Function Purpose**: Higher-order middleware factory implementing Role-Based Access Control (RBAC). Restricts an endpoint to users whose `req.user.role` matches one of `...allowedRoles`.
* **4. Input Parameters**:
  * Outer function: `...allowedRoles` (`Array<string>`) — Rest parameter collecting permitted roles (e.g., `"builder"`, `"professional"`).
  * Inner returned middleware: `(req, res, next)`.
* **5. Return Value / Response**: Returns an Express middleware function `(req, res, next) => ...` which either calls `next()`, returns `401` if unauthenticated, or returns `403 Forbidden` if the role is not permitted.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 1–2`: Accepts `...allowedRoles` and returns a closure over `allowedRoles`.
  * `Lines 3–8`: Checks `if (!req.user)`; if missing, returns HTTP `401` `"Authentication required."`.
  * `Line 10`: Normalizes the authenticated user's role: `const userRole = (req.user.role || "").toLowerCase();`.
  * `Line 11`: Normalizes `allowedRoles` to lowercase and checks `.includes(userRole)`.
  * `Lines 13–18`: If `!authorized`, returns HTTP `403 Forbidden` with message `"Access denied. This action requires one of the following roles: ..."`.
  * `Line 20`: Calls `next()`.
* **7. Conditions & Validations**: `if (!req.user)` (`401`), `if (!authorized)` (`403`).
* **8. Database Operations**: None (inspects `req.user.role` populated by `requireAuth`).
* **9. Middleware / Functions Called**: `Array.prototype.map`, `Array.prototype.includes`, `next()`.
* **10. Error Handling**: Returns explicit `401` or `403` JSON responses.
* **11. Syllabus Concept Demonstrated**: Role-Based Access Control (RBAC), JavaScript Closures & Rest Parameters (`...allowedRoles`), HTTP `401` vs `403`.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why is `requireRole` written as a function that returns another function `(req, res, next) => { ... }`?*
  * **A**: Express `router.post("/", requireAuth, requireRole("builder", "professional"), handler)` expects a middleware function with signature `(req, res, next)`. By using a **higher-order function (closure)**, we can pass custom role arguments (`"builder", "professional"`) when defining the route, and the inner returned function retains access to `allowedRoles` via lexical scope when requests arrive.

```javascript
// server/middleware/roles.js (Lines 1–22)
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "Authentication required."
      });
    }

    const userRole = (req.user.role || "").toLowerCase();
    const authorized = allowedRoles.map((r) => r.toLowerCase()).includes(userRole);

    if (!authorized) {
      return res.status(403).json({
        success: false,
        error: `Access denied. This action requires one of the following roles: ${allowedRoles.join(", ")}.`
      });
    }

    next();
  };
}
```

---

### Function 10: `storage` (`destination`, `filename`), `fileFilter`, and `uploadAttachment`
* **1. Exact File Path**: `server/middleware/upload.js` (`Lines 30–67`)
* **2. Exact Function Names**: `destination(req, file, cb)`, `filename(req, file, cb)`, `fileFilter(req, file, cb)`, and `uploadAttachment`
* **3. Function Purpose**: Configures Multer's disk storage engine, generates collision-proof and traversal-safe filenames using 16 cryptographic random bytes, validates file extensions and MIME types against strict whitelists, and enforces a 5 MB file size limit.
* **4. Input Parameters**:
  * `req` (`Express.Request`)
  * `file` (`Express.Multer.File`) — Contains `file.originalname` and `file.mimetype`.
  * `cb` (`Function`) — Error-first Node callback `cb(error, result)`.
* **5. Return Value / Response**: Invokes `cb(null, uploadDirectory)` for destination, `cb(null, safeFilename)` for filename, and `cb(null, true)` (or `cb(new Error(...))`) in `fileFilter`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 8–11`: Resolves `uploadDirectory = path.resolve(config.uploadDir)` and creates it synchronously (`fs.mkdirSync(..., { recursive: true })`) if missing.
  * `Lines 14–27`: Defines `Set` constants `ALLOWED_MIME_TYPES` (`application/pdf`, `image/png`, `image/jpeg`, `image/webp`) and `ALLOWED_EXTENSIONS` (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`).
  * `Lines 31–33` (`destination`): Passes `uploadDirectory` to `cb(null, uploadDirectory)`.
  * `Lines 34–45` (`filename`): Generates 32-character hex string via `crypto.randomBytes(16).toString("hex")`, extracts lowercase extension via `path.extname(file.originalname).toLowerCase()`, verifies `ALLOWED_EXTENSIONS.has(sanitizedExt)`, and constructs ``doc_${Date.now()}_${randomHex}${sanitizedExt}``.
  * `Lines 49–59` (`fileFilter`): Extracts lowercase extension, checks `!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)`, and either calls `cb(new Error("Invalid file format..."))` or `cb(null, true)`.
  * `Lines 61–67` (`uploadAttachment`): Exports `multer({ storage, limits: { fileSize: config.maxFileSizeBytes }, fileFilter })`.
* **7. Conditions & Validations**: Directory existence check (`Line 9`), extension whitelist check in `filename` (`Line 39`), dual extension + MIME whitelist check in `fileFilter` (`Line 52`), 5 MB byte limit (`Line 64`).
* **8. Database Operations**: None (writes file stream to local disk `./server/uploads`).
* **9. Middleware / Functions Called**: `path.resolve`, `fs.existsSync`, `fs.mkdirSync`, `multer.diskStorage`, `crypto.randomBytes`, `path.extname`.
* **10. Error Handling**: Calls `cb(new Error(...))` on invalid extension/MIME; Multer throws `MulterError("LIMIT_FILE_SIZE")` if file > 5 MB. Both are caught by `errorHandler.js`.
* **11. Syllabus Concept Demonstrated**: Multer `diskStorage`, `fileFilter`, `limits`, Node `crypto`, `path`, and `fs` modules.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why does `upload.js` use `Set` (`new Set([...])`) for `ALLOWED_MIME_TYPES` and `ALLOWED_EXTENSIONS` instead of an Array?*
  * **A**: `Set.prototype.has()` performs lookup in $O(1)$ constant time and expresses membership semantics clearly compared to `Array.prototype.includes()` ($O(n)$).

```javascript
// server/middleware/upload.js (Lines 30–67)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },
  filename: (req, file, cb) => {
    // Generate safe cryptographically random filename to prevent collisions and path traversal
    const randomHex = crypto.randomBytes(16).toString("hex");
    const sanitizedExt = path.extname(file.originalname).toLowerCase();
    
    if (!ALLOWED_EXTENSIONS.has(sanitizedExt)) {
      return cb(new Error("File extension not permitted."));
    }

    const safeFilename = `doc_${Date.now()}_${randomHex}${sanitizedExt}`;
    cb(null, safeFilename);
  }
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new Error("Invalid file format. Only PDF, PNG, JPG, JPEG, and WebP architectural files are accepted.")
    );
  }

  cb(null, true);
}

export const uploadAttachment = multer({
  storage,
  limits: {
    fileSize: config.maxFileSizeBytes // 5 MB
  },
  fileFilter
});
```

---

### Function 11 & 12: `notFoundHandler(req, res, next)` & `errorHandler(err, req, res, next)`
* **1. Exact File Path**: `server/middleware/errorHandler.js` (`Lines 1–83`)
* **2. Exact Function Names**: `notFoundHandler` (`Lines 1–6`) and `errorHandler` (`Lines 8–83`)
* **3. Function Purpose**:
  * `notFoundHandler`: Catch-all middleware for unmatched API routes, returning HTTP `404 Not Found`.
  * `errorHandler`: Centralized 4-parameter Express error handler that translates Multer, Mongoose, MongoDB, JWT, and generic runtime errors into sanitized HTTP JSON responses.
* **4. Input Parameters**:
  * `notFoundHandler`: `(req, res, next)`
  * `errorHandler`: `(err, req, res, next)` — **Must have 4 parameters** so Express identifies it as an error middleware.
* **5. Return Value / Response**: Sends JSON `{ success: false, error: <message> }` with status `404`, `413`, `400`, `409`, `401`, or `500`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 1–6`: `notFoundHandler` returns `res.status(404).json({ success: false, error: \`API route not found: ${req.method} ${req.originalUrl}\` })`.
  * `Line 9`: Logs `[SERVER ERROR] ${err.name || "Error"}: ${err.message}`.
  * `Lines 12–23` (Multer Error): Checks `if (err.name === "MulterError")`. If `err.code === "LIMIT_FILE_SIZE"`, returns HTTP `413 Payload Too Large` (`"File upload exceeds maximum allowed size (5 MB limit)."`). Otherwise returns HTTP `400`.
  * `Lines 26–31` (File Filter Error): If `err.message` includes `"Invalid file format"` or `"File extension not permitted"`, returns HTTP `400`.
  * `Lines 34–39` (Mongoose `CastError`): If `err.name === "CastError"` (e.g., invalid 24-char hex ObjectId), returns HTTP `400` (`Invalid resource identifier format: "${err.value}"...`).
  * `Lines 42–48` (Mongoose `ValidationError`): Extracts all field error messages via `Object.values(err.errors || {}).map((e) => e.message).join("; ")` and returns HTTP `400`.
  * `Lines 51–57` (MongoDB Duplicate Key `11000`): If `err.code === 11000`, extracts the duplicate field name from `err.keyValue` and returns HTTP `409 Conflict`.
  * `Lines 60–71` (JWT Errors): If `JsonWebTokenError` or `TokenExpiredError`, returns HTTP `401`.
  * `Lines 74–82` (Fallback 500): Reads `status = err.statusCode || err.status || 500`. If `status === 500` and `process.env.NODE_ENV === "production"`, masks internal error message with `"Internal server error occurred."`.
* **7. Conditions & Validations**: 8 distinct error-classification branches.
* **8. Database Operations**: None (formats errors thrown by Mongoose/MongoDB).
* **9. Middleware / Functions Called**: `res.status().json()`, `Object.values()`, `Object.keys()`.
* **10. Error Handling**: Terminal error boundary for the entire Express application.
* **11. Syllabus Concept Demonstrated**: Express 4-argument Error-Handling Middleware, HTTP status codes (`400`, `401`, `404`, `409`, `413`, `500`), Mongoose `CastError` & `ValidationError`, Multer `LIMIT_FILE_SIZE`.
* **12. Likely Viva Question & Answer**:
  * **Q**: *What happens if you remove the unused `next` parameter from `errorHandler(err, req, res, next)` so it only has 3 parameters `(err, req, res)`?*
  * **A**: Express checks `fn.length === 4` (the number of declared parameters) to distinguish error-handling middleware from normal middleware. If `next` is omitted (`fn.length === 3`), Express treats it as a normal middleware and will **never** invoke it when `next(error)` is called!

```javascript
// server/middleware/errorHandler.js (Lines 1–83)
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
```

---

## 5.4 Mongoose Model Instance Methods & Virtuals (`server/models/`)

### Function 13: `userSchema.methods.comparePassword` & `userSchema.methods.toJSON`
* **1. Exact File Path**: `server/models/User.js` (`Lines 48–58`)
* **2. Exact Function Names**: `comparePassword(candidatePassword)` and `toJSON()`
* **3. Function Purpose**:
  * `comparePassword`: Instance method on a `User` document that asynchronously compares a plaintext password from login against `this.passwordHash` using `bcryptjs`.
  * `toJSON`: Custom serialization hook invoked automatically by `JSON.stringify()` / `res.json()` that removes `passwordHash` and `__v` so password hashes are never leaked in API responses.
* **4. Input Parameters**: `candidatePassword` (`string`) for `comparePassword`; none for `toJSON`.
* **5. Return Value / Response**: `Promise<boolean>` for `comparePassword`; sanitized plain object `obj` for `toJSON`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 48–50`: Calls `return bcrypt.compare(candidatePassword, this.passwordHash);`.
  * `Lines 53–58`: Converts the Mongoose document to a plain JS object (`const obj = this.toObject()`), deletes `obj.passwordHash` and `obj.__v`, and returns `obj`.
* **7. Conditions & Validations**: Cryptographic hash match inside `bcrypt.compare`.
* **8. Database Operations**: Operates on an already-fetched `User` document instance.
* **9. Middleware / Functions Called**: `bcrypt.compare()`, `this.toObject()`.
* **10. Error Handling**: Rejected promises propagate to the caller's `try/catch` (`authRoutes.js` Line 148).
* **11. Syllabus Concept Demonstrated**: Mongoose Schema Instance Methods (`schema.methods`), `bcryptjs` hash verification, and sensitive data redaction.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why must `comparePassword` be defined using a standard `function (candidatePassword)` declaration instead of an arrow function `(candidatePassword) =>`?*
  * **A**: Because Mongoose binds `this` to the specific `User` document instance when invoking instance methods. An arrow function does not have its own `this` binding (it inherits lexical `this` from the module scope, which is `undefined` in ES Modules), so `this.passwordHash` would throw a `TypeError`!

```javascript
// server/models/User.js (Lines 47–60)
// Method to verify password against bcrypt hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Safe JSON transform: remove passwordHash from output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
};

export const User = mongoose.models.User || mongoose.model("User", userSchema);
```

---

### Function 14: `requestSchema.virtual("formattedCreatedAt")` & `toJSON` Transform
* **1. Exact File Path**: `server/models/Request.js` (`Lines 65–81`)
* **2. Exact Function Names**: `formattedCreatedAt` getter and `toJSON.transform(doc, ret)`
* **3. Function Purpose**: Computes a human-readable Indian locale date string (e.g., `"22 Oct 2026"`) on-the-fly without storing redundant strings in MongoDB, and maps `_id` -> `id` and `formattedCreatedAt` -> `createdAt` when serialized to JSON.
* **4. Input Parameters**: `(doc, ret)` in `transform` (`doc` is the Mongoose document; `ret` is the plain object being returned).
* **5. Return Value / Response**: Formatted date string from the virtual getter; mutated `ret` object from `transform`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 65–71`: Defines virtual `"formattedCreatedAt"`. If `this.createdAt` exists, formats it with `toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })`; otherwise returns `"Recent"`.
  * `Lines 73–81`: Configures `toJSON` with `virtuals: true`. In `transform`, sets `ret.id = ret._id ? ret._id.toString() : ret.id`, overwrites `ret.createdAt` with `ret.formattedCreatedAt || ret.createdAt`, deletes `ret.__v`, and returns `ret`.
* **7. Conditions & Validations**: `this.createdAt ? ... : "Recent"`, `ret._id ? ret._id.toString() : ret.id`.
* **8. Database Operations**: Computed in memory during JSON serialization.
* **9. Middleware / Functions Called**: `Date.prototype.toLocaleDateString`, `ObjectId.prototype.toString`.
* **10. Error Handling**: Fallback to `"Recent"` if `createdAt` is absent.
* **11. Syllabus Concept Demonstrated**: Mongoose Virtual Properties (`schema.virtual`) and Schema Serialization Transforms.
* **12. Likely Viva Question & Answer**:
  * **Q**: *What is a Mongoose Virtual property, and is `formattedCreatedAt` stored in MongoDB?*
  * **A**: A Mongoose Virtual is a computed property that is **not** persisted to the MongoDB document on disk. It is calculated dynamically in Node.js memory when accessed or when `res.json()` serializes the document with `virtuals: true`.

```javascript
// server/models/Request.js (Lines 65–81)
requestSchema.virtual("formattedCreatedAt").get(function () {
  return this.createdAt ? this.createdAt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }) : "Recent";
});

requestSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id ? ret._id.toString() : ret.id;
    ret.createdAt = ret.formattedCreatedAt || ret.createdAt;
    delete ret.__v;
    return ret;
  }
});
```

---

## 5.5 Authentication Route Functions (`server/routes/authRoutes.js`)

### Function 15: `ensureDemoUsersSeeded()`
* **1. Exact File Path**: `server/routes/authRoutes.js` (`Lines 36–58`)
* **2. Exact Function Name**: `ensureDemoUsersSeeded`
* **3. Function Purpose**: Idempotently seeds the 3 standard demo accounts (`amanjot@craftique.local`, `vikram@apexstructural.local`, `maya@architects.local`) into MongoDB during development/test startup, while strictly blocking seeding in production.
* **4. Input Parameters**: None.
* **5. Return Value / Response**: `Promise<void>`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Line 38`: Production guard: `if (config.nodeEnv === "production") return;`.
  * `Line 39`: Connectivity guard: `if (!isDatabaseConnected()) return;`.
  * `Lines 41–54`: Iterates over `SEEDED_DEMO_USERS`. For each user, queries `await User.findOne({ email: demo.email })`. If `!exists`, hashes `demo.password` with `await bcrypt.hash(demo.password, 10)`, inserts the document via `await User.create(...)`, and logs `[SEED INFO]`.
  * `Lines 55–57`: Catches any error and logs `[SEED WARN]` without crashing startup.
* **7. Conditions & Validations**: `config.nodeEnv === "production"`, `!isDatabaseConnected()`, `!exists`.
* **8. Database Operations**: `User.findOne({ email })`, `User.create(...)`.
* **9. Middleware / Functions Called**: `isDatabaseConnected()`, `bcrypt.hash()`.
* **10. Error Handling**: Wrapped in `try/catch` (`Lines 40–57`).
* **11. Syllabus Concept Demonstrated**: Idempotent database seeding, production security guards, and `bcryptjs` hashing.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why is `if (config.nodeEnv === "production") return;` critical in `ensureDemoUsersSeeded()`?*
  * **A**: Because `SEEDED_DEMO_USERS` have publicly known credentials (`Password@123`). Seeding known demo accounts in a live production environment would create a backdoor allowing anyone to log in as a homeowner, builder, or professional.

```javascript
// server/routes/authRoutes.js (Lines 36–58)
export async function ensureDemoUsersSeeded() {
  // Demo users seeding is strictly restricted to development/test environments
  if (config.nodeEnv === "production") return;
  if (!isDatabaseConnected()) return;
  try {
    for (const demo of SEEDED_DEMO_USERS) {
      const exists = await User.findOne({ email: demo.email });
      if (!exists) {
        const passwordHash = await bcrypt.hash(demo.password, 10);
        await User.create({
          name: demo.name,
          email: demo.email,
          passwordHash,
          role: demo.role,
          location: demo.location
        });
        console.log(`[SEED INFO] Seeded demo user: ${demo.email}`);
      }
    }
  } catch (err) {
    console.warn(`[SEED WARN] Could not seed demo users: ${err.message}`);
  }
}
```

---

### Function 16: `POST /api/auth/register`
* **1. Exact File Path**: `server/routes/authRoutes.js` (`Lines 61–123`)
* **2. Exact Function Name**: Anonymous async route handler for `router.post("/register", ...)`
* **3. Function Purpose**: Registers a new platform user, validates all input fields, checks database connectivity (fail-closed `503`), verifies email uniqueness (`409`), hashes the password with bcrypt cost factor `10`, saves the user in MongoDB, signs a 7-day JWT, and returns HTTP `201 Created`.
* **4. Input Parameters**: `req.body` containing `{ name, email, password, confirmPassword, role, location }`.
* **5. Return Value / Response**: HTTP `201 Created` with `{ success: true, user: { id, name, email, role, location, token } }`, or HTTP `400` / `409` / `503`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Line 63`: Destructures `{ name, email, password, confirmPassword, role, location } = req.body`.
  * `Lines 65–79`: Runs 5 sequential input validations (name >= 2 chars, email regex, password >= 6 chars, `password === confirmPassword`, and `role` in `["homeowner", "builder", "professional"]`), returning HTTP `400` on any failure.
  * `Lines 81–86`: Checks `if (!isDatabaseConnected())`; if disconnected, returns HTTP `503 Service Unavailable`.
  * `Lines 88–92`: Normalizes `trimmedEmail = email.trim().toLowerCase()` and queries `await User.findOne({ email: trimmedEmail })`. If found, returns HTTP `409 Conflict`.
  * `Line 94`: Hashes password: `const passwordHash = await bcrypt.hash(password, 10);`.
  * `Lines 95–101`: Persists user document via `const user = await User.create({ name: name.trim(), email: trimmedEmail, passwordHash, role: role.toLowerCase(), location: location || "Chandigarh" })`.
  * `Lines 103–107`: Signs JWT via `jwt.sign({ id: user._id, email: user.email, role: user.role, name: user.name }, config.jwtSecret, { expiresIn: config.jwtExpiresIn })`.
  * `Lines 109–119`: Sends HTTP `201` JSON response.
  * `Lines 120–122`: Forwards unexpected errors to `next(error)`.
* **7. Conditions & Validations**: 5 input checks (`400`), DB connectivity check (`503`), duplicate email check (`409`).
* **8. Database Operations**: `User.findOne({ email: trimmedEmail })`, `User.create(...)`.
* **9. Middleware / Functions Called**: `isDatabaseConnected()`, `bcrypt.hash()`, `jwt.sign()`, `next()`.
* **10. Error Handling**: `try/catch` passing to `next(error)` (which also handles race-condition MongoDB `11000` duplicate key errors as `409`).
* **11. Syllabus Concept Demonstrated**: User Registration, Password Hashing (`bcryptjs`), JWT generation (`jwt.sign`), Mongoose `findOne` & `create`, HTTP `201` / `400` / `409` / `503`.
* **12. Likely Viva Question & Answer**:
  * **Q**: *If `User.findOne({ email: trimmedEmail })` already checks for duplicates on Line 89, why do we still need `unique: true` on `email` in `User.js` and `err.code === 11000` in `errorHandler.js`?*
  * **A**: Because of **TOCTOU (Time-of-Check to Time-of-Use) race conditions**. If two simultaneous requests with the same email arrive at the exact same millisecond, both `User.findOne()` calls could return `null` before either `User.create()` finishes. The MongoDB unique index guarantees at the storage engine level that the second write is rejected with error code `11000` (`409 Conflict`).

```javascript
// server/routes/authRoutes.js (Lines 61–123)
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword, role, location } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ success: false, error: "Full name must be at least 2 characters." });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ success: false, error: "Please provide a valid email address." });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, error: "Password must be at least 6 characters in length." });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, error: "Passwords do not match." });
    }
    if (!role || !["homeowner", "builder", "professional"].includes(role.toLowerCase())) {
      return res.status(400).json({ success: false, error: "Role must be homeowner, builder, or professional." });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        error: "Database is currently disconnected. Please verify MONGODB_URI connection."
      });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: trimmedEmail });
    if (existing) {
      return res.status(409).json({ success: false, error: "An account with this email address already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: trimmedEmail,
      passwordHash,
      role: role.toLowerCase(),
      location: location || "Chandigarh"
    });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    res.status(201).json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
        token
      }
    });
  } catch (error) {
    next(error);
  }
});
```

---

### Function 17 & 18: `POST /api/auth/login` & `GET /api/auth/me`
* **1. Exact File Path**: `server/routes/authRoutes.js` (`Lines 126–180` and `Lines 183–207`)
* **2. Exact Function Names**: Route handlers for `router.post("/login", ...)` and `router.get("/me", requireAuth, ...)`
* **3. Function Purpose**:
  * `POST /api/auth/login`: Authenticates a user by email and password, verifies that the requested portal `role` matches the user's registered role (`403` on mismatch), and issues a signed JWT.
  * `GET /api/auth/me`: Validates an active Bearer token via `requireAuth` and fetches the fresh user profile from MongoDB by `req.user.id`.
* **4. Input Parameters**: `req.body` (`{ email, password, role }`) for `/login`; `req.user.id` (from `requireAuth`) for `/me`.
* **5. Return Value / Response**: HTTP `200 OK` with `{ success: true, user: { ... } }` (including `token` on login).
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 130–139`: Checks `!email || !password` (`400`) and `!isDatabaseConnected()` (`503`).
  * `Lines 141–151`: Queries `User.findOne({ email: trimmedEmail })`. If `!user` OR `!(await user.comparePassword(password))`, returns the **exact same generic error** (`401`: `"Invalid email or password credentials."`) to prevent email enumeration attacks.
  * `Lines 153–158`: Checks `if (role && user.role.toLowerCase() !== role.toLowerCase())`; if mismatched, returns HTTP `403 Forbidden` (`Account is registered as ${user.role}, but attempted login as ${role}.`).
  * `Lines 160–176`: Signs JWT with `{ id: user._id, email: user.email, role: user.role, name: user.name }` and returns `200 OK`.
  * `Lines 183–207` (`GET /me`): Runs `requireAuth` middleware first, checks `isDatabaseConnected()` (`503`), queries `User.findById(req.user.id)`, returns `404` if deleted, or returns `200 OK` with the user profile.
* **7. Conditions & Validations**: Missing credentials (`400`), DB offline (`503`), user missing / wrong password (`401`), role mismatch (`403`), deleted user in `/me` (`404`).
* **8. Database Operations**: `User.findOne({ email })`, `User.findById(req.user.id)`.
* **9. Middleware / Functions Called**: `isDatabaseConnected()`, `user.comparePassword()`, `jwt.sign()`, `requireAuth`.
* **10. Error Handling**: `try/catch` forwarding to `next(error)`.
* **11. Syllabus Concept Demonstrated**: Login verification, anti-enumeration error messages, HTTP `401` vs `403`, and protected profile lookup (`findById`).
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why does `/login` return `401` when the password is wrong, but `403` on Line 154 when the selected `role` does not match `user.role`?*
  * **A**: When the password is wrong, **authentication** failed (the server cannot verify who the caller is -> `401 Unauthorized`). By Line 153, the email and password have already been verified (authentication succeeded), so the server knows who the user is, but they are attempting to sign into a role portal they are not **authorized** for -> `403 Forbidden`.

```javascript
// server/routes/authRoutes.js (Lines 126–207)
router.post("/login", async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: "Email and password are required." });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        error: "Database service is not connected. Please verify database configuration."
      });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: trimmedEmail });

    if (!user) {
      return res.status(401).json({ success: false, error: "Invalid email or password credentials." });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: "Invalid email or password credentials." });
    }

    if (role && user.role.toLowerCase() !== role.toLowerCase()) {
      return res.status(403).json({
        success: false,
        error: `Account is registered as ${user.role}, but attempted login as ${role}.`
      });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    res.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
        token
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: "User account no longer exists." });
    }

    res.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location
      }
    });
  } catch (error) {
    next(error);
  }
});
```

## 5.6 Service Request & File Attachment Route Functions (`server/routes/requestRoutes.js`)

### Function 19: `validateFileSignature(filePath, originalName)`
* **1. Exact File Path**: `server/routes/requestRoutes.js` (`Lines 13–52`)
* **2. Exact Function Name**: `validateFileSignature`
* **3. Function Purpose**: Performs binary magic-byte inspection on the first 12 bytes of an uploaded file on disk to verify that its actual binary header matches its declared file extension (`.pdf`, `.png`, `.jpg`/`.jpeg`, `.webp`), defeating MIME-type spoofing and renamed executables.
* **4. Input Parameters**:
  * `filePath` (`string`) — Absolute/relative filesystem path where Multer saved the file.
  * `originalName` (`string`) — Original client filename used to extract the declared extension.
* **5. Return Value / Response**: `boolean` — `true` if the binary header bytes match the extension's official file signature; `false` otherwise.
* **6. Internal Execution Flow (Line by Line)**:
  * `Line 15`: Extracts lowercase extension via `const ext = path.extname(originalName).toLowerCase();`.
  * `Lines 16–19`: Allocates a 12-byte zeroed memory buffer (`Buffer.alloc(12)`), opens a read-only file descriptor (`fs.openSync(filePath, "r")`), reads 12 bytes starting at file offset `0` (`fs.readSync(fd, buffer, 0, 12, 0)`), and immediately closes the file descriptor (`fs.closeSync(fd)`).
  * `Lines 21–24` (`.pdf`): Checks if `buffer.slice(0, 5).toString("ascii") === "%PDF-"`.
  * `Lines 25–37` (`.png`): Checks if the first 8 bytes equal the official PNG signature `[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]` (`\x89PNG\r\n\x1a\n`).
  * `Lines 38–41` (`.jpg` / `.jpeg`): Checks if the first 3 bytes equal `[0xff, 0xd8, 0xff]` (JPEG SOI marker).
  * `Lines 42–47` (`.webp`): Checks if bytes `0..4` in ASCII equal `"RIFF"` AND bytes `8..12` in ASCII equal `"WEBP"`.
  * `Lines 48–51`: Returns `false` for any unknown extension or if any filesystem exception occurs (`catch (_) { return false; }`).
* **7. Conditions & Validations**: Extension dispatch + exact hexadecimal/ASCII byte comparisons.
* **8. Database Operations**: None (low-level binary file inspection via Node `fs` and `Buffer`).
* **9. Middleware / Functions Called**: `path.extname`, `Buffer.alloc`, `fs.openSync`, `fs.readSync`, `fs.closeSync`.
* **10. Error Handling**: Fail-closed `try/catch` returning `false` on any read error.
* **11. Syllabus Concept Demonstrated**: Multer upload post-validation, Magic-Byte file signature verification, Node.js `Buffer` and low-level file descriptors (`fd`).
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why does `validateFileSignature` use `fs.openSync` and `fs.readSync(fd, buffer, 0, 12, 0)` instead of `fs.readFileSync(filePath)`?*
  * **A**: `fs.readFileSync(filePath)` would load the **entire** uploaded file (up to 5 MB) into Node's RAM just to check the header. Using a file descriptor with `fs.readSync(fd, buffer, 0, 12, 0)` reads **only the first 12 bytes** from disk in $O(1)$ memory (12 bytes total), which is dramatically faster and prevents memory spikes!

```javascript
// server/routes/requestRoutes.js (Lines 13–52)
function validateFileSignature(filePath, originalName) {
  try {
    const ext = path.extname(originalName).toLowerCase();
    const buffer = Buffer.alloc(12);
    const fd = fs.openSync(filePath, "r");
    fs.readSync(fd, buffer, 0, 12, 0);
    fs.closeSync(fd);

    if (ext === ".pdf") {
      // PDF magic bytes: %PDF-
      return buffer.slice(0, 5).toString("ascii") === "%PDF-";
    }
    if (ext === ".png") {
      // PNG magic bytes: \x89PNG\r\n\x1a\n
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
      // JPEG magic bytes: \xFF\xD8\xFF
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (ext === ".webp") {
      // WebP magic bytes: RIFF....WEBP
      const isRiff = buffer.slice(0, 4).toString("ascii") === "RIFF";
      const isWebp = buffer.slice(8, 12).toString("ascii") === "WEBP";
      return isRiff && isWebp;
    }
    return false;
  } catch (_) {
    return false;
  }
}
```

---

### Function 20 & 21: `ensureRequestsSeeded()` & `GET /api/requests`
* **1. Exact File Path**: `server/routes/requestRoutes.js` (`Lines 82–96` and `Lines 99–122`)
* **2. Exact Function Names**: `ensureRequestsSeeded` and `router.get("/", ...)`
* **3. Function Purpose**:
  * `ensureRequestsSeeded()`: Seeds 3 sample architectural service requests (`SEED_REQUESTS`) if the `requests` collection is empty (`count === 0`) in non-production mode.
  * `GET /api/requests`: Retrieves persistent service requests filtered optionally by `req.query.status` and `req.query.serviceType`, sorted newest first (`createdAt: -1`).
* **4. Input Parameters**: `req.query` (`{ status, serviceType }`) for `GET /api/requests`.
* **5. Return Value / Response**: HTTP `200 OK` `{ success: true, count: requests.length, data: requests }`, or `503` if DB is disconnected.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 84–95`: Checks `config.nodeEnv === "production"` and `!isDatabaseConnected()`. Calls `await RequestModel.countDocuments()`; if `0`, inserts `SEED_REQUESTS` via `await RequestModel.insertMany(SEED_REQUESTS)`.
  * `Lines 101–106`: In `GET /`, returns `503` if `!isDatabaseConnected()`.
  * `Lines 108–111`: Extracts `{ status, serviceType } = req.query` and conditionally builds the filter object `query`.
  * `Lines 113–118`: Queries `await RequestModel.find(query).sort({ createdAt: -1 })` and returns JSON.
* **7. Conditions & Validations**: `if (!isDatabaseConnected())`, `if (status)`, `if (serviceType)`.
* **8. Database Operations**: `RequestModel.countDocuments()`, `RequestModel.insertMany()`, `RequestModel.find(query).sort({ createdAt: -1 })`.
* **9. Middleware / Functions Called**: `isDatabaseConnected()`, `next(error)`.
* **10. Error Handling**: `try/catch` passing to `next(error)`.
* **11. Syllabus Concept Demonstrated**: Express Query Parameters (`req.query`), Mongoose `find()`, `.sort()`, `countDocuments()`, `insertMany()`.
* **12. Likely Viva Question & Answer**:
  * **Q**: *What does `.sort({ createdAt: -1 })` do in Mongoose?*
  * **A**: In MongoDB/Mongoose sort specifications, `-1` specifies **descending order** and `1` specifies ascending order. `{ createdAt: -1 }` returns the most recently created service requests first.

```javascript
// server/routes/requestRoutes.js (Lines 82–122)
export async function ensureRequestsSeeded() {
  if (config.nodeEnv === "production") return;
  if (!isDatabaseConnected()) return;

  try {
    const count = await RequestModel.countDocuments();
    if (count === 0) {
      await RequestModel.insertMany(SEED_REQUESTS);
      console.log("[SEED INFO] Seeded initial service requests into database.");
    }
  } catch (err) {
    console.warn(`[SEED WARN] Could not seed requests: ${err.message}`);
  }
}

router.get("/", async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({
        success: false,
        error: "Database is unavailable. Cannot retrieve persistent requests."
      });
    }

    const { status, serviceType } = req.query;
    const query = {};
    if (status) query.status = status;
    if (serviceType) query.serviceType = serviceType;

    const requests = await RequestModel.find(query).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
});
```

---

### Function 22: `POST /api/requests` (With Multer Upload, Magic-Byte Check & Orphan File Cleanup)
* **1. Exact File Path**: `server/routes/requestRoutes.js` (`Lines 125–211`)
* **2. Exact Function Name**: Anonymous async route handler for `router.post("/", requireAuth, uploadAttachment.single("attachment"), ...)` and internal helper `cleanupUploadedFile()`
* **3. Function Purpose**: Creates a new construction service request with an optional file attachment, validating all text fields, verifying binary magic bytes on `req.file`, cleaning up the physical file if any validation or DB check fails, and persisting the request with embedded attachment metadata.
* **4. Input Parameters**:
  * `req.user` (populated by `requireAuth`: `{ id, name, role, email }`)
  * `req.file` (populated by `uploadAttachment.single("attachment")` if a file was uploaded)
  * `req.body` (`{ title, serviceType, location, budget, description }`)
* **5. Return Value / Response**: HTTP `201 Created` `{ success: true, data: newRequest }`, or `400` / `401` / `413` / `503`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Line 125`: Chains `requireAuth` first (so unauthenticated uploads are rejected before Multer touches the disk), then `uploadAttachment.single("attachment")`.
  * `Lines 130–134`: Defines `cleanupUploadedFile()`, which checks `if (req.file && fs.existsSync(req.file.path))` and calls `fs.unlinkSync(req.file.path)`.
  * `Lines 136–155`: Validates `title` (>= 4 chars), `serviceType`, `location`, `budget`, and `description` (>= 15 chars). On any failure, calls `cleanupUploadedFile()` and returns HTTP `400`.
  * `Lines 158–167`: If `req.file` is present, calls `validateFileSignature(req.file.path, req.file.originalname)`. If `false`, calls `cleanupUploadedFile()` and returns HTTP `400` (`"Uploaded file content signature does not match permitted document types..."`).
  * `Lines 170–176`: Checks `if (!isDatabaseConnected())`. If offline, calls `cleanupUploadedFile()` and returns HTTP `503`.
  * `Lines 178–187`: Builds the `attachments` array with `{ filename, originalName, mimeType, size, path }` from `req.file`.
  * `Lines 189–199`: Calls `await RequestModel.create({ ... })` setting `createdBy: req.user.id` and `creatorName: req.user.name || "Homeowner"`.
  * `Lines 201–204`: Returns HTTP `201 Created`.
  * `Lines 205–210`: In `catch (error)`, deletes `req.file.path` if present and calls `next(error)`.
* **7. Conditions & Validations**: 5 text field checks, binary magic-byte check, DB connection check.
* **8. Database Operations**: `RequestModel.create(...)`.
* **9. Middleware / Functions Called**: `requireAuth`, `uploadAttachment.single("attachment")`, `validateFileSignature()`, `isDatabaseConnected()`, `fs.existsSync()`, `fs.unlinkSync()`.
* **10. Error Handling**: Every early-exit branch and the `catch` block unlinks `req.file.path` so rejected requests never leave orphan files in `./server/uploads`.
* **11. Syllabus Concept Demonstrated**: Middleware chaining order, Multer `single()`, `req.file` & `req.body`, Magic-byte verification, Orphan file cleanup, Mongoose embedded subdocument creation.
* **12. Likely Viva Question & Answer**:
  * **Q**: *In `router.post("/", requireAuth, uploadAttachment.single("attachment"), handler)`, why is `requireAuth` placed BEFORE `uploadAttachment.single("attachment")`?*
  * **A**: If `uploadAttachment` ran first, an unauthenticated attacker could flood the server disk with 5 MB files before `requireAuth` even checked their JWT! Placing `requireAuth` first rejects unauthenticated requests with `401` immediately before reading the multipart stream.

```javascript
// server/routes/requestRoutes.js (Lines 125–211)
router.post("/", requireAuth, uploadAttachment.single("attachment"), async (req, res, next) => {
  try {
    const { title, serviceType, location, budget, description } = req.body;

    const cleanupUploadedFile = () => {
      if (req.file && fs.existsSync(req.file.path)) {
        try { fs.unlinkSync(req.file.path); } catch (_) {}
      }
    };

    if (!title || title.trim().length < 4) {
      cleanupUploadedFile();
      return res.status(400).json({ success: false, error: "Project title must be at least 4 characters." });
    }
    if (!serviceType) {
      cleanupUploadedFile();
      return res.status(400).json({ success: false, error: "Service type is required." });
    }
    if (!location || !location.trim()) {
      cleanupUploadedFile();
      return res.status(400).json({ success: false, error: "Site location is required." });
    }
    if (!budget || !budget.trim()) {
      cleanupUploadedFile();
      return res.status(400).json({ success: false, error: "Estimated budget is required." });
    }
    if (!description || description.trim().length < 15) {
      cleanupUploadedFile();
      return res.status(400).json({ success: false, error: "Scope description must be at least 15 characters." });
    }

    if (req.file) {
      const isValidSignature = validateFileSignature(req.file.path, req.file.originalname);
      if (!isValidSignature) {
        cleanupUploadedFile();
        return res.status(400).json({
          success: false,
          error: "Uploaded file content signature does not match permitted document types (.pdf, .png, .jpg, .jpeg, .webp)."
        });
      }
    }

    if (!isDatabaseConnected()) {
      cleanupUploadedFile();
      return res.status(503).json({
        success: false,
        error: "Database is currently disconnected. Cannot persist service request."
      });
    }

    const attachments = [];
    if (req.file) {
      attachments.push({
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        path: req.file.path
      });
    }

    const newRequest = await RequestModel.create({
      title: title.trim(),
      serviceType: serviceType.trim(),
      location: location.trim(),
      budget: budget.trim(),
      description: description.trim(),
      status: "Pending Review",
      createdBy: req.user.id,
      creatorName: req.user.name || "Homeowner",
      attachments
    });

    res.status(201).json({
      success: true,
      data: newRequest
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch (_) {}
    }
    next(error);
  }
});
```

---

### Function 23 & 24: `PUT /api/requests/:id/status` & `DELETE /api/requests/:id`
* **1. Exact File Path**: `server/routes/requestRoutes.js` (`Lines 214–253` and `Lines 256–299`)
* **2. Exact Function Names**: Route handlers for `router.put("/:id/status", requireAuth, ...)` and `router.delete("/:id", requireAuth, ...)`
* **3. Function Purpose**:
  * `PUT /:id/status`: Updates a service request's status (`"Pending Review"`, `"Under Evaluation"`, `"Scope Approved"`) after verifying that the authenticated caller is the creator (`request.createdBy`).
  * `DELETE /:id`: Deletes a service request after verifying creator ownership, and safely deletes attached physical files from disk only if no other request document references the same filename (`otherRefCount === 0`).
* **4. Input Parameters**: `req.params.id` (Request ObjectId), `req.body.status` (for PUT), `req.user.id` (from `requireAuth`).
* **5. Return Value / Response**: HTTP `200 OK` with updated request (PUT) or deletion message (DELETE); `400` / `401` / `403` / `404` / `503` on error.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 216–224` (PUT): Validates `status` against `["Pending Review", "Under Evaluation", "Scope Approved"]` (`400`).
  * `Lines 226–233`: Checks `isDatabaseConnected()` (`503`) and loads `const request = await RequestModel.findById(req.params.id)` (`404` if missing).
  * `Lines 236–241`: Ownership check: `if (request.createdBy && request.createdBy.toString() !== req.user.id)` returns HTTP `403 Forbidden`.
  * `Lines 243–249`: Sets `request.status = status`, awaits `request.save()`, and returns `200 OK`.
  * `Lines 256–273` (DELETE): Checks DB (`503`), loads request (`404`), and verifies `request.createdBy.toString() !== req.user.id` (`403`).
  * `Lines 276–288`: Loops over `request.attachments`. For each attachment existing on disk, queries `RequestModel.countDocuments({ _id: { $ne: request._id }, "attachments.filename": att.filename })`. Only unlinks the file if `otherRefCount === 0`.
  * `Lines 290–295`: Calls `await RequestModel.findByIdAndDelete(req.params.id)` and returns `200 OK`.
* **7. Conditions & Validations**: Status enum check (`400`), DB check (`503`), existence check (`404`), ownership check (`403`), shared file reference count check (`otherRefCount === 0`).
* **8. Database Operations**: `RequestModel.findById()`, `request.save()`, `RequestModel.countDocuments()`, `RequestModel.findByIdAndDelete()`.
* **9. Middleware / Functions Called**: `requireAuth`, `isDatabaseConnected()`, `fs.existsSync()`, `fs.unlinkSync()`.
* **10. Error Handling**: `try/catch` -> `next(error)` (handles malformed `req.params.id` via `CastError` -> `400`).
* **11. Syllabus Concept Demonstrated**: Resource-level ownership authorization (`403`), Mongoose `findById`, `save`, `countDocuments` with `$ne` operator, `findByIdAndDelete`, and reference-counted file deletion.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why do we convert `request.createdBy.toString()` before comparing it to `req.user.id` on Line 236?*
  * **A**: In Mongoose, `request.createdBy` is an instance of the `ObjectId` class (an object), whereas `req.user.id` decoded from the JWT JSON payload is a primitive `string`. Using `===` between an `ObjectId` object and a `string` would always evaluate to `false` unless `.toString()` is called first!

```javascript
// server/routes/requestRoutes.js (Lines 214–299)
router.put("/:id/status", requireAuth, async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ["Pending Review", "Under Evaluation", "Scope Approved"];
    
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Status must be one of: ${validStatuses.join(", ")}`
      });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const request = await RequestModel.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: "Service request not found." });
    }

    if (request.createdBy && request.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Access denied. You cannot modify another user's request."
      });
    }

    request.status = status;
    await request.save();

    res.json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const request = await RequestModel.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: "Service request not found." });
    }

    if (request.createdBy && request.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: "Access denied. You cannot delete another user's request."
      });
    }

    if (request.attachments && request.attachments.length > 0) {
      for (const att of request.attachments) {
        if (att.path && fs.existsSync(att.path)) {
          const otherRefCount = await RequestModel.countDocuments({
            _id: { $ne: request._id },
            "attachments.filename": att.filename
          });
          if (otherRefCount === 0) {
            try { fs.unlinkSync(att.path); } catch (_) {}
          }
        }
      }
    }

    await RequestModel.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Service request deleted successfully."
    });
  } catch (error) {
    next(error);
  }
});
```

---

### Function 25: `GET /api/requests/:id/attachment/:filename` (Protected File Download)
* **1. Exact File Path**: `server/routes/requestRoutes.js` (`Lines 302–356`)
* **2. Exact Function Name**: Anonymous async route handler for `router.get("/:id/attachment/:filename", requireAuth, ...)`
* **3. Function Purpose**: Securely streams an architectural attachment file to an authenticated and authorized user after enforcing 5 sequential security checks (path traversal check, request existence, owner/provider role check, request-attachment association check, and canonical directory prefix check).
* **4. Input Parameters**: `req.params.id` (Request ID), `req.params.filename` (Requested file name), `req.user` (`{ id, role }`).
* **5. Return Value / Response**: Binary file stream via `res.sendFile(filePath)` (`200 OK`), or JSON error (`400`, `401`, `403`, `404`, `503`).
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 305–308`: **Step 1 (Traversal Guard)**: Reads `rawFilename = req.params.filename`. If it contains `".."`, `"/"`, or `"\\"`, returns HTTP `400` (`"Invalid attachment filename parameter."`).
  * `Lines 310–318`: **Step 2 (DB & Request Lookup)**: Checks `isDatabaseConnected()` (`503`) and loads `const request = await RequestModel.findById(req.params.id)` (`404` if not found).
  * `Lines 321–329`: **Step 3 (Authorization Check)**: Computes `isOwner = request.createdBy && request.createdBy.toString() === req.user.id` and `isPermittedRole = req.user.role === "builder" || req.user.role === "professional"`. If `!isOwner && !isPermittedRole`, returns HTTP `403 Forbidden`.
  * `Lines 332–339`: **Step 4 (Attachment Ownership Match)**: Strips directory components via `safeFilename = path.basename(rawFilename)` and verifies `(request.attachments || []).find((a) => a.filename === safeFilename)`. If not associated with this request, returns HTTP `404`.
  * `Lines 342–350`: **Step 5 (Canonical Path & Physical Existence Check)**: Resolves `uploadDirectory = path.resolve(config.uploadDir)` and `filePath = path.join(uploadDirectory, safeFilename)`. Verifies `filePath.startsWith(uploadDirectory)` and `fs.existsSync(filePath)` (`404` if false).
  * `Line 352`: Streams the file using Express's `res.sendFile(filePath)`.
* **7. Conditions & Validations**: 5 layered security gates before `res.sendFile()`.
* **8. Database Operations**: `RequestModel.findById(req.params.id)`.
* **9. Middleware / Functions Called**: `requireAuth`, `isDatabaseConnected()`, `path.basename()`, `path.resolve()`, `path.join()`, `fs.existsSync()`, `res.sendFile()`.
* **10. Error Handling**: `try/catch` -> `next(error)`.
* **11. Syllabus Concept Demonstrated**: Protected file downloads, Path Traversal prevention, Resource-level & Role-level authorization, `res.sendFile()`.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why do we check `(request.attachments || []).find((a) => a.filename === safeFilename)` on Line 333 even after checking that the user owns the request?*
  * **A**: Without Line 333, a homeowner who owns Request A could pass Request A's valid `:id` in the URL along with a `:filename` belonging to Homeowner B's private Request B (`/api/requests/<Request_A_ID>/attachment/<Request_B_Filename>`)! Checking that `safeFilename` is recorded inside `request.attachments` prevents cross-request file harvesting (IDOR — Insecure Direct Object Reference).

```javascript
// server/routes/requestRoutes.js (Lines 302–356)
router.get("/:id/attachment/:filename", requireAuth, async (req, res, next) => {
  try {
    // 1. Prevent path traversal attempts
    const rawFilename = req.params.filename;
    if (rawFilename.includes("..") || rawFilename.includes("/") || rawFilename.includes("\\")) {
      return res.status(400).json({ success: false, error: "Invalid attachment filename parameter." });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    // 2. Load the corresponding request
    const request = await RequestModel.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: "Service request not found." });
    }

    // 3. Verify requester is authorized (owner or permitted builder/professional role)
    const isOwner = request.createdBy && request.createdBy.toString() === req.user.id;
    const isPermittedRole = req.user.role === "builder" || req.user.role === "professional";

    if (!isOwner && !isPermittedRole) {
      return res.status(403).json({
        success: false,
        error: "Access denied. You are not authorized to access attachments for this request."
      });
    }

    // 4. Verify requested filename is recorded in this request's attachments
    const safeFilename = path.basename(rawFilename);
    const attachment = (request.attachments || []).find((a) => a.filename === safeFilename);
    if (!attachment) {
      return res.status(404).json({
        success: false,
        error: "Attachment not associated with this service request."
      });
    }

    // 5. Verify physical file exists safely in designated upload directory
    const uploadDirectory = path.resolve(config.uploadDir);
    const filePath = path.join(uploadDirectory, safeFilename);

    if (!filePath.startsWith(uploadDirectory) || !fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: "Requested document was not found on server."
      });
    }

    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
});
```

---

## 5.7 Provider Directory Route Functions (`server/routes/providerRoutes.js`)

### Function 26: `GET /api/providers` & `GET /api/providers/:id`
* **1. Exact File Path**: `server/routes/providerRoutes.js` (`Lines 7–30` and `Lines 33–46`)
* **2. Exact Function Names**: Route handlers for `router.get("/", ...)` and `router.get("/:id", ...)`
* **3. Function Purpose**: Serves the public directory of 6 verified builders and architectural specialists from `INITIAL_PROVIDERS`, supporting category filtering (`?category=builder`), multi-field keyword search (`?search=structural`), and single-specialist lookup (`/:id`).
* **4. Input Parameters**: `req.query` (`{ category, search }`) for `GET /`; `req.params.id` for `GET /:id`.
* **5. Return Value / Response**: HTTP `200 OK` `{ success: true, count, data }` or `404 Not Found`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 8–9`: Destructures `{ category, search } = req.query` and shallow-clones `let results = [...INITIAL_PROVIDERS]`.
  * `Lines 11–13`: If `category` is present and not `"all"`, filters `results` by `p.role.toLowerCase() === category.toLowerCase()`.
  * `Lines 15–23`: If `search` is non-empty, filters `results` checking whether `name`, `category`, `location`, or `description` includes `term`.
  * `Lines 25–29`: Returns HTTP `200` JSON with `count` and `data`.
  * `Lines 33–46` (`GET /:id`): Finds provider matching `p.id === req.params.id`. Returns `404` if missing, or `200` with `data: provider`.
* **7. Conditions & Validations**: Category filter check, search term check, provider existence check (`404`).
* **8. Database Operations**: None — operates on the static `INITIAL_PROVIDERS` array imported from `src/data/mockData.js`.
* **9. Middleware / Functions Called**: `Array.prototype.filter`, `Array.prototype.find`, `String.prototype.includes`.
* **10. Error Handling**: Explicit `404` when `:id` is not found.
* **11. Syllabus Concept Demonstrated**: Express `req.query` and `req.params` handling, synchronous array filtering.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why does `GET /api/providers` work even when MongoDB is disconnected?*
  * **A**: Because `providerRoutes.js` serves `INITIAL_PROVIDERS` from an in-memory constant imported from `src/data/mockData.js` rather than querying a Mongoose collection.

```javascript
// server/routes/providerRoutes.js (Lines 7–46)
router.get("/", (req, res) => {
  const { category, search } = req.query;
  let results = [...INITIAL_PROVIDERS];

  if (category && category.toLowerCase() !== "all") {
    results = results.filter((p) => p.role.toLowerCase() === category.toLowerCase());
  }

  if (search && search.trim() !== "") {
    const term = search.toLowerCase().trim();
    results = results.filter((p) =>
      p.name.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      p.location.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
    );
  }

  res.json({
    success: true,
    count: results.length,
    data: results
  });
});

router.get("/:id", (req, res) => {
  const provider = INITIAL_PROVIDERS.find((p) => p.id === req.params.id);
  if (!provider) {
    return res.status(404).json({
      success: false,
      error: `Specialist with identifier "${req.params.id}" was not found.`
    });
  }

  res.json({
    success: true,
    data: provider
  });
});
```

---

## 5.8 Commercial Quotation & Consistency Functions (`server/routes/quoteRoutes.js`)

### Function 27: `supportsTransactions()`
* **1. Exact File Path**: `server/routes/quoteRoutes.js` (`Lines 15–22`)
* **2. Exact Function Name**: `supportsTransactions`
* **3. Function Purpose**: Inspects the active Mongoose/MongoDB driver topology description to determine whether the connected MongoDB deployment supports multi-document ACID transactions (`"ReplicaSetWithPrimary"` or `"Sharded"`).
* **4. Input Parameters**: None.
* **5. Return Value / Response**: `boolean` — `true` if connected to a Replica Set with Primary or Sharded cluster; `false` on standalone nodes or when disconnected.
* **6. Internal Execution Flow (Line by Line)**:
  * `Line 17`: Safely reads `const topologyType = mongoose.connection?.client?.topology?.description?.type;` using optional chaining (`?.`).
  * `Line 18`: Returns `topologyType === "ReplicaSetWithPrimary" || topologyType === "Sharded"`.
  * `Lines 19–21`: Returns `false` if any property access throws.
* **7. Conditions & Validations**: `topologyType === "ReplicaSetWithPrimary" || topologyType === "Sharded"`.
* **8. Database Operations**: Inspects driver topology metadata in memory.
* **9. Middleware / Functions Called**: Optional chaining over `mongoose.connection`.
* **10. Error Handling**: `try/catch` returning `false`.
* **11. Syllabus Concept Demonstrated**: MongoDB Replica Set / Sharded cluster topology awareness for ACID transactions.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Why can't we always call `session.startTransaction()` unconditionally in MongoDB?*
  * **A**: MongoDB multi-document transactions rely on the replica set oplog (operations log). Calling `startTransaction()` on a standalone `mongod` instance throws `MongoServerError: Transaction numbers are only allowed on a replica set member or mongos`. `supportsTransactions()` detects the topology first so the code works on both Atlas replica sets and standalone dev databases.

```javascript
// server/routes/quoteRoutes.js (Lines 15–22)
export const supportsTransactions = () => {
  try {
    const topologyType = mongoose.connection?.client?.topology?.description?.type;
    return topologyType === "ReplicaSetWithPrimary" || topologyType === "Sharded";
  } catch {
    return false;
  }
};
```

---

### Function 28: `processQuoteAcceptance(quote, options)`
* **1. Exact File Path**: `server/routes/quoteRoutes.js` (`Lines 31–102`)
* **2. Exact Function Name**: `processQuoteAcceptance`
* **3. Function Purpose**: Executes the critical quote-acceptance and project-initialization workflow with guaranteed consistency across both transactional (Replica Set) and non-transactional (Standalone) environments, ensuring a quote is never left in `"accepted"` state without an active linked `Project`, and no orphaned `Project` remains if updating the `Quote` fails.
* **4. Input Parameters**:
  * `quote` (`Mongoose.Document`) — The loaded `Quote` instance being accepted.
  * `options` (`Object`) — `{ ProjectModel = Project, session = null, useTransaction = false }` (allows dependency injection of mock `ProjectModel` in unit tests!).
* **5. Return Value / Response**: `Promise<{ quote, project }>`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 32–36`: Destructures `{ ProjectModel = Project, session = null, useTransaction = false } = options`.
  * `Lines 38–61` (**Branch 1: Transactional Path** when `useTransaction && session`):
    * Sets `quote.status = "accepted"` and awaits `quote.save({ session })`.
    * Checks idempotency via `await ProjectModel.findOne({ quoteId: quote._id }).session(session)`.
    * If no project exists, calls `await ProjectModel.create([{ title: quote.title, requestId: quote.requestId, quoteId: quote._id, homeownerId: quote.homeownerId, providerId: quote.providerId, stage: "Inception", status: "active" }], { session })`.
    * Returns `{ quote, project }`.
  * `Lines 63–101` (**Branch 2: Non-Transactional Compensating Rollback Path**):
    * `Lines 67–84`: First checks `await ProjectModel.findOne({ quoteId: quote._id })`. If not found, creates the project via `await ProjectModel.create({ ... })` and sets `projectCreatedInThisOperation = true`. If `ProjectModel.create` throws `projectErr`, throws `new Error("Project initialization failed: ... Quote acceptance aborted.")` **before** modifying `quote.status` (so `quote.status` stays `"sent"`).
    * `Lines 86–99`: Sets `quote.status = "accepted"` and awaits `quote.save()`. If `quote.save()` throws `quoteErr`, executes the **compensating rollback**: if `projectCreatedInThisOperation && project?._id`, calls `await ProjectModel.findByIdAndDelete(project._id)` to remove the orphan project, then throws `new Error("Failed to update quote status: ... Project initialization rolled back.")`.
    * `Line 101`: Returns `{ quote, project }`.
* **7. Conditions & Validations**: `if (useTransaction && session)`, `if (!project)` (idempotency check), `if (projectCreatedInThisOperation && project?._id ...)`.
* **8. Database Operations**: `quote.save()`, `ProjectModel.findOne()`, `ProjectModel.create()`, `ProjectModel.findByIdAndDelete()`.
* **9. Middleware / Functions Called**: Mongoose model & session methods.
* **10. Error Handling**: Two nested `try/catch` blocks implementing forward abort and backward compensating deletion.
* **11. Syllabus Concept Demonstrated**: ACID Transactions vs. Compensating Transaction Pattern (Saga pattern), Idempotency, Dependency Injection for testability.
* **12. Likely Viva Question & Answer**:
  * **Q**: *In the non-transactional path of `processQuoteAcceptance()`, why do we create the `Project` BEFORE saving `quote.status = "accepted"`?*
  * **A**: If we saved `quote.status = "accepted"` first and then `Project.create()` failed, the quote would be stuck in the terminal `"accepted"` state with no project created. By creating the `Project` first, if project creation fails, the quote remains untouched in `"sent"` state; and if saving the quote fails afterward, we can cleanly roll back by deleting the newly created project via `findByIdAndDelete(project._id)`.

```javascript
// server/routes/quoteRoutes.js (Lines 31–102)
export async function processQuoteAcceptance(quote, options = {}) {
  const {
    ProjectModel = Project,
    session = null,
    useTransaction = false
  } = options;

  if (useTransaction && session) {
    quote.status = "accepted";
    await quote.save({ session });

    let project = await ProjectModel.findOne({ quoteId: quote._id }).session(session);
    if (!project) {
      const created = await ProjectModel.create(
        [
          {
            title: quote.title,
            requestId: quote.requestId,
            quoteId: quote._id,
            homeownerId: quote.homeownerId,
            providerId: quote.providerId,
            stage: "Inception",
            status: "active"
          }
        ],
        { session }
      );
      project = created[0];
    }
    return { quote, project };
  }

  // Non-transactional fallback: Compensating action pattern
  let project = null;
  let projectCreatedInThisOperation = false;

  try {
    project = await ProjectModel.findOne({ quoteId: quote._id });
    if (!project) {
      project = await ProjectModel.create({
        title: quote.title,
        requestId: quote.requestId,
        quoteId: quote._id,
        homeownerId: quote.homeownerId,
        providerId: quote.providerId,
        stage: "Inception",
        status: "active"
      });
      projectCreatedInThisOperation = true;
    }
  } catch (projectErr) {
    throw new Error(`Project initialization failed: ${projectErr.message}. Quote acceptance aborted.`);
  }

  try {
    quote.status = "accepted";
    await quote.save();
  } catch (quoteErr) {
    if (projectCreatedInThisOperation && project?._id && typeof ProjectModel.findByIdAndDelete === "function") {
      try {
        await ProjectModel.findByIdAndDelete(project._id);
      } catch (cleanupErr) {
        console.error(`[COMPENSATION FAIL] Could not clean up project ${project._id}: ${cleanupErr.message}`);
      }
    }
    throw new Error(`Failed to update quote status: ${quoteErr.message}. Project initialization rolled back.`);
  }

  return { quote, project };
}
```

---

### Function 29, 30 & 31: `GET /api/quotes`, `POST /api/quotes`, & `PUT /api/quotes/:id`
* **1. Exact File Path**: `server/routes/quoteRoutes.js` (`Lines 105–292`)
* **2. Exact Function Names**: Route handlers for `router.get("/", requireAuth, ...)`, `router.post("/", requireAuth, requireRole("builder", "professional"), ...)`, and `router.put("/:id", requireAuth, ...)`
* **3. Function Purpose**:
  * `GET /api/quotes` (`Lines 105–139`): Returns quotes scoped strictly to the authenticated user's relationship (`query.homeownerId = userId` for homeowners; `query.providerId = userId` for builders/professionals).
  * `POST /api/quotes` (`Lines 142–176`): Allows authenticated builders/professionals (`requireRole("builder", "professional")`) to submit a new commercial quote with a positive `amount`.
  * `PUT /api/quotes/:id` (`Lines 179–292`): Transitions a quote to `"accepted"`, `"rejected"`, or `"withdrawn"` after enforcing terminal-state immutability, duplicate-acceptance prevention, role/ownership authorization, and transactional/compensating project creation.
* **4. Input Parameters**:
  * `GET /`: `req.query.requestId`, `req.user`.
  * `POST /`: `req.body` (`{ requestId, homeownerId, homeownerName, title, amount, timeline, description, notes }`), `req.user`.
  * `PUT /:id`: `req.params.id`, `req.body.status`, `req.user`.
* **5. Return Value / Response**: `200 OK` (GET/PUT), `201 Created` (POST), or `400` / `401` / `403` / `404` / `500` / `503`.
* **6. Internal Execution Flow of `PUT /api/quotes/:id` (`Lines 179–292`)**:
  * `Lines 181–188`: Validates `status` is one of `["accepted", "rejected", "withdrawn"]` (`400`).
  * `Lines 190–197`: Checks `isDatabaseConnected()` (`503`) and loads `const quote = await Quote.findById(req.params.id)` (`404`).
  * `Lines 200–205`: Terminal state check: if `["rejected", "withdrawn"].includes(quote.status)`, returns `400` (`"Closed quotes cannot be modified."`).
  * `Lines 207–223`: If `quote.status === "accepted"`, blocks transitioning to any non-accepted status (`400`), and queries `await Project.findOne({ quoteId: quote._id })`—if an active project already exists, returns `400` (`"Quote has already been accepted and project is already active."`).
  * `Lines 227–243`: Ownership checks:
    * If `status === "accepted" || status === "rejected"`, requires `quote.homeownerId === userId` (`403` otherwise).
    * If `status === "withdrawn"`, requires `quote.providerId === userId` (`403` otherwise).
  * `Lines 245–252`: If `status !== "accepted"` (i.e., `"rejected"` or `"withdrawn"`), saves `quote.status = status` directly and returns `200 OK`.
  * `Lines 255–288`: For `status === "accepted"`, checks `useTxn = supportsTransactions()`, starts a Mongoose session/transaction if supported, calls `await processQuoteAcceptance(quote, { ProjectModel: Project, session, useTransaction: useTxn })`, commits (or aborts on error), and returns `{ success: true, data: result.quote, project: result.project }`.
* **7. Conditions & Validations**: Role scoping, positive amount check, transition whitelist check, terminal state guard, duplicate project check, recipient vs issuer ownership check.
* **8. Database Operations**: `Quote.find()`, `Quote.create()`, `Quote.findById()`, `Project.findOne()`, `quote.save()`, `mongoose.startSession()`.
* **9. Middleware / Functions Called**: `requireAuth`, `requireRole("builder", "professional")`, `isDatabaseConnected()`, `supportsTransactions()`, `processQuoteAcceptance()`.
* **10. Error Handling**: Transaction `abortTransaction()` + `endSession()` in `catch (procErr)` returning `500`, outer `try/catch` calling `next(error)`.
* **11. Syllabus Concept Demonstrated**: RBAC + Resource ownership authorization, State machine immutability, Multi-document transactions.
* **12. Likely Viva Question & Answer**:
  * **Q**: *In `POST /api/quotes` (Lines 158–160), why are `providerId`, `providerName`, and `providerRole` taken from `req.user` instead of `req.body`?*
  * **A**: Taking provider identity from `req.body` would allow a malicious builder to spoof another builder's ID or name when submitting a quote. Reading `req.user.id`, `req.user.name`, and `req.user.role` from the cryptographically verified JWT guarantees non-repudiation.

```javascript
// server/routes/quoteRoutes.js (Lines 142–292 — Key Excerpts)
router.post("/", requireAuth, requireRole("builder", "professional"), async (req, res, next) => {
  try {
    const { requestId, homeownerId, homeownerName, title, amount, timeline, description, notes } = req.body;

    if (!requestId || amount === undefined || amount === null || isNaN(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, error: "Valid request ID and positive quoted amount are required." });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const quote = await Quote.create({
      requestId,
      homeownerId: homeownerId || "homeowner_01",
      homeownerName: homeownerName || "Client",
      providerId: req.user.id,
      providerName: req.user.name,
      providerRole: req.user.role,
      title: title || "Commercial Quotation",
      amount: Number(amount),
      timeline: timeline || "3 Months",
      description: description || "",
      notes: notes || "",
      status: "sent"
    });

    res.status(201).json({
      success: true,
      data: quote
    });
  } catch (error) {
    next(error);
  }
});
```

---

## 5.9 Construction Project & Stage Progression Functions (`server/routes/projectRoutes.js`)

### Function 32: `validateStageTransition(currentStage, newStage)`
* **1. Exact File Path**: `server/routes/projectRoutes.js` (`Lines 24–69`)
* **2. Exact Function Name**: `validateStageTransition`
* **3. Function Purpose**: Pure validation function enforcing the 6-stage sequential construction state machine (`Inception` -> `Civil Foundation` -> `Structural Framing` -> `MEP Installation` -> `Finishing` -> `Handover`). Blocks unknown stage names, blocks modifications after `"Handover"`, blocks backward regressions, blocks same-stage re-submissions, and blocks stage skipping.
* **4. Input Parameters**:
  * `currentStage` (`string`) — The project's current `stage` stored in MongoDB.
  * `newStage` (`string`) — The target `stage` requested by the client.
* **5. Return Value / Response**: `{ valid: boolean, error?: string, isCompleted?: boolean }`.
* **6. Internal Execution Flow (Line by Line)**:
  * `Lines 25–30`: Checks `if (!newStage || !ALLOWED_STAGES.includes(newStage))`; returns `{ valid: false, error: "Invalid project stage..." }`.
  * `Lines 32–37`: Checks `if (currentStage === "Handover")`; returns `{ valid: false, error: "Cannot alter stage of a completed project that has reached Handover." }`.
  * `Lines 39–40`: Computes array indices `currentIdx = ALLOWED_STAGES.indexOf(currentStage)` and `targetIdx = ALLOWED_STAGES.indexOf(newStage)`.
  * `Lines 43–48`: If `targetIdx < currentIdx`, returns `{ valid: false, error: "Invalid stage regression: cannot move backward..." }`.
  * `Lines 50–55`: If `targetIdx === currentIdx`, returns `{ valid: false, error: "Project is already at stage..." }`.
  * `Lines 57–62`: If `targetIdx > currentIdx + 1`, returns `{ valid: false, error: "Invalid stage progression: cannot skip stages..." }`.
  * `Lines 65–68`: Returns `{ valid: true, isCompleted: newStage === "Handover" }`.
* **7. Conditions & Validations**: 5 state-machine transition rules.
* **8. Database Operations**: None (pure synchronous function, directly unit-tested in `server/test-backend.js` `Lines 768–815`).
* **9. Middleware / Functions Called**: `Array.prototype.includes`, `Array.prototype.indexOf`, `Array.prototype.join`.
* **10. Error Handling**: Returns structured `{ valid: false, error }` object.
* **11. Syllabus Concept Demonstrated**: Deterministic Finite State Machine (DFSM) validation and server-side business rule enforcement.
* **12. Likely Viva Question & Answer**:
  * **Q**: *How does `validateStageTransition` mathematically prevent both skipping stages and moving backward?*
  * **A**: By mapping the 6 ordered stages in `ALLOWED_STAGES` to indices `0` through `5`, any transition where `targetIdx < currentIdx` is caught as a backward regression, `targetIdx === currentIdx` is caught as a duplicate no-op, and `targetIdx > currentIdx + 1` is caught as a stage skip. Thus, the only valid transition from index $i$ is strictly $i + 1$.

```javascript
// server/routes/projectRoutes.js (Lines 9–69)
export const ALLOWED_STAGES = [
  "Inception",
  "Civil Foundation",
  "Structural Framing",
  "MEP Installation",
  "Finishing",
  "Handover"
];

export function validateStageTransition(currentStage, newStage) {
  if (!newStage || !ALLOWED_STAGES.includes(newStage)) {
    return {
      valid: false,
      error: `Invalid project stage: "${newStage}". Permitted stages are: ${ALLOWED_STAGES.join(", ")}.`
    };
  }

  if (currentStage === "Handover") {
    return {
      valid: false,
      error: "Cannot alter stage of a completed project that has reached Handover."
    };
  }

  const currentIdx = ALLOWED_STAGES.indexOf(currentStage);
  const targetIdx = ALLOWED_STAGES.indexOf(newStage);

  if (currentIdx !== -1) {
    if (targetIdx < currentIdx) {
      return {
        valid: false,
        error: `Invalid stage regression: cannot move backward from "${currentStage}" to "${newStage}".`
      };
    }

    if (targetIdx === currentIdx) {
      return {
        valid: false,
        error: `Project is already at stage "${currentStage}". Stages must advance sequentially.`
      };
    }

    if (targetIdx > currentIdx + 1) {
      return {
        valid: false,
        error: `Invalid stage progression: cannot skip stages from "${currentStage}" to "${newStage}". Stages must advance sequentially.`
      };
    }
  }

  return {
    valid: true,
    isCompleted: newStage === "Handover"
  };
}
```

---

### Function 33 & 34: `GET /api/projects`, `GET /api/projects/:id`, & `PUT /api/projects/:id/stage`
* **1. Exact File Path**: `server/routes/projectRoutes.js` (`Lines 72–185`)
* **2. Exact Function Names**: Route handlers for `router.get("/", requireAuth, ...)`, `router.get("/:id", requireAuth, ...)`, and `router.put("/:id/stage", requireAuth, ...)`
* **3. Function Purpose**:
  * `GET /api/projects` (`Lines 72–102`): Lists projects where the authenticated caller is either the `homeownerId` (if role is `"homeowner"`) or `providerId` (if role is `"builder"` or `"professional"`).
  * `GET /api/projects/:id` (`Lines 105–131`): Fetches a single project by ID and verifies that `req.user.id` matches either `project.homeownerId` or `project.providerId` (`403` otherwise).
  * `PUT /api/projects/:id/stage` (`Lines 134–185`): Advances a project's construction stage after verifying participant authorization and calling `validateStageTransition(project.stage, stage)`. Sets `project.status = "completed"` when `"Handover"` is reached.
* **4. Input Parameters**: `req.params.id`, `req.body.stage` (for PUT), `req.user` (`{ id, role }`).
* **5. Return Value / Response**: HTTP `200 OK` `{ success: true, data: project }`, or `400` / `401` / `403` / `404` / `503`.
* **6. Internal Execution Flow of `PUT /api/projects/:id/stage` (`Lines 134–185`)**:
  * `Lines 136–142`: Checks `!stage || !ALLOWED_STAGES.includes(stage)` (`400`).
  * `Lines 144–151`: Checks `isDatabaseConnected()` (`503`) and loads `const project = await Project.findById(req.params.id)` (`404`).
  * `Lines 153–160`: Participant check: `if (project.providerId !== userId && project.homeownerId !== userId)` returns HTTP `403 Forbidden`.
  * `Lines 163–169`: Calls `const transitionCheck = validateStageTransition(project.stage, stage)`. If `!transitionCheck.valid`, returns HTTP `400` with `transitionCheck.error`.
  * `Lines 171–176`: Updates `project.stage = stage`, sets `if (transitionCheck.isCompleted) project.status = "completed"`, and awaits `project.save()`.
  * `Lines 178–181`: Returns HTTP `200 OK` with the updated project.
* **7. Conditions & Validations**: Stage whitelist check, DB check, project existence check, participant ownership check, sequential transition check.
* **8. Database Operations**: `Project.find(query).sort({ createdAt: -1 })`, `Project.findById(req.params.id)`, `project.save()`.
* **9. Middleware / Functions Called**: `requireAuth`, `isDatabaseConnected()`, `validateStageTransition()`.
* **10. Error Handling**: `try/catch` -> `next(error)`.
* **11. Syllabus Concept Demonstrated**: Participant-level authorization, sequential state persistence, automatic status completion on terminal stage.
* **12. Likely Viva Question & Answer**:
  * **Q**: *Who is authorized to advance a project stage in `PUT /api/projects/:id/stage`?*
  * **A**: Line 155 checks `if (project.providerId !== userId && project.homeownerId !== userId)`. Only the assigned provider (`providerId`) or the project's homeowner (`homeownerId`) can view or advance the project; any other authenticated user receives `403 Forbidden`.

```javascript
// server/routes/projectRoutes.js (Lines 134–185)
router.put("/:id/stage", requireAuth, async (req, res, next) => {
  try {
    const { stage } = req.body;
    if (!stage || !ALLOWED_STAGES.includes(stage)) {
      return res.status(400).json({
        success: false,
        error: `Invalid project stage: "${stage}". Permitted stages are: ${ALLOWED_STAGES.join(", ")}.`
      });
    }

    if (!isDatabaseConnected()) {
      return res.status(503).json({ success: false, error: "Database offline." });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: "Project not found." });
    }

    const userId = req.user.id;
    // Authorization: User must be an active participant (assigned provider or homeowner)
    if (project.providerId !== userId && project.homeownerId !== userId) {
      return res.status(403).json({
        success: false,
        error: "Access denied. You are not a participant in this project."
      });
    }

    // Server-side stage validation: sequential progression, no regressions, Handover terminal
    const transitionCheck = validateStageTransition(project.stage, stage);
    if (!transitionCheck.valid) {
      return res.status(400).json({
        success: false,
        error: transitionCheck.error
      });
    }

    project.stage = stage;
    if (transitionCheck.isCompleted) {
      project.status = "completed";
    }

    await project.save();

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    next(error);
  }
});
```

---

## 5.10 Frontend-to-Backend Connector Functions (`src/services/`)

### Function 35: `apiClient` Request Interceptor, `normalizeApiError(error)` & `loginUser()`
* **1. Exact File Paths**:
  * `src/services/apiClient.js` (`Lines 10–30` and `Lines 36–102`)
  * `src/services/authService.js` (`Lines 56–131`)
* **2. Exact Function Names**: `setAuthToken(token)`, `apiClient.interceptors.request.use(...)`, `normalizeApiError(error)`, and `loginUser({ email, password, role })`
* **3. Function Purpose**:
  * `setAuthToken` & Request Interceptor: Stores the active JWT in module memory (`authToken`) and automatically injects `Authorization: Bearer ${authToken}` into every outgoing Axios request.
  * `normalizeApiError(error)`: Classifies any Axios failure into cancellation (`AbortError`), 10-second timeout (`ECONNABORTED` -> `408`), network unreachable (`!error.response`), or HTTP status error (`404`, `500`, `503`).
  * `loginUser({ email, password, role })`: Calls `POST /api/auth/login`. If the backend returns `400`/`401`/`403`/`409`, rethrows immediately. If the backend/database is offline (`503` or network error), enforces a **strict fail-closed demo fallback policy**: blocks all fallback in production (`NODE_ENV === "production"`), blocks non-demo emails, requires `password === "Password@123"`, and returns `{ ...knownDemo, isDemoFallback: true, token: null }` while calling `setAuthToken(null)`.
* **4. Input Parameters**: `token` (`string|null`), `error` (`Error|AxiosError`), `{ email, password, role }` (`Object`).
* **5. Return Value / Response**: Normalized error object from `normalizeApiError`; authenticated user session (with `token` or `isDemoFallback: true, token: null`) from `loginUser`.
* **6. Conditions & Validations**: Client-side email/password/role validation (`Lines 61–67`), HTTP status discrimination (`[400, 401, 403, 409]`), production guard (`Lines 96–101`), `DEMO_USERS` whitelist check (`Lines 104–111`), `DEMO_PASSWORD` check (`Lines 114–116`).
* **7. Database Operations**: Calls `POST /api/auth/login` over HTTP.
* **8. Middleware / Functions Called**: `apiClient.post()`, `setAuthToken()`, `normalizeApiError()`.
* **9. Error Handling**: Rethrows server errors (`400`/`401`/`403`/`409`) verbatim; fails closed for unknown users when offline.
* **10. Syllabus Concept Demonstrated**: Client-server JWT transport, Axios interceptors, and fail-closed offline fallback design.
* **11. Likely Viva Question & Answer**:
  * **Q**: *When a user logs in via the offline demo fallback in `authService.js`, why is `token` set to `null` and `isDemoFallback` set to `true`?*
  * **A**: Because the client never holds the server's `JWT_SECRET` and cannot mint a valid JWT. By setting `token: null` and `isDemoFallback: true`, `CraftiqueContext.jsx` (`Lines 179, 232, 265`) knows the session is a local UI preview only and skips making unauthenticated backend calls to `/api/quotes` and `/api/projects`.

```javascript
// src/services/apiClient.js (Lines 10–30)
let authToken = null;

export function setAuthToken(token) {
  authToken = token;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json"
  }
});

// Automatically inject Bearer token into outgoing API requests
apiClient.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});
```

# 6. Complete End-to-End CRAFTIQUE Backend Workflows (A through H)

Every core backend workflow is traced below from the frontend caller through the Express middleware pipeline, validation rules, Mongoose operations, and HTTP response.

---

## Workflow A: User Registration
**Path**: `Frontend SignupPage.jsx` -> `CraftiqueContext.signup()` -> `authService.registerUser()` -> `POST /api/auth/register` -> `bcrypt.hash()` -> `User.create()` -> `jwt.sign()` -> `HTTP 201 Created`

```mermaid
flowchart TD
    A["1. User submits SignupPage.jsx form\n{ name, email, password, confirmPassword, role, termsAccepted }"] --> B["2. CraftiqueContext.signup() -> authService.registerUser()\nsrc/services/authService.js (Lines 140-184)\nClient pre-checks: name>=2, emailRegex, password>=6, match, VALID_ROLES, termsAccepted"]
    B --> C["3. apiClient.post('/auth/register', payload)\nsrc/services/apiClient.js (Lines 15-30)"]
    C --> D["4. Express Pipeline: cors() -> express.json() -> Security Headers\nserver/index.js (Lines 22-47, 61)"]
    D --> E["5. Route Handler: router.post('/register')\nserver/routes/authRoutes.js (Lines 61-123)\nServer checks: name>=2, email regex, password>=6, password===confirmPassword, role enum"]
    E -->|Validation Fails| E1["Return HTTP 400 Bad Request"]
    E -->|Valid Input| F{"6. isDatabaseConnected()\nserver/config/db.js (Line 79)"}
    F -->|False (readyState !== 1)| F1["Return HTTP 503 Service Unavailable\n(Fail-Closed Mode)"]
    F -->|True (Connected)| G{"7. User.findOne({ email: trimmedEmail })\nauthRoutes.js (Line 89)"}
    G -->|Existing User Found| G1["Return HTTP 409 Conflict\n'An account with this email address already exists.'"]
    G -->|Not Found| H["8. Password Hashing\nconst passwordHash = await bcrypt.hash(password, 10)\nauthRoutes.js (Line 94)"]
    H --> I["9. Persist User Document\nconst user = await User.create({ name, email, passwordHash, role, location })\nauthRoutes.js (Lines 95-101) & server/models/User.js"]
    I --> J["10. Sign JWT (7d Expiry)\njwt.sign({ id: user._id, email, role, name }, config.jwtSecret, { expiresIn: '7d' })\nauthRoutes.js (Lines 103-107)"]
    J --> K["11. Return HTTP 201 Created\n{ success: true, user: { id, name, email, role, location, token } }\nClient calls setAuthToken(user.token)"]
```

* **Exact Files & Functions Involved**:
  1. `src/context/CraftiqueContext.jsx`: `signup` (`Lines 77–90`)
  2. `src/services/authService.js`: `registerUser` (`Lines 140–184`), `isValidEmail` (`Lines 39–43`)
  3. `src/services/apiClient.js`: `apiClient.post` (`Lines 15–22`), `setAuthToken` (`Lines 10–12`)
  4. `server/routes/authRoutes.js`: `router.post("/register")` (`Lines 61–123`)
  5. `server/config/db.js`: `isDatabaseConnected` (`Lines 79–81`)
  6. `server/models/User.js`: `User` model (`Lines 4–60`)

---

## Workflow B: User Login (Including Offline Demo Fallback Policy)
**Path**: `Frontend LoginPage.jsx` -> `CraftiqueContext.login()` -> `authService.loginUser()` -> `POST /api/auth/login` -> `User.findOne()` -> `user.comparePassword()` -> Role Verification -> `jwt.sign()` -> `HTTP 200 OK`

```mermaid
flowchart TD
    A["1. User submits LoginPage.jsx\n{ email, password, role }"] --> B["2. CraftiqueContext.login() -> authService.loginUser()\nsrc/services/authService.js (Lines 56-131)"]
    B --> C["3. apiClient.post('/auth/login', { email, password, role })\nserver/routes/authRoutes.js (Lines 126-180)"]
    C --> D{"4. Check !email || !password\n(Line 130)"}
    D -->|Missing| D1["Return HTTP 400 Bad Request"]
    D -->|Present| E{"5. isDatabaseConnected()\n(Line 134)"}
    E -->|False (503 Service Unavailable)| M{"5b. Client Fallback Policy\nauthService.js (Lines 95-130)\nIs NODE_ENV !== 'production'\nAND in DEMO_USERS\nAND password === 'Password@123'?"}
    M -->|No| M1["Throw Error (Fail-Closed)"]
    M -->|Yes| M2["setAuthToken(null)\nReturn { ...knownDemo, isDemoFallback: true, token: null }"]
    E -->|True (Connected)| F{"6. User.findOne({ email: trimmedEmail })\n(Line 142)"}
    F -->|User Not Found| F1["Return HTTP 401 Unauthorized\n'Invalid email or password credentials.'"]
    F -->|User Found| G{"7. user.comparePassword(password)\nUser.js (Line 48) -> bcrypt.compare()"}
    G -->|False (Mismatch)| F1
    G -->|True (Match)| H{"8. Role Portal Check\nrole && user.role !== role\n(Line 153)"}
    H -->|Role Mismatch| H1["Return HTTP 403 Forbidden\n'Account is registered as X, but attempted login as Y.'"]
    H -->|Role Matches| I["9. Sign JWT & Return HTTP 200 OK\njwt.sign({ id, email, role, name }, secret, { expiresIn: '7d' })\nClient stores token via setAuthToken(user.token)"]
```

* **Exact Files & Functions Involved**:
  1. `src/context/CraftiqueContext.jsx`: `login` (`Lines 62–75`)
  2. `src/services/authService.js`: `loginUser` (`Lines 56–131`)
  3. `server/routes/authRoutes.js`: `router.post("/login")` (`Lines 126–180`)
  4. `server/models/User.js`: `userSchema.methods.comparePassword` (`Lines 48–50`)

---

## Workflow C: Protected API Request
**Path**: `Axios Request Interceptor` -> `Authorization: Bearer <token>` -> `requireAuth` -> `jwt.verify()` -> `req.user` -> `requireRole` / Ownership Check -> Route Handler

```mermaid
flowchart TD
    A["1. Client calls protected endpoint via apiClient\ne.g. apiClient.get('/quotes') or apiClient.post('/quotes')"] --> B["2. Axios Request Interceptor\nsrc/services/apiClient.js (Lines 25-30)\nInjects config.headers.Authorization = 'Bearer ' + authToken"]
    B --> C["3. Express Authentication Middleware: requireAuth(req, res, next)\nserver/middleware/auth.js (Lines 4-32)"]
    C --> D{"4. Does req.headers.authorization\nexist & start with 'Bearer '?"}
    D -->|No| D1["Return HTTP 401 Unauthorized\n'Authentication required...'"]
    D -->|Yes| E["5. Extract token = authHeader.split(' ')[1]\nCall jwt.verify(token, config.jwtSecret) (Line 17)"]
    E -->|TokenExpiredError| E1["Return HTTP 401 Unauthorized\n'Session expired. Please sign in again.'"]
    E -->|JsonWebTokenError| E2["Return HTTP 401 Unauthorized\n'Invalid authentication credentials.'"]
    E -->|Valid Signature & Not Expired| F["6. Populate Identity: req.user = decoded\n{ id, email, role, name }\nCall next() (Lines 18-19)"]
    F --> G{"7. Role / Ownership Guard\ne.g. requireRole('builder', 'professional')\nserver/middleware/roles.js (Lines 1-22)"}
    G -->|Role / Owner Unauthorized| G1["Return HTTP 403 Forbidden"]
    G -->|Authorized| H["8. Execute Route Handler Business Logic & Return Response"]
```

* **Exact Files & Functions Involved**:
  1. `src/services/apiClient.js`: `apiClient.interceptors.request.use` (`Lines 25–30`)
  2. `server/middleware/auth.js`: `requireAuth` (`Lines 4–32`)
  3. `server/middleware/roles.js`: `requireRole` (`Lines 1–22`)

---

## Workflow D: Construction Request Creation
**Path**: `RequestForm.jsx` -> `CraftiqueContext.addRequest()` -> `POST /api/requests` -> `requireAuth` -> `uploadAttachment.single("attachment")` -> Field Validation -> `validateFileSignature()` -> `isDatabaseConnected()` -> `RequestModel.create()` -> `HTTP 201 Created`

```mermaid
flowchart TD
    A["1. Homeowner submits RequestForm.jsx\nsrc/components/RequestForm.jsx (Lines 87-121)\nValidates title>=4, serviceType, location, budget>0, description>=15, file<=5MB"] --> B["2. CraftiqueContext.addRequest(newRequest, attachmentFile)\nsrc/context/CraftiqueContext.jsx (Lines 98-140)\nBuilds FormData (if file) or JSON body -> apiClient.post('/requests')"]
    B --> C["3. Middleware 1: requireAuth\nserver/middleware/auth.js (Lines 4-32)\nVerifies JWT and populates req.user"]
    C --> D["4. Middleware 2: uploadAttachment.single('attachment')\nserver/middleware/upload.js (Lines 30-67)\nChecks fileSize<=5MB (413), ext & MIME whitelist (400), writes doc_<ts>_<hex>.<ext>"]
    D --> E["5. Route Handler: POST /api/requests\nserver/routes/requestRoutes.js (Lines 125-211)\nValidates title>=4, serviceType, location, budget, description>=15"]
    E -->|Invalid Field| E1["cleanupUploadedFile() -> fs.unlinkSync(req.file.path)\nReturn HTTP 400 Bad Request"]
    E -->|Valid Fields| F{"6. If req.file exists:\nvalidateFileSignature(req.file.path, req.file.originalname)\nrequestRoutes.js (Lines 13-52, 158-167)"}
    F -->|Signature Mismatch| F1["cleanupUploadedFile()\nReturn HTTP 400 Bad Request"]
    F -->|Valid Signature or No File| G{"7. isDatabaseConnected()\n(Line 170)"}
    G -->|False| G1["cleanupUploadedFile()\nReturn HTTP 503 Service Unavailable"]
    G -->|True| H["8. RequestModel.create({\n  title, serviceType, location, budget, description,\n  status: 'Pending Review', createdBy: req.user.id,\n  creatorName: req.user.name, attachments\n}) (Lines 189-199)"]
    H --> I["9. Return HTTP 201 Created\n{ success: true, data: newRequest }\nContext prepends savedRequest to requests state"]
```

* **Exact Files & Functions Involved**:
  1. `src/components/RequestForm.jsx`: `validateForm` (`Lines 48–85`), `handleSubmit` (`Lines 87–121`)
  2. `src/context/CraftiqueContext.jsx`: `addRequest` (`Lines 98–140`)
  3. `server/middleware/auth.js`: `requireAuth` (`Lines 4–32`)
  4. `server/middleware/upload.js`: `uploadAttachment` (`Lines 61–67`)
  5. `server/routes/requestRoutes.js`: `validateFileSignature` (`Lines 13–52`), `router.post("/")` (`Lines 125–211`)
  6. `server/models/Request.js`: `RequestModel` (`Lines 15–83`)

---

## Workflow E: Quote Submission
**Path**: `QuoteSection.jsx` -> `CraftiqueContext.sendQuote()` -> `quoteService.submitQuote()` -> `POST /api/quotes` -> `requireAuth` -> `requireRole("builder", "professional")` -> Validation -> `Quote.create()` -> `HTTP 201 Created`

```mermaid
flowchart TD
    A["1. Builder/Professional submits QuoteSection.jsx form\nsrc/components/QuoteSection.jsx (Lines 42-82)\nSelects requestId, enters title, amount, timeline, description"] --> B["2. CraftiqueContext.sendQuote() -> quoteService.submitQuote()\nsrc/services/quoteService.js (Lines 44-72)\nValidates requestId & numericAmount > 0 -> apiClient.post('/quotes')"]
    B --> C["3. Middleware 1: requireAuth\nserver/middleware/auth.js (Lines 4-32)\nVerifies JWT -> populates req.user"]
    C --> D{"4. Middleware 2: requireRole('builder', 'professional')\nserver/middleware/roles.js (Lines 1-22)"}
    D -->|req.user.role === 'homeowner'| D1["Return HTTP 403 Forbidden\n'Access denied. This action requires: builder, professional.'"]
    D -->|Builder or Professional| E{"5. Route Handler: POST /api/quotes\nserver/routes/quoteRoutes.js (Lines 142-176)\nCheck requestId & Number(amount) > 0"}
    E -->|Invalid| E1["Return HTTP 400 Bad Request"]
    E -->|Valid| F{"6. isDatabaseConnected()\n(Line 150)"}
    F -->|False| F1["Return HTTP 503 Database offline"]
    F -->|True| G["7. Quote.create({\n  requestId, homeownerId, homeownerName,\n  providerId: req.user.id, providerName: req.user.name, providerRole: req.user.role,\n  title, amount: Number(amount), timeline, description, notes, status: 'sent'\n}) (Lines 154-167)"]
    G --> H["8. Return HTTP 201 Created\n{ success: true, data: quote }"]
```

* **Exact Files & Functions Involved**:
  1. `src/components/QuoteSection.jsx`: `handleCreateQuote` (`Lines 42–82`)
  2. `src/context/CraftiqueContext.jsx`: `sendQuote` (`Lines 198–208`)
  3. `src/services/quoteService.js`: `submitQuote` (`Lines 44–72`)
  4. `server/middleware/auth.js`: `requireAuth` (`Lines 4–32`)
  5. `server/middleware/roles.js`: `requireRole` (`Lines 1–22`)
  6. `server/routes/quoteRoutes.js`: `router.post("/")` (`Lines 142–176`)
  7. `server/models/Quote.js`: `Quote` (`Lines 3–71`)

---

## Workflow F: Quote Acceptance & Dual-Mode Project Initialization
**Path**: `QuoteSection.jsx` -> `changeQuoteStatus(quoteId, "accepted")` -> `PUT /api/quotes/:id` -> State & Ownership Validation -> `supportsTransactions()` -> `processQuoteAcceptance()` -> `HTTP 200 OK`

```mermaid
flowchart TD
    A["1. Homeowner clicks 'Accept Proposal' in QuoteSection.jsx\nhandleStatusChange(quote.id, 'accepted') (Lines 84-94)"] --> B["2. CraftiqueContext.changeQuoteStatus() -> quoteService.updateQuoteStatus()\nPUT /api/quotes/:id with { status: 'accepted' }"]
    B --> C["3. requireAuth -> Route Handler PUT /api/quotes/:id\nserver/routes/quoteRoutes.js (Lines 179-292)"]
    C --> D{"4. Validate Transition & Quote State\n(Lines 182-223)"}
    D -->|Quote not found| D1["HTTP 404 Not Found"]
    D -->|quote.status in ['rejected','withdrawn']| D2["HTTP 400 Closed quotes cannot be modified"]
    D -->|Already accepted & Project exists| D3["HTTP 400 Project already active"]
    D -->|Valid| E{"5. Ownership Verification\nquote.homeownerId === req.user.id?\n(Line 229)"}
    E -->|No| E1["Return HTTP 403 Forbidden\n'Only the recipient homeowner can accept or reject'"]
    E -->|Yes| F{"6. supportsTransactions()\nquoteRoutes.js (Lines 15-22, 255)"}
    F -->|True: ReplicaSet / Sharded| G["7A. Transactional Path (Lines 38-61, 258-283)\nsession.startTransaction()\n1. quote.status='accepted'; quote.save({ session })\n2. Project.create([{ quoteId: quote._id, stage: 'Inception', status: 'active' }], { session })\nsession.commitTransaction() (or abortTransaction() on error)"]
    F -->|False: Standalone| H["7B. Compensating Path (Lines 63-101)\n1. Project.create({ quoteId: quote._id, stage: 'Inception', status: 'active' })\n   (If fails -> abort before changing quote.status!)\n2. quote.status='accepted'; quote.save()\n   (If fails -> Project.findByIdAndDelete(project._id) rollback!)"]
    G --> I["8. Return HTTP 200 OK\n{ success: true, data: quote, project }\nClient refreshes projects list via fetchProjects()"]
    H --> I
```

* **Exact Files & Functions Involved**:
  1. `src/components/QuoteSection.jsx`: `handleStatusChange` (`Lines 84–94`)
  2. `src/context/CraftiqueContext.jsx`: `changeQuoteStatus` (`Lines 210–226`)
  3. `src/services/quoteService.js`: `updateQuoteStatus` (`Lines 84–104`)
  4. `server/routes/quoteRoutes.js`: `supportsTransactions` (`Lines 15–22`), `processQuoteAcceptance` (`Lines 31–102`), `router.put("/:id")` (`Lines 179–292`)
  5. `server/models/Quote.js` & `server/models/Project.js`

---

## Workflow G: Project Stage Update
**Path**: `ProjectSection.jsx` -> `advanceProject(projectId, nextStage)` -> `PUT /api/projects/:id/stage` -> `requireAuth` -> Participant Check -> `validateStageTransition()` -> `project.save()` -> `HTTP 200 OK`

```mermaid
flowchart TD
    A["1. Participant clicks 'Advance -> <nextStage>' in ProjectSection.jsx\nsrc/components/ProjectSection.jsx (Lines 27-43)\nComputes nextStage = ALLOWED_STAGES[currentIdx + 1]"] --> B["2. CraftiqueContext.advanceProject() -> projectService.updateProjectStage()\nsrc/services/projectService.js (Lines 47-67)\nPUT /api/projects/:id/stage with { stage: nextStage }"]
    B --> C["3. requireAuth -> Route Handler PUT /api/projects/:id/stage\nserver/routes/projectRoutes.js (Lines 134-185)"]
    C --> D{"4. Load Project & Verify Participant\nproject.providerId === userId || project.homeownerId === userId\n(Lines 148-160)"}
    D -->|Project Missing| D1["Return HTTP 404 Not Found"]
    D -->|Not a Participant| D2["Return HTTP 403 Forbidden\n'You are not a participant in this project.'"]
    D -->|Authorized Participant| E{"5. validateStageTransition(project.stage, stage)\nprojectRoutes.js (Lines 24-69)"}
    E -->|currentStage === 'Handover'| E1["HTTP 400 Cannot alter completed Handover project"]
    E -->|targetIdx < currentIdx| E2["HTTP 400 Invalid stage regression (backward)"]
    E -->|targetIdx === currentIdx| E3["HTTP 400 Already at stage"]
    E -->|targetIdx > currentIdx + 1| E4["HTTP 400 Cannot skip stages"]
    E -->|targetIdx === currentIdx + 1 (Valid)| F["6. Persist Stage & Completion Status (Lines 171-176)\nproject.stage = stage;\nif (stage === 'Handover') project.status = 'completed';\nawait project.save();"]
    F --> G["7. Return HTTP 200 OK\n{ success: true, data: project }"]
```

* **Exact Files & Functions Involved**:
  1. `src/components/ProjectSection.jsx`: `handleAdvanceStage` (`Lines 27–43`)
  2. `src/context/CraftiqueContext.jsx`: `advanceProject` (`Lines 251–261`)
  3. `src/services/projectService.js`: `updateProjectStage` (`Lines 47–67`)
  4. `server/routes/projectRoutes.js`: `ALLOWED_STAGES` (`Lines 9–16`), `validateStageTransition` (`Lines 24–69`), `router.put("/:id/stage")` (`Lines 134–185`)
  5. `server/models/Project.js`: `Project` (`Lines 3–56`)

---

## Workflow H: File Upload and Protected Download
**Path (Upload)**: `RequestForm.jsx` -> `FormData` -> `POST /api/requests` -> `uploadAttachment.single("attachment")` -> `validateFileSignature()` -> `./server/uploads/doc_<ts>_<hex>.<ext>` -> `Request.attachments`
**Path (Download)**: `RequestItem.jsx` -> `GET /api/requests/:id/attachment/:filename` (`responseType: "blob"`) -> `requireAuth` -> 5-Step Security Gate -> `res.sendFile()` -> Browser `Blob` & `URL.createObjectURL()` -> `URL.revokeObjectURL()`

```mermaid
flowchart TD
    subgraph UPLOAD ["PART 1: MULTIPART FILE UPLOAD & VALIDATION"]
        U1["1. User selects file in RequestForm.jsx\nClient checks attachment.size <= 5,242,880 bytes (5 MB)"] --> U2["2. CraftiqueContext.addRequest() builds FormData\nAppends title, serviceType, location, budget, description, attachment"]
        U2 --> U3["3. POST /api/requests -> requireAuth -> uploadAttachment.single('attachment')\nMulter checks limits.fileSize (413) & fileFilter MIME/ext whitelist (400)\nWrites to ./server/uploads/doc_<Date.now()>_<randomHex16bytes>.<ext>"]
        U3 --> U4["4. validateFileSignature(req.file.path, req.file.originalname)\nReads first 12 bytes via fs.readSync to verify %PDF-, PNG, JPEG, or RIFF/WEBP header\nIf invalid -> fs.unlinkSync(req.file.path) & return HTTP 400"]
        U4 --> U5["5. Saves metadata in RequestModel.attachments subdocument array"]
    end
    subgraph DOWNLOAD ["PART 2: PROTECTED FILE DOWNLOAD"]
        D1["6. User clicks attachment button in RequestItem.jsx (Lines 31-69)\napiClient.get('/requests/:id/attachment/:filename', { responseType: 'blob' })"] --> D2["7. GET /api/requests/:id/attachment/:filename\nserver/routes/requestRoutes.js (Lines 302-356) -> requireAuth"]
        D2 --> D3["8. Five Security Gates:\nGate 1: Reject '..', '/', '\\' in filename (400)\nGate 2: Load RequestModel.findById(req.params.id) (404)\nGate 3: Verify isOwner OR role in ['builder','professional'] (403)\nGate 4: Verify safeFilename exists in request.attachments[] (404)\nGate 5: Verify filePath.startsWith(uploadDirectory) & fs.existsSync (404)"]
        D3 --> D4["9. Server streams binary file via res.sendFile(filePath)"]
        D4 --> D5["10. Client creates new Blob([response.data]),\nwindow.URL.createObjectURL(blob), clicks hidden <a> with download=originalName,\nand calls window.URL.revokeObjectURL(downloadUrl)"]
    end
```

* **Exact Files & Functions Involved**:
  1. `server/middleware/upload.js`: `storage`, `fileFilter`, `uploadAttachment` (`Lines 30–67`)
  2. `server/routes/requestRoutes.js`: `validateFileSignature` (`Lines 13–52`), `router.post("/")` (`Lines 125–211`), `router.get("/:id/attachment/:filename")` (`Lines 302–356`)
  3. `src/components/RequestItem.jsx`: `handleDownloadAttachment` (`Lines 31–69`)

---

# 7. Database Relationship Diagrams (ER Diagram & Schema Reference)

## 7.1 Entity-Relationship (ER) Diagram of CRAFTIQUE Mongoose Models
```mermaid
erDiagram
    USER ||--o{ REQUEST : "creates (createdBy ObjectId)"
    USER ||--o{ QUOTE : "receives as homeownerId or issues as providerId"
    USER ||--o{ PROJECT : "participates as homeownerId or providerId"
    REQUEST ||--o{ ATTACHMENT_SUBDOC : "embeds (attachments[])"
    REQUEST ||--o{ QUOTE : "receives bids (requestId ObjectId)"
    REQUEST ||--o{ PROJECT : "originates (requestId ObjectId)"
    QUOTE ||--o| PROJECT : "initializes 1:1 (quoteId unique sparse ObjectId)"

    USER {
        ObjectId _id PK
        String name "required, trim, minlength: 2"
        String email "required, unique: true, lowercase, regex"
        String passwordHash "required (stripped by toJSON)"
        String role "enum: homeowner | builder | professional"
        String location "default: Chandigarh"
        String companyName "optional, trim"
        Date createdAt "timestamps: true"
        Date updatedAt "timestamps: true"
    }

    REQUEST {
        ObjectId _id PK
        String title "required, trim, minlength: 4"
        String serviceType "required, trim"
        String location "required, trim"
        String budget "required, trim"
        String description "required, trim, minlength: 15"
        String status "enum: Pending Review | Under Evaluation | Scope Approved"
        ObjectId createdBy FK "ref: User"
        String creatorName "default: Homeowner"
        Array attachments "Embedded [attachmentSchema]"
        Date createdAt "timestamps: true + virtual formattedCreatedAt"
        Date updatedAt "timestamps: true"
    }

    ATTACHMENT_SUBDOC {
        String filename "required (doc_<ts>_<hex>.<ext>)"
        String originalName "required"
        String mimeType "required"
        Number size "required (bytes <= 5242880)"
        String path "required"
        Date uploadedAt "default: Date.now (_id: false)"
    }

    QUOTE {
        ObjectId _id PK
        ObjectId requestId FK "ref: Request, required"
        String homeownerId "required"
        String homeownerName "default: Homeowner"
        String providerId "required (from req.user.id)"
        String providerName "required (from req.user.name)"
        String providerRole "enum: builder | professional, required"
        String title "required"
        Number amount "required, min: 0"
        String timeline "default: 3 Months"
        String description "default: ''"
        String notes "default: ''"
        String status "enum: sent | accepted | rejected | withdrawn"
        Date createdAt "timestamps: true"
        Date updatedAt "timestamps: true"
    }

    PROJECT {
        ObjectId _id PK
        String title "required, trim"
        ObjectId requestId FK "ref: Request"
        ObjectId quoteId FK "ref: Quote, unique: true, sparse: true"
        String homeownerId "required"
        String providerId "required"
        String location "default: Chandigarh"
        String stage "enum: Inception..Handover (6 stages)"
        String status "enum: active | completed | paused"
        Date createdAt "timestamps: true"
        Date updatedAt "timestamps: true"
    }
```

## 7.2 Complete Schema Field, Validation & Index Matrix

| Model & Collection | File Path | Field Name | BSON / Mongoose Type | Constraints / Defaults / Indexes |
| :--- | :--- | :--- | :--- | :--- |
| **`User`** (`users`) | `server/models/User.js` | `name` | `String` | `required: true`, `trim: true`, `minlength: 2` |
| | | `email` | `String` | `required: true`, **`unique: true` (Unique Index)**, `trim: true`, `lowercase: true`, `match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/` |
| | | `passwordHash` | `String` | `required: true` (Removed automatically in `toJSON()`) |
| | | `role` | `String` | `required: true`, `enum: ["homeowner", "builder", "professional"]` |
| | | `location` | `String` | `trim: true`, `default: "Chandigarh"` |
| | | `companyName` | `String` | `trim: true` (optional) |
| **`RequestModel`** (`requests`) | `server/models/Request.js` | `title` | `String` | `required: true`, `trim: true`, `minlength: 4` |
| | | `serviceType` | `String` | `required: true`, `trim: true` |
| | | `location` | `String` | `required: true`, `trim: true` |
| | | `budget` | `String` | `required: true`, `trim: true` |
| | | `description` | `String` | `required: true`, `trim: true`, `minlength: 15` |
| | | `status` | `String` | `enum: ["Pending Review", "Under Evaluation", "Scope Approved"]`, `default: "Pending Review"` |
| | | `createdBy` | `ObjectId` | `ref: "User"` |
| | | `creatorName` | `String` | `default: "Homeowner"` |
| | | `attachments` | `[attachmentSchema]` | Embedded subdocument array (`{ _id: false }`): `filename`, `originalName`, `mimeType`, `size`, `path`, `uploadedAt` |
| **`Quote`** (`quotes`) | `server/models/Quote.js` | `requestId` | `ObjectId` | `ref: "Request"`, `required: true` |
| | | `homeownerId` | `String` | `required: true` |
| | | `homeownerName` | `String` | `default: "Homeowner"` |
| | | `providerId` | `String` | `required: true` |
| | | `providerName` | `String` | `required: true` |
| | | `providerRole` | `String` | `enum: ["builder", "professional"]`, `required: true` |
| | | `title` | `String` | `required: true` |
| | | `amount` | `Number` | `required: true`, `min: 0` |
| | | `timeline` | `String` | `default: "3 Months"` |
| | | `description`, `notes` | `String` | `default: ""` |
| | | `status` | `String` | `enum: ["sent", "accepted", "rejected", "withdrawn"]`, `default: "sent"` |
| **`Project`** (`projects`) | `server/models/Project.js` | `title` | `String` | `required: true`, `trim: true` |
| | | `requestId` | `ObjectId` | `ref: "Request"` |
| | | `quoteId` | `ObjectId` | `ref: "Quote"`, **`unique: true`, `sparse: true` (Unique Sparse Index)** |
| | | `homeownerId` | `String` | `required: true` |
| | | `providerId` | `String` | `required: true` |
| | | `location` | `String` | `default: "Chandigarh"` |
| | | `stage` | `String` | `enum: ["Inception", "Civil Foundation", "Structural Framing", "MEP Installation", "Finishing", "Handover"]`, `default: "Inception"` |
| | | `status` | `String` | `enum: ["active", "completed", "paused"]`, `default: "active"` |

---

# 8. High-Yield Code Snippets Index for Viva Demonstration

When asked by an examiner to *"Show me in your code where X is implemented"*, open these exact files and line numbers:

| Viva Topic / Examiner Prompt | Exact File to Open | Exact Lines | What to Point Out |
| :--- | :--- | :--- | :--- |
| **"Show me where the Express server starts and mounts middleware."** | `server/index.js` | `Lines 19–80` | `const app = express()`, `cors()`, `express.json()`, security headers, `/api/health`, `app.use("/api/...", ...)`, `notFoundHandler`, `errorHandler`, `app.listen()`. |
| **"Show me how you connect to MongoDB and handle missing credentials."** | `server/config/db.js` | `Lines 27–81` | `isPlaceholderUri(uri)`, `connectDB()` with `maxPoolSize: 10`, and `isDatabaseConnected()` checking `mongoose.connection.readyState === 1`. |
| **"Show me where passwords are hashed and verified."** | `server/routes/authRoutes.js` & `server/models/User.js` | `authRoutes.js:94, 148` & `User.js:48–58` | `await bcrypt.hash(password, 10)` during registration; `userSchema.methods.comparePassword` calling `bcrypt.compare()`; `toJSON()` deleting `passwordHash`. |
| **"Show me how JWT tokens are created and verified."** | `server/routes/authRoutes.js` & `server/middleware/auth.js` | `authRoutes.js:103–107` & `auth.js:4–32` | `jwt.sign({ id, email, role, name }, config.jwtSecret, { expiresIn: "7d" })` and `requireAuth` calling `jwt.verify(token, config.jwtSecret)`. |
| **"Show me Role-Based Access Control (RBAC)."** | `server/middleware/roles.js` & `server/routes/quoteRoutes.js` | `roles.js:1–22` & `quoteRoutes.js:142` | `requireRole(...allowedRoles)` returning `403 Forbidden`, applied as `requireRole("builder", "professional")` on `POST /api/quotes`. |
| **"Show me your Multer configuration and file upload security."** | `server/middleware/upload.js` & `server/routes/requestRoutes.js` | `upload.js:30–67` & `requestRoutes.js:13–52, 125–211` | `multer.diskStorage`, `crypto.randomBytes(16)`, 5 MB limit (`config.maxFileSizeBytes`), `fileFilter`, `uploadAttachment.single("attachment")`, and `validateFileSignature` reading 12 magic bytes. |
| **"Show me how file downloads are protected against Path Traversal."** | `server/routes/requestRoutes.js` | `Lines 302–356` | Rejecting `..`, `/`, `\`; checking `isOwner || isPermittedRole`; checking `request.attachments` membership; verifying `filePath.startsWith(uploadDirectory)` before `res.sendFile()`. |
| **"Show me how Quote Acceptance creates a Project safely."** | `server/routes/quoteRoutes.js` | `Lines 15–102, 255–288` | `supportsTransactions()`, `processQuoteAcceptance()`, ACID session transaction vs. non-transactional compensating `findByIdAndDelete` rollback. |
| **"Show me how Project Stages are validated."** | `server/routes/projectRoutes.js` | `Lines 9–69, 134–185` | `ALLOWED_STAGES` array and `validateStageTransition(currentStage, newStage)` enforcing `targetIdx === currentIdx + 1` and terminal `"Handover"`. |
| **"Show me centralized error handling in Express."** | `server/middleware/errorHandler.js` | `Lines 8–83` | 4-parameter `errorHandler(err, req, res, next)` handling `MulterError` (`413`), `CastError` (`400`), `ValidationError` (`400`), duplicate key `11000` (`409`), and JWT errors (`401`). |

---

# 9. Code Audit Findings, Discrepancies, & Security Considerations

## 9.1 Critical Audit Discrepancies Between Legacy `VIVA_GUIDE.md` and Actual Source Code
A rigorous code auditor checks whether existing project documentation matches the real code. Our audit uncovered **7 specific discrepancies** in the older `VIVA_GUIDE.md` file that you must know so you never state an outdated detail in your viva:

| # | Topic | Outdated Claim in `VIVA_GUIDE.md` | Actual Implementation in Source Code (Truth) |
| :---: | :--- | :--- | :--- |
| **1** | **Multer Upload Method** | Claimed `upload.array()` is used (Topic 3, Line 122). | Actually uses **`uploadAttachment.single("attachment")`** in `server/routes/requestRoutes.js` (`Line 125`), populating `req.file` (singular). |
| **2** | **Multer File Size Limit** | Claimed a `10MB` file size limit (Topic 5, Line 225). | Actually enforces a **5 MB limit (`5,242,880` bytes)** via `config.maxFileSizeBytes` in `server/config/env.js` (`Line 10`), `server/middleware/upload.js` (`Line 64`), and `errorHandler.js` (`Line 16`). (`10mb` is only for `express.json()` body parsing in `server/index.js` Line 38.) |
| **3** | **File Download Method** | Claimed `res.download(filePath)` is used (Topic 5, Line 241). | Actually calls **`res.sendFile(filePath)`** in `server/routes/requestRoutes.js` (`Line 352`). |
| **4** | **User Password Field & Hashing** | Claimed `User.js` has `password: { select: false }` and a Mongoose `pre("save")` hook (Topic 4, Lines 171, 200). | `server/models/User.js` (`Line 20`) defines **`passwordHash`** (not `password`), has **no `pre("save")` hook**, strips `passwordHash` via **`userSchema.methods.toJSON`** (`Lines 53–58`), and hashes passwords explicitly in `authRoutes.js` (`Lines 44, 94`) via `await bcrypt.hash(password, 10)`. |
| **5** | **Master Router File** | Claimed `server/routes/index.js` exists (Topic 3, Line 114). | There is **no `server/routes/index.js`**. All 5 route modules (`authRoutes`, `requestRoutes`, `providerRoutes`, `quoteRoutes`, `projectRoutes`) are mounted directly in **`server/index.js` (`Lines 61–65`)**. |
| **6** | **Axios Client Filename** | Claimed `src/services/api.js` (Topic 7, Line 324). | The actual file is **`src/services/apiClient.js`** (`Lines 1–104`), and it stores the token in module variable `authToken` via `setAuthToken(token)` rather than reading `localStorage` inside the interceptor. |
| **7** | **Default JWT Secret String** | Claimed fallback secret is `"craftique_jwt_dev_secret_key_2026"` (Topic 2, Line 81). | In `server/config/env.js` (`Lines 8, 24`), the actual fallback string is **`"craftique_default_dev_secret_2026"`**. |

## 9.2 Incomplete, Demo-Only, or Unverified Features (Honest Viva Disclosure)
1. **Unverified Live MongoDB Atlas Persistence**: `server/config/db.js` and all 4 Mongoose models are complete, but because `.env` contains the placeholder domain `craftique-cluster.mongodb.net`, `isPlaceholderUri()` disables live persistence and puts the server into fail-closed mode (`HTTP 503`).
2. **Static Provider Directory (`server/routes/providerRoutes.js`)**: Unlike Users, Requests, Quotes, and Projects, Providers do not have a Mongoose schema in `server/models/`. They are served from the static 6-element `INITIAL_PROVIDERS` array in `src/data/mockData.js`.
3. **Offline Demo Fallback Sessions (`src/services/authService.js`)**: When MongoDB is offline in development mode, logging in with one of the 3 `DEMO_USERS` and `"Password@123"` returns `{ isDemoFallback: true, token: null }`. Because `token` is `null`, demo fallback users cannot execute authenticated backend mutations (`POST /api/requests`, `POST /api/quotes`, `PUT /api/quotes/:id`, `PUT /api/projects/:id/stage`).
4. **Legacy Static MPA Scripts (`js/*.js`)**: The files `js/ui.js`, `js/auth.js`, `js/requests.js`, `js/quotes.js`, `js/projects.js`, and `js/app.js` power the static HTML portals (`homeowner/index.html`, `builder/index.html`, `professional/index.html`) using browser `localStorage`/`sessionStorage` only. The real Express backend is consumed by the React SPA (`src/`).

## 9.3 Common Errors & Security Defenses Summary
| Error / Attack Vector | HTTP Status | Where Handled | Technical Defense Mechanism |
| :--- | :---: | :--- | :--- |
| **File > 5 MB uploaded** | `413 Payload Too Large` | `upload.js:64` -> `errorHandler.js:13–18` | Multer aborts stream and throws `MulterError` (`LIMIT_FILE_SIZE`). |
| **Renamed `.exe` or spoofed MIME** | `400 Bad Request` | `upload.js:49–59` & `requestRoutes.js:13–52, 158–167` | Two-stage check: extension/MIME whitelist in Multer + 12-byte magic signature check (`validateFileSignature`) with immediate `fs.unlinkSync()`. |
| **Path Traversal (`../../.env`)** | `400` / `404` | `requestRoutes.js:305–308, 332–350` | Rejects `..`, `/`, `\`; strips path with `path.basename()`; checks `request.attachments` array; verifies `filePath.startsWith(uploadDirectory)`. |
| **Malformed MongoDB ObjectId** | `400 Bad Request` | `errorHandler.js:34–39` | Catches Mongoose `CastError` and returns sanitized message without stack trace leak. |
| **Duplicate Email or Duplicate Project `quoteId`** | `409 Conflict` | `authRoutes.js:90`, `Project.js:17`, `errorHandler.js:51–57` | Route-level pre-check + MongoDB unique index (`err.code === 11000`). |
| **Missing / Tampered / Expired JWT** | `401 Unauthorized` | `auth.js:7–31` & `errorHandler.js:59–71` | `jwt.verify()` cryptographic HMAC check and `exp` timestamp validation. |
| **Cross-User IDOR / Unauthorized Role** | `403 Forbidden` | `roles.js:13`, `requestRoutes.js:236, 268, 324`, `quoteRoutes.js:229, 238`, `projectRoutes.js:117, 155` | Strict comparison of document owner/participant IDs against `req.user.id` and role checks via `requireRole`. |
| **Database Offline / Unconfigured** | `503 Service Unavailable` | `db.js:27, 79` & all route files | Fail-closed `isDatabaseConnected()` check prevents silent data loss or fake persistence. |

---

# 10. Top 20 University Viva Questions & Detailed Model Answers

### Topic 1: Express.js
1. **Q: How is the Express application structured in CRAFTIQUE, and why did you split routes into separate files under `server/routes/`?**
   * **A**: In `server/index.js` (`Line 19`), we initialize `const app = express()`, register global middleware (`cors`, `express.json`, `express.urlencoded`, custom security headers), and mount 5 modular `express.Router()` instances under `/api/auth`, `/api/requests`, `/api/providers`, `/api/quotes`, and `/api/projects` (`Lines 61–65`). Splitting routes into domain files (`authRoutes.js`, `requestRoutes.js`, etc.) follows the Single Responsibility Principle, keeping route-specific helpers (like `validateFileSignature` in `requestRoutes.js` or `processQuoteAcceptance` in `quoteRoutes.js`) encapsulated and maintainable.
2. **Q: Explain the exact role of `next()` and `next(error)` in Express.**
   * **A**: Calling `next()` with no arguments passes control to the next middleware or route handler in the stack (e.g., `requireAuth` calling `next()` on Line 19 of `server/middleware/auth.js` after setting `req.user`). Calling `next(error)` with an argument skips all remaining normal middleware and route handlers and jumps directly to the 4-parameter error-handling middleware `errorHandler(err, req, res, next)` registered at Line 69 of `server/index.js`.
3. **Q: What is the difference between `req.params`, `req.query`, and `req.body` in your codebase?**
   * **A**:
     * `req.params` holds named URL path segments defined with a colon, such as `:id` and `:filename` in `GET /api/requests/:id/attachment/:filename` (`requestRoutes.js:305, 315`).
     * `req.query` holds URL query-string key-value pairs after `?`, such as `?status=Pending%20Review&serviceType=Architectural%20Design` in `GET /api/requests` (`requestRoutes.js:108`).
     * `req.body` holds the parsed payload from `POST` or `PUT` requests, populated by `express.json()` or Multer (e.g., `{ email, password, role }` in `POST /api/auth/login`, `authRoutes.js:128`).
4. **Q: Why must `app.use(notFoundHandler)` and `app.use(errorHandler)` be placed at the very bottom of `server/index.js` (Lines 68–69)?**
   * **A**: Express evaluates middleware and routes sequentially in the order they are registered. If `notFoundHandler` were placed before `app.use("/api/auth", authRoutes)`, every request would immediately return `404 Not Found` before reaching any API route. Similarly, `errorHandler` must be registered after all routes so it can catch errors forwarded via `next(error)` from any route above it.

### Topic 2: Node.js
5. **Q: How does Node.js handle concurrent users in CRAFTIQUE if JavaScript is single-threaded?**
   * **A**: Node.js runs JavaScript on a single main thread governed by the **Event Loop**, but delegates blocking I/O and CPU-heavy asynchronous tasks—such as Mongoose socket queries (`await RequestModel.find()`) and bcrypt password hashing (`await bcrypt.hash(password, 10)`)—to **`libuv`**, which uses OS kernel async primitives and a C++ worker thread pool. While `libuv` waits for MongoDB or computes bcrypt hashes in the background, the main thread continues serving other HTTP requests.
6. **Q: Does CRAFTIQUE use CommonJS or ES Modules, and how does that affect `__dirname`?**
   * **A**: CRAFTIQUE uses native **ES Modules (ESM)** across the entire project, enabled by `"type": "module"` on Line 5 of `package.json`. Because CommonJS globals (`require`, `module.exports`, `__filename`, `__dirname`) are not available in ES Modules, `server/index.js` (`Lines 14–15`) derives them from `import.meta.url` using `fileURLToPath(import.meta.url)` and `path.dirname(__filename)`.
7. **Q: Where and why do you use synchronous `fs` methods (`fs.existsSync`, `fs.openSync`, `fs.readSync`, `fs.unlinkSync`) instead of async `fs.promises`?**
   * **A**: First, in `server/middleware/upload.js` (`Lines 9–11`), `fs.existsSync` and `fs.mkdirSync` run once at server startup before any HTTP traffic is accepted. Second, in `server/routes/requestRoutes.js` (`Lines 17–19`), `validateFileSignature` uses `fs.openSync` and `fs.readSync` to read just **12 bytes** from a local file descriptor, which takes microseconds, and `fs.unlinkSync` (`Lines 132, 207, 284`) guarantees immediate deletion of rejected/invalid uploads before the HTTP error response is sent.
8. **Q: How does graceful shutdown work in `server/index.js`?**
   * **A**: Lines 92–93 listen for `SIGINT` and `SIGTERM` events on the `process` object and invoke `handleShutdown(signal)` (`Lines 83–90`). It calls `server.close()` to stop accepting new connections, awaits `closeDB()` (`server/config/db.js:86`) to cleanly close the Mongoose connection pool, and exits via `process.exit(0)`.

### Topic 3: Multer
9. **Q: Why did you choose `multer.diskStorage` instead of `multer.memoryStorage` in `server/middleware/upload.js`?**
   * **A**: `memoryStorage` buffers entire uploaded files inside Node.js V8 heap memory (`req.file.buffer`). If multiple users simultaneously uploaded 5 MB architectural PDFs, `memoryStorage` could exhaust server RAM and crash the Node process. `multer.diskStorage` (`upload.js:30–46`) streams incoming multipart chunks directly to `./server/uploads` on disk and exposes metadata via `req.file`.
10. **Q: How does CRAFTIQUE generate uploaded filenames, and why don't you keep `file.originalname` on disk?**
    * **A**: Keeping `file.originalname` risks file overwrites (two users uploading `plan.pdf`) and path traversal/command injection via crafted filenames. In `server/middleware/upload.js` (`Lines 34–45`), we generate 16 cryptographically random bytes (`crypto.randomBytes(16).toString("hex")`) and combine them with `Date.now()` and the validated lowercase extension: ``doc_${Date.now()}_${randomHex}${sanitizedExt}``. We preserve the user's original filename safely as metadata in `RequestModel.attachments[].originalName`.
11. **Q: What happens if a user renames `virus.exe` to `blueprint.pdf` and uploads it to `POST /api/requests`?**
    * **A**: Even if the spoofed filename (`.pdf`) and spoofed header (`Content-Type: application/pdf`) pass Multer's `fileFilter`, the route handler in `server/routes/requestRoutes.js` (`Lines 158–167`) immediately invokes `validateFileSignature(req.file.path, req.file.originalname)`. That function reads the first 12 bytes of the file on disk and checks if bytes `0..4` equal `"%PDF-"`. Because an `.exe` starts with `"MZ"` (`0x4D 0x5A`), `validateFileSignature` returns `false`, `cleanupUploadedFile()` deletes the file from disk via `fs.unlinkSync()`, and the server returns HTTP `400 Bad Request`.
12. **Q: How does attachment deletion work when a homeowner deletes a request (`DELETE /api/requests/:id`)?**
    * **A**: In `server/routes/requestRoutes.js` (`Lines 276–288`), before unlinking any physical attachment file on disk, the server runs `RequestModel.countDocuments({ _id: { $ne: request._id }, "attachments.filename": att.filename })`. It only calls `fs.unlinkSync(att.path)` if `otherRefCount === 0`, ensuring shared files are never broken.

### Topic 4: Authentication & Authorization
13. **Q: Walk through how `bcryptjs` hashes and compares passwords in CRAFTIQUE.**
    * **A**: During registration (`authRoutes.js:94`) and demo seeding (`authRoutes.js:44`), `await bcrypt.hash(password, 10)` generates a random 128-bit salt and runs $2^{10} = 1,024$ key-expansion rounds, returning a single formatted string (containing algorithm version, cost `10`, 22-char salt, and 31-char hash) stored in `User.passwordHash`. During login (`authRoutes.js:148`), `user.comparePassword(password)` (`User.js:48–50`) calls `bcrypt.compare(candidatePassword, this.passwordHash)`, which extracts the salt from `this.passwordHash`, hashes `candidatePassword` with that salt, and returns `true` or `false`.
14. **Q: What exact payload is stored inside CRAFTIQUE's JWT, and where is it configured?**
    * **A**: In `server/routes/authRoutes.js` (`Lines 103–107` and `Lines 160–164`), `jwt.sign()` encodes `{ id: user._id, email: user.email, role: user.role, name: user.name }`, signed with `config.jwtSecret` and configured with `{ expiresIn: config.jwtExpiresIn }` (`"7d"` in `server/config/env.js` Line 9).
15. **Q: Explain the difference between HTTP `401 Unauthorized` and HTTP `403 Forbidden` with actual examples from your project.**
    * **A**:
      * **HTTP `401` (Unauthenticated)**: Returned by `requireAuth` (`server/middleware/auth.js:8, 22, 27`) when the `Authorization: Bearer <token>` header is missing, malformed, or expired, or by `POST /api/auth/login` (`authRoutes.js:145, 150`) when email/password credentials are invalid.
      * **HTTP `403` (Forbidden / Unauthorized)**: Returned when the user's JWT is valid (`req.user` exists), but they lack permission for the resource or role—for example: a homeowner calling `POST /api/quotes` (`roles.js:14`), User B trying to delete User A's request (`requestRoutes.js:269`), or a builder trying to accept a homeowner's quote (`quoteRoutes.js:230`).
16. **Q: How does CRAFTIQUE prevent a Builder from accepting their own quotation?**
    * **A**: In `PUT /api/quotes/:id` (`server/routes/quoteRoutes.js`, `Lines 227–243`), the server checks the target transition: if `status === "accepted" || status === "rejected"`, it enforces `if (quote.homeownerId !== req.user.id) return res.status(403)...`. Conversely, if `status === "withdrawn"`, it enforces `if (quote.providerId !== req.user.id) return res.status(403)...`. Thus, only the recipient homeowner can accept/reject, and only the issuing provider can withdraw.

### Topic 5: MongoDB & Mongoose
17. **Q: Why did you embed `attachments` inside `Request.js` instead of creating a separate `Attachment` collection, whereas `Quote` and `Project` are separate collections?**
    * **A**: `attachments` have a bounded 1-to-few relationship with a `Request` and are always fetched and deleted together with their parent request, making an embedded subdocument array (`attachments: [attachmentSchema]` with `{ _id: false }`, `Request.js:3–13, 57`) optimal for single-query atomic reads. By contrast, `Quote` and `Project` documents are created at later lifecycle stages by different users, queried independently by role (`GET /api/quotes`, `GET /api/projects`), and have their own state machines, so they are modeled as separate collections linked via `ObjectId` references (`requestId`, `quoteId`).
18. **Q: Why does `server/models/Project.js` define `{ unique: true, sparse: true }` on `quoteId` (Lines 14–19)?**
    * **A**: `unique: true` guarantees at the MongoDB index level that one accepted quote can never produce two duplicate projects. `sparse: true` tells MongoDB only to index documents that actually contain a `quoteId` field, so any projects created without a `quoteId` (`null`/`undefined`) won't collide in the unique index.
19. **Q: Why didn't you use `findByIdAndUpdate()` in `requestRoutes.js`, `quoteRoutes.js`, or `projectRoutes.js`?**
    * **A**: `findByIdAndUpdate()` updates the document directly in the database in one step, which bypasses loading the existing document into Node.js first to verify **resource ownership** (`request.createdBy.toString() !== req.user.id` -> `403`) or **complex multi-step state machine rules** (`validateStageTransition(project.stage, stage)` -> `400`). By calling `findById()` first, running authorization and transition validations in memory, mutating the fields, and calling `await doc.save()`, we enforce both security and Mongoose schema validation cleanly.
20. **Q: Explain how `processQuoteAcceptance()` in `server/routes/quoteRoutes.js` guarantees data consistency on both Replica Sets and Standalone MongoDB instances.**
    * **A**: First, `supportsTransactions()` (`Lines 15–22`) checks if `mongoose.connection.client.topology.description.type` is `"ReplicaSetWithPrimary"` or `"Sharded"`. If true, `PUT /api/quotes/:id` starts a multi-document ACID transaction (`session.startTransaction()`), saves the quote and creates the project inside `{ session }`, and commits atomically (`commitTransaction()`) or rolls back (`abortTransaction()`). If false (standalone node), `processQuoteAcceptance()` (`Lines 63–101`) runs a **compensating pattern**: it creates the `Project` first (aborting before touching `quote.status` if project creation fails) and then saves `quote.status = "accepted"` (deleting the newly created project via `ProjectModel.findByIdAndDelete(project._id)` if saving the quote fails).

---

# 11. Examiner Cross-Question Preparation (Deep Follow-Up Traps & Answers)

| Examiner's Trap / Cross-Question | How to Answer Confidently Using Actual Code |
| :--- | :--- |
| **"Your `.env` has a `MONGODB_URI`. Does your app save data to MongoDB Atlas right now when I run it?"** | *"No, sir/ma'am—and that is by design. The `.env` file currently contains a placeholder hostname (`craftique-cluster.mongodb.net`). In `server/config/db.js` (Lines 27–42), `isPlaceholderUri()` detects placeholder URIs and puts the server into **fail-closed mode** (`readyState === 0`), returning HTTP `503 Service Unavailable` on database routes rather than faking persistence in memory. Once a live Atlas URI is supplied, `connectDB()` connects immediately."* |
| **"What if someone steals a user's JSON response from `/api/auth/me` or `/api/auth/login`—will they see `passwordHash`?"** | *"Never. First, in `authRoutes.js` (Lines 109–119, 166–176, 194–203), we explicitly construct the returned `user` object without `passwordHash`. Second, as a defense-in-depth safeguard in `server/models/User.js` (Lines 53–58), we override `userSchema.methods.toJSON` to `delete obj.passwordHash` and `delete obj.__v` whenever any `User` document is serialized to JSON."* |
| **"What happens if a user passes `/api/projects/123` where `123` is not a valid 24-character hex ObjectId?"** | *"Mongoose's `Project.findById('123')` throws a `CastError`. Our route handler catches it in `try/catch` and passes it to `next(error)`. In `server/middleware/errorHandler.js` (Lines 34–39), we explicitly check `if (err.name === 'CastError')` and return a sanitized HTTP `400 Bad Request` (`Invalid resource identifier format: \"123\"...`) instead of crashing or returning a `500` error. This is verified in Test Section 4 of `server/test-backend.js`."* |
| **"Can a homeowner jump a project directly from `Inception` to `Handover` using Postman?"** | *"No. Even if someone bypasses the React UI and sends `PUT /api/projects/:id/stage` with `{ \"stage\": \"Handover\" }` via Postman, `validateStageTransition()` in `server/routes/projectRoutes.js` (Lines 57–62) checks `if (targetIdx > currentIdx + 1)` and rejects the request with HTTP `400 Bad Request`: `'Invalid stage progression: cannot skip stages from Inception to Handover.'`"* |
| **"Why do you have both `js/quotes.js` and `src/services/quoteService.js` in your project?"** | *"CRAFTIQUE evolved from a Phase-1 static Multi-Page Application (where `js/*.js` used browser `localStorage`) into a full-stack React + Express + MongoDB application (`src/` + `server/`). The legacy `js/` files are preserved untouched for backward compatibility with the static HTML portal pages (`homeowner/index.html`, `builder/index.html`), while the React SPA (`react.html` / `src/`) communicates with the real Express backend via `src/services/*`."* |
| **"Why did you use `mongoose.models.User \|\| mongoose.model('User', userSchema)` on the last line of every model file?"** | *"In development or test runners where modules might be hot-reloaded or imported multiple times, calling `mongoose.model('User', userSchema)` twice throws a `MongooseError: Cannot overwrite 'User' model once compiled`. Checking `mongoose.models.User` first reuses the already-compiled model if it exists."* |

---

# 12. Final Quick-Revision Sheet (5-Minute Pre-Viva Cheat Sheet)

## 12.1 Complete Backend API Endpoint Summary (All 16 Endpoints)

| # | Method & Endpoint | File & Line | Middleware | Purpose | Success / Error Codes |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | `GET /api/health` | `server/index.js:50` | Global only | Server liveness, DB state (`connected`/`disconnected`), uptime. | `200` |
| **2** | `POST /api/auth/register` | `authRoutes.js:61` | Global only | Register user, hash password (`bcrypt`, cost 10), sign 7d JWT. | `201` / `400`, `409`, `503` |
| **3** | `POST /api/auth/login` | `authRoutes.js:126` | Global only | Verify email, bcrypt hash & role match; sign 7d JWT. | `200` / `400`, `401`, `403`, `503` |
| **4** | `GET /api/auth/me` | `authRoutes.js:183` | `requireAuth` | Fetch current user profile by decoded `req.user.id`. | `200` / `401`, `404`, `503` |
| **5** | `GET /api/requests` | `requestRoutes.js:99` | Global only | List requests filtered by `?status` & `?serviceType` (`createdAt: -1`). | `200` / `503` |
| **6** | `POST /api/requests` | `requestRoutes.js:125` | `requireAuth`, `uploadAttachment.single("attachment")` | Create request + optional 5 MB attachment + 12-byte magic signature check. | `201` / `400`, `401`, `413`, `503` |
| **7** | `PUT /api/requests/:id/status` | `requestRoutes.js:214` | `requireAuth` | Update request status (Creator ownership verified). | `200` / `400`, `401`, `403`, `404`, `503` |
| **8** | `DELETE /api/requests/:id` | `requestRoutes.js:256` | `requireAuth` | Delete request & unreferenced physical attachments (Creator only). | `200` / `401`, `403`, `404`, `503` |
| **9** | `GET /api/requests/:id/attachment/:filename` | `requestRoutes.js:302` | `requireAuth` | Protected file download (`res.sendFile`) with traversal & role/owner check. | `200` / `400`, `401`, `403`, `404`, `503` |
| **10** | `GET /api/providers` | `providerRoutes.js:7` | Global only | List/filter/search 6 verified providers (`?category`, `?search`). | `200` |
| **11** | `GET /api/providers/:id` | `providerRoutes.js:33` | Global only | Get single specialist dossier by ID. | `200` / `404` |
| **12** | `GET /api/quotes` | `quoteRoutes.js:105` | `requireAuth` | List quotes scoped to caller's role (`homeownerId` vs `providerId`). | `200` / `401`, `403`, `503` |
| **13** | `POST /api/quotes` | `quoteRoutes.js:142` | `requireAuth`, `requireRole("builder", "professional")` | Submit commercial quote for a request (`amount > 0`). | `201` / `400`, `401`, `403`, `503` |
| **14** | `PUT /api/quotes/:id` | `quoteRoutes.js:179` | `requireAuth` | Accept/reject (homeowner) or withdraw (provider); initializes `Project` on accept. | `200` / `400`, `401`, `403`, `404`, `500`, `503` |
| **15** | `GET /api/projects` | `projectRoutes.js:72` | `requireAuth` | List active/completed projects where user is a participant. | `200` / `401`, `403`, `503` |
| **16** | `GET /api/projects/:id` | `projectRoutes.js:105` | `requireAuth` | Get single project details (Participant authorization verified). | `200` / `401`, `403`, `404`, `503` |
| **17** | `PUT /api/projects/:id/stage` | `projectRoutes.js:134` | `requireAuth` | Advance project stage sequentially (`Inception` -> `Handover`). | `200` / `400`, `401`, `403`, `404`, `503` |

## 12.2 Key Constants & Numbers to Memorize
* **Backend Port**: `5000` (`server/config/env.js:5`) | **Frontend Vite Port**: `3000` (`vite.config.ts:32`)
* **Bcrypt Cost Factor (Salt Rounds)**: `10` ($2^{10} = 1,024$ rounds, `authRoutes.js:44, 94`)
* **JWT Expiry & Algorithm**: `"7d"` (`env.js:9`), `HS256`, Payload: `{ id, email, role, name }` (`authRoutes.js:104, 161`)
* **Multer Max File Size**: `5,242,880` bytes = **5 MB** (`env.js:10`, `upload.js:64`, returns HTTP `413` on violation)
* **Whitelisted Upload Formats (5)**: `.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp` (`upload.js:14–27`)
* **Magic Bytes Read Size**: `12` bytes (`Buffer.alloc(12)`, `requestRoutes.js:16–18`)
* **Platform Roles (3)**: `"homeowner"`, `"builder"`, `"professional"` (`User.js:28`)
* **Request Statuses (3)**: `"Pending Review"` -> `"Under Evaluation"` -> `"Scope Approved"` (`Request.js:46`)
* **Quote Statuses (4)**: `"sent"` -> `"accepted"` | `"rejected"` | `"withdrawn"` (`Quote.js:54`)
* **Sequential Project Stages (6)**: `"Inception"` (0) -> `"Civil Foundation"` (1) -> `"Structural Framing"` (2) -> `"MEP Installation"` (3) -> `"Finishing"` (4) -> `"Handover"` (5, sets `status: "completed"`) (`projectRoutes.js:9–16`)
* **Automated Backend Test Suite**: `npm run test:server` -> `server/test-backend.js` -> **53 / 53 Assertions Passing**
