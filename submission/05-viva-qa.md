# CRAFTIQUE — Viva Voce Preparation Guide (30 Questions & Answers)

Concise, technically accurate answers grounded strictly in the actual CRAFTIQUE implementation.

---

### Architecture & Design

**Q1. What problem does CRAFTIQUE solve?**  
CRAFTIQUE replaces informal, fragmented construction coordination with a structured, database-backed platform connecting Homeowners, Builders, and Design Professionals across the full `Request → Quotation → Acceptance → 6-Stage Project Tracking` lifecycle.

**Q2. Why did you use a unified Multi-Page Architecture (MPA) with React 19 Islands instead of two separate applications?**  
Maintaining two separate apps (`/craftique/` and `/craftique/react`) splits navigation, session state, and styling. Embedding React 19 Islands (`ProjectsTrackerIsland` and `TechnicalBulletinsIsland`) directly inside the unified Vite MPA (`/craftique/`) gives users one consistent interface while using React specifically where rich stateful UI updates are needed.

**Q3. How do React Islands mount inside the existing HTML pages without duplicating roots?**  
`src/islands/mountIslands.jsx` maintains a `WeakMap` (`mountedRoots`) keyed by DOM container elements (`#homeowner-projects-section`, `#active-projects`, `#current-projects`, `#architectural-bulletins`). On mount, it checks `mountedRoots.get(container)`, creates a React 19 `createRoot()` only once, and renders inside `<StrictMode>`.

**Q4. Why did you choose Vite as the frontend build tool?**  
Vite provides instant ES-module HMR in development and Rollup-powered multi-entry production bundling (`appType: 'mpa'`) for all 8 HTML entry points (`index`, `login`, `signup`, `explore`, `about`, `homeowner`, `builder`, `professional`) with shared optimized CSS and JS assets.

**Q5. Why did you select Node.js and Express for the backend?**  
Node.js allows JavaScript/ESM continuity across frontend and backend, while Express provides lightweight, composable middleware for CORS, HTTP security headers, JWT auth, RBAC, multipart file uploads (`multer`), and centralized error sanitization.

**Q6. Why did you select MongoDB and Mongoose instead of a relational SQL database?**  
Construction briefs, variable scope descriptions, and embedded architectural attachment metadata map naturally to JSON documents. Mongoose adds strict schema validation, enum enforcement, virtuals, `toJSON` sanitization, and unique/compound indexing on top of MongoDB.

**Q7. How is the application structured into tiers?**  
Three tiers: (1) Presentation tier (Browser MPA + React 19 Islands on port `3000` in dev / static `dist/` in prod), (2) Application tier (Express REST API on port `5000`), and (3) Data tier (MongoDB via Mongoose + disk storage for validated uploads in `server/uploads/`).

---

### Authentication, Sessions & RBAC

**Q8. How does password security work in CRAFTIQUE?**  
Passwords require at least 6 characters and confirmation (`confirmPassword`) on registration, are hashed with `bcryptjs` (10 salt rounds) before saving to `User.passwordHash`, and are verified via `bcrypt.compare`. The `User` model's `toJSON` method strips `passwordHash` from every serialized response.

**Q9. How does JWT authentication work across requests?**  
On successful registration or login, the server signs a JWT with `config.jwtSecret` and `JWT_EXPIRES_IN` (`7d`) containing `{ id, email, role, name }`. Protected routes use `requireAuth` (`server/middleware/auth.js`) to verify the `Authorization: Bearer <token>` header and attach `req.user`, returning `HTTP 401` on invalid or expired tokens.

**Q10. How is Role-Based Access Control (RBAC) enforced?**  
`requireRole(...allowedRoles)` (`server/middleware/roles.js`) restricts role-specific endpoints (e.g., only `homeowner` can `POST /api/requests`; only `builder`/`professional` can `POST /api/quotes`). Additionally, route handlers verify document ownership (`req.user.id === doc.homeownerId` or `doc.providerId`) to prevent cross-user IDOR attacks.

**Q11. Why are Builders and Professionals blocked from Explore Network and `/api/providers`?**  
To enforce competitor privacy. Builders and professionals should bid on homeowner service requests rather than scrape competing businesses' portfolios and profiles. `restrictProviderDirectory` in `server/routes/providerRoutes.js` returns `HTTP 403` to authenticated `builder`/`professional` roles, while `homeowner` and public guests retain `200 OK` access.

**Q12. What happens if a Builder manually types `/craftique/explore.html` in the browser?**  
Two layers protect it: the client-side `guardExploreAccess()` immediately redirects authenticated builders/professionals back to their own portal, and the backend `GET /api/providers` endpoint independently enforces `HTTP 403`.

**Q13. How do you protect authentication endpoints against brute-force attacks?**  
`authRateLimiter` in `server/routes/authRoutes.js` tracks request counts per IP in a 15-minute sliding window, capping attempts at 30 in production (200 in development) and returning `HTTP 429 Too Many Requests` when exceeded.

---

### Database Relationships & Data Integrity

**Q14. What are the four core MongoDB collections and how are they related?**  
`User`, `Request`, `Quote`, and `Project`. A Homeowner `User` creates `Request` documents (`1:N`); Builders/Professionals submit `Quote` documents referencing a `Request` (`N:1`); accepting a `Quote` creates **at most one** `Project` (`1:1` via a unique sparse index on `Project.quoteId`) linking both `requestId`, `homeownerId`, and `providerId`.

**Q15. How do you prevent duplicate quotes from the same builder on the same request?**  
Before creating a quote in `POST /api/quotes`, the server queries MongoDB for an existing active (`sent` or `accepted`) quote matching `{ requestId, providerId }`. If found, it rejects the request with `HTTP 409 Conflict`.

**Q16. How do you prevent a malicious builder from forging another homeowner's ID when submitting a quote?**  
`POST /api/quotes` ignores any client-supplied `homeownerId`. Instead, it loads the authoritative `Request` document from MongoDB (`RequestModel.findById(requestId)`) and derives `homeownerId` directly from `request.homeownerId || request.createdBy`.

**Q17. How do you guarantee that accepting a quote creates exactly one Project and never leaves partial state?**  
`processQuoteAcceptance()` in `server/routes/quoteRoutes.js` checks `supportsTransactions()` (using MongoDB sessions on Replica Sets/Shards) and implements a **compensating rollback** on standalone instances (deleting a newly created Project if updating `quote.status = "accepted"` fails). At the database level, `Project.quoteId` has a `{ unique: true, sparse: true }` index, and re-accepting an already accepted quote is rejected with `HTTP 400`.

**Q18. What happens to the linked Service Request when a homeowner accepts a quotation?**  
The backend automatically updates the linked `Request` document's status to `"Scope Approved"`, keeping the Request, Quote, and newly initialized `Inception` Project synchronized.

**Q19. How does the six-stage Project lifecycle enforce sequential progression?**  
`validateStageTransition()` in `server/routes/projectRoutes.js` validates against the ordered array `["Inception", "Civil Foundation", "Structural Framing", "MEP Installation", "Finishing", "Handover"]`. It permits only `targetIdx === currentIdx + 1`, rejecting skips, regressions, duplicate submissions, and any modification once `Handover` (`status: "completed"`) is reached (`HTTP 400`).

**Q20. What database indexes did you create and why?**  
Unique index on `User.email`; unique sparse index on `Project.quoteId`; compound indexes `{ createdBy: 1, createdAt: -1 }` on `Request` and `{ homeownerId: 1, createdAt: -1 }` / `{ providerId: 1, createdAt: -1 }` on `Quote` and `Project` so role-scoped dashboard queries and chronological sorting remain fast.

---

### Security Implementation

**Q21. How does CRAFTIQUE defend against NoSQL operator injection?**  
Query parameters (`status`, `serviceType`, `requestId`) and authentication payloads (`email`, `password`, `role`) are explicitly type-checked as primitive strings (`typeof x === "string"`) before touching Mongoose queries. Injecting objects like `{ "$ne": "" }` is rejected immediately with `HTTP 400`.

**Q22. How are architectural file uploads secured?**  
`multer` restricts uploads to 5 MB and whitelisted extensions (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`). Additionally, `validateFileSignature()` in `server/routes/requestRoutes.js` reads the first 12 binary bytes to verify authentic `%PDF-`, PNG, JPEG, or RIFF/WEBP magic headers, blocking spoofed MIME types. Downloads require authentication and block path traversal (`../`).

**Q23. What HTTP security headers does the Express server set?**  
`server/index.js` disables `X-Powered-By` and sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection: 1; mode=block`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`.

**Q24. How are backend errors handled without leaking sensitive information?**  
`server/middleware/errorHandler.js` intercepts all errors, converts Mongoose `CastError` and `ValidationError` into clean `HTTP 400` JSON messages, and never exposes internal stack traces or database connection strings to the client.

---

### Testing, Persistence & Deployment

**Q25. How did you test the application end-to-end?**  
Across four layers: (1) `npm run test:server` (**53/53** backend unit & security audit tests), (2) `npm run test:e2e` (**29/29** live MongoDB E2E lifecycle & security tests), (3) a **15/15** live API workflow acceptance run plus **5/5** backend-restart persistence checks, and (4) **6/6** browser privacy/UI checks, `tsc --noEmit` (**0 errors**), and `vite build`.

**Q26. How did you verify true database persistence rather than in-memory state?**  
During final acceptance testing, we executed the full 15-step workflow, terminated the Express backend process completely, started a fresh `npm run server` process, and verified that the dedicated Homeowner/Builder logins, `Scope Approved` Request, `accepted` Quote, and `Handover` (`completed`) Project all loaded identically from MongoDB WiredTiger storage.

**Q27. Why does development use `local-persistent` mode while production requires MongoDB Atlas?**  
The current development machine's IP is not whitelisted in MongoDB Atlas Network Access (causing TLS `SSL alert number 80`). For local development only, `ALLOW_LOCAL_DB_FALLBACK=true` starts a persistent WiredTiger MongoDB instance (`server/.mongodb-data`). In `NODE_ENV=production`, fallback is strictly forbidden and the server exits (`process.exit(1)`) if Atlas is unreachable (fail-fast).

**Q28. What does "fail-closed" mean in CRAFTIQUE's backend?**  
If MongoDB is disconnected, state-mutating and auth endpoints (`/api/auth/register`, `/api/auth/login`, `/api/requests`, `/api/quotes`, `/api/projects`) return `HTTP 503 Service Unavailable` instead of silently faking success or falling back to insecure browser storage.

**Q29. What are the current known limitations of CRAFTIQUE?**  
(1) Production MongoDB Atlas IP whitelisting is an external network configuration step not yet enabled for this host, (2) cross-role updates sync on API fetch rather than WebSockets, (3) payment/escrow is not yet integrated, and (4) the unified Vite JS bundle (`~570 kB` raw / `~164 kB` gzipped) can be code-split further.

**Q30. What future enhancements would you prioritize next?**  
(1) Whitelisting production deployment IPs on MongoDB Atlas with CI/CD automated testing, (2) Socket.IO real-time messaging and stage-change notifications, (3) cloud object storage (S3/GCS) with signed URLs for architectural drawings, and (4) milestone-linked escrow payments and digital contract signing.
