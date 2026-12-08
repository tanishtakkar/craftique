# CRAFTIQUE — Full-Stack Academic Viva Guide & Syllabus-to-Code Mapping

> **Course Level**: Full-Stack Web Application Development (HTML5, CSS3, Modern JavaScript, Node.js, Express.js, MongoDB/Mongoose, Multer, React)  
> **Repository**: `craftique-main`  
> **Status**: Verified Full-Stack Integration (53/53 Backend Tests Passed, TypeScript Type-Check Clean, Vite Production Build Verified)  
> **Persistence Notice**: Local/dev fallback operates fail-closed when disconnected. Live MongoDB Atlas persistence is fully implemented in code but remains **unverified in this environment until tested with valid connection credentials**.

---

## Quick Reference: Architecture & Execution Commands

| Category | Command / Detail | Description |
| :--- | :--- | :--- |
| **Frontend Dev Server** | `npm run dev` | Runs Vite dev server on `http://localhost:3000` |
| **Backend API Server** | `npm run server` | Starts Express server on `http://localhost:5000` |
| **Automated Test Suite** | `npm run test:server` | Executes 53 integration, security, and consistency tests |
| **Type Checking** | `npm run lint` | Runs `tsc --noEmit` across all React and TS modules |
| **Production Build** | `npm run build` | Compiles Vite production bundle into `dist/` |
| **Architecture** | Hybrid MPA + SPA | Multi-page static landing/portals + React SPA (`/react.html`) |

---

# Topic 1: HTML5, CSS3 & JavaScript Foundations

### 1. Purpose in CRAFTIQUE
Establishes the semantic document structure, accessible input forms, responsive layout system, architectural design aesthetics, and client-side execution baseline for both the multi-page portal entry points and the React Single Page Application (SPA).

### 2. Actual Relevant File Paths & Key Functions
* [`index.html`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/index.html), [`login.html`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/login.html), [`signup.html`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/signup.html), [`explore.html`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/explore.html), [`about.html`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/about.html) — Multi-Page Architecture (MPA) entry points.
* [`react.html`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/react.html) — SPA mount document containing `<div id="root"></div>` and `<script type="module" src="/src/main.jsx"></script>`.
* [`css/custom.css`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/css/custom.css) & [`src/index.css`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/index.css) — Master styling, custom CSS variables, and Tailwind CSS v4 setup (`@import "tailwindcss";`).
* [`js/app.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/app.js) — Legacy client-side DOM scripting, authentication state checks, and navigation handlers.

### 3. Student-Friendly Explanation: How the Code Works
1. **Semantic HTML5 Elements**: The layout utilizes semantic tags (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) instead of generic `<div>` soup. Forms use explicit `type="email"`, `type="password"`, `required`, and `enctype="multipart/form-data"` attributes for native browser validation.
2. **Modern Styling & Theming**: The platform uses an architectural design system with a dark canvas palette (`#121518` background, `#181d22` container cards, `#c8a46a` gold accent, `#f1ede5` high-contrast typography). Custom CSS handles glassmorphism and subtle border glows, while Tailwind CSS v4 provides atomic utility classes.
3. **Modern JavaScript (ES6+)**: Employs native ES Modules (`import`/`export`), arrow functions, object destructuring, template literals, Promises, and `async`/`await` for non-blocking asynchronous calls.

### 4. Request / Data Flow
```
User Navigates Browser -> Web Server returns react.html -> Browser parses DOM ->
Loads /src/main.jsx -> React mounts <App /> into #root -> Injects CSS & renders components
```

### 5. Likely Viva Questions & Model Answers

**Q1: What is the difference between an MPA and an SPA, and how does CRAFTIQUE use both?**  
*Model Answer*: An MPA (Multi-Page Application) requests new HTML documents from the server on every route change (e.g., `index.html`, `about.html`), which is ideal for SEO and static presentation. An SPA (Single Page Application) loads a single HTML shell (`react.html`) and uses JavaScript to dynamically rewrite the view without page reloads, providing fluid state management for dashboards (`/requests`, `/quotes`, `/projects`). CRAFTIQUE combines both: marketing pages use static HTML, while interactive project tracking runs inside the React SPA.

**Q2: What is the purpose of `type="module"` in `<script type="module" src="/src/main.jsx">`?**  
*Model Answer*: `type="module"` tells the browser to treat the script as an ECMAScript Module (ESM). This enables native `import` and `export` statements, enforces strict mode automatically, executes scripts with deferred loading (after HTML parsing), and scopes top-level variables to the module rather than polluting the global `window` object.

**Q3: How does CRAFTIQUE prevent CSS specificity collisions?**  
*Model Answer*: Through Tailwind CSS v4 utility classes and scoped CSS variables in `src/index.css` alongside structured BEM/utility class naming. Global tokens (`--accent-gold: #c8a46a`) are defined on the `:root` level, ensuring consistent styling across both MPA pages and React components.

### 6. Demonstration & Common Pitfalls
* **Demonstration**: Open `react.html` in dev mode (`http://localhost:3000/react.html`), inspect Elements in Chrome DevTools to show `<div id="root">`, and show how React injects the entire component tree into this single DOM node.
* **Common Mistake**: Forgetting that scripts with `type="module"` run with deferred execution and CORS restrictions; opening `react.html` via `file://` directly in the browser will fail CORS checks—it must be served via Vite or Express.

---

# Topic 2: Node.js Runtime, Modules & Environment Variables

### 1. Purpose in CRAFTIQUE
Provides the server-side JavaScript runtime environment, asynchronous event loop, file system I/O, and secure configuration loading required to host the API services without external web server dependencies.

### 2. Actual Relevant File Paths & Key Functions
* [`server/index.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/index.js) — Server entry point, port binding (`app.listen()`), process lifecycle handlers.
* [`server/config/env.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/config/env.js) — Centralized environment configuration and fallback object (`config`).
* [`.env`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/.env) & [`.env.example`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/.env.example) — Key-value configuration store for port, secrets, and database URIs.
* [`package.json`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/package.json) — `"type": "module"` configuration declaring package-wide ES Module semantics.

### 3. Student-Friendly Explanation: How the Code Works
1. **ES Module Resolution**: `package.json` specifies `"type": "module"`, allowing the entire backend to use standard `import`/`export` syntax instead of legacy CommonJS `require()`.
2. **Environment Configuration**: [`server/config/env.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/config/env.js) imports `dotenv/config` to read `.env` into `process.env`. It exports a frozen/sanitized `config` object:
   ```javascript
   export const config = {
     port: process.env.PORT || 5000,
     nodeEnv: process.env.NODE_ENV || "development",
     mongoUri: process.env.MONGODB_URI || "",
     jwtSecret: process.env.JWT_SECRET || "craftique_jwt_dev_secret_key_2026"
   };
   ```
3. **Asynchronous Non-Blocking I/O**: Network requests, database queries, and file disk operations run asynchronously on Node's libuv worker pool, ensuring the main single thread never blocks during file uploads or database round-trips.

### 4. Request / Data Flow
```
Terminal: 'npm run server' -> Node.js loads server/index.js ->
Reads server/config/env.js -> dotenv parses .env into process.env ->
config object initialized -> Express app binds to port (5000) -> Logs readiness
```

### 5. Likely Viva Questions & Model Answers

**Q1: Why is Node.js called "single-threaded" if it handles thousands of concurrent requests?**  
*Model Answer*: Node.js executes JavaScript application logic on a single main thread using an Event Loop. However, heavy I/O operations (file reading via `fs`, DNS lookups, cryptographic operations like `bcrypt`, and database sockets) are delegated to the underlying C++ `libuv` thread pool. When the asynchronous operation finishes, its callback is queued in the Event Loop, allowing the main thread to serve other requests without waiting.

**Q2: Why should secrets like `JWT_SECRET` and `MONGODB_URI` never be committed to source control?**  
*Model Answer*: Hardcoding secrets in git repositories exposes credentials to unauthorized parties, leading to database compromise and forged authentication tokens. CRAFTIQUE keeps secrets in `.env` (ignored by `.gitignore`) and provides `.env.example` with dummy placeholders for setup documentation.

### 6. Demonstration & Common Pitfalls
* **Demonstration**: Show `.env.example` vs `.env`, point to `server/config/env.js`, and demonstrate that changing `PORT=5001` in `.env` changes the listening port on the next server start.
* **Common Mistake**: Committing `.env` to git, or calling `process.env.VARIABLE` directly inside business logic files instead of importing from the centralized `config/env.js`.

---

# Topic 3: Express.js Server, Middleware, REST APIs & Error Handling

### 1. Purpose in CRAFTIQUE
Provides the routing pipeline, request parsing, authentication/authorization middleware hooks, RESTful API endpoints, and centralized exception catching that protect the backend against malformed input and unexpected crashes.

### 2. Actual Relevant File Paths & Key Functions
* [`server/index.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/index.js) — App instantiation, CORS, JSON parsing, upload directory creation.
* [`server/routes/index.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/index.js) — Master router aggregating sub-routers under `/api`.
* [`server/middleware/errorHandler.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/middleware/errorHandler.js) — Global 4-parameter error middleware (`(err, req, res, next)`).
* [`server/routes/requestRoutes.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/requestRoutes.js), [`server/routes/quoteRoutes.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/quoteRoutes.js), [`server/routes/projectRoutes.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/projectRoutes.js) — Modular controllers.

### 3. Student-Friendly Explanation: How the Code Works
1. **Middleware Chain**: Incoming requests pass through Express middleware in strict sequence:
   * `cors()`: Handles Cross-Origin Resource Sharing headers for frontend requests from port 3000.
   * `express.json()` & `express.urlencoded()`: Parses incoming JSON and URL-encoded payloads into `req.body`.
   * Route-specific middleware (`requireAuth`, `requireRole`, `upload.array()`): Evaluates permissions and uploads.
2. **RESTful Architecture**: Endpoints use standard HTTP methods and status codes:
   * `GET`: Safe, idempotent resource retrieval (`200 OK`).
   * `POST`: New resource creation (`201 Created`).
   * `PUT`: Resource status/stage transitions (`200 OK`, or `400 Bad Request` if invalid).
   * `DELETE`: Resource removal (`200 OK`).
3. **Centralized Error Handling**: Any route error passed to `next(err)` triggers [`server/middleware/errorHandler.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/middleware/errorHandler.js):
   * Sanitizes Mongoose `CastError` (e.g. malformed ObjectId) to return HTTP 400 instead of crashing.
   * Intercepts `ValidationError` to return user-friendly field error lists.
   * Hides internal error stack traces in production to prevent information disclosure.

### 4. Request / Data Flow
```
HTTP Request -> cors() -> express.json() -> /api/requests router ->
requireAuth (verifies JWT) -> route handler logic ->
If Error -> next(error) -> errorHandler middleware -> Sanitized JSON Error Response
If Success -> res.status(200/201).json({ success: true, data })
```

### 5. Likely Viva Questions & Model Answers

**Q1: How does Express recognize error-handling middleware compared to regular middleware?**  
*Model Answer*: Express inspects the function's arity (number of declared arguments). Regular middleware takes 3 arguments `(req, res, next)`, whereas error-handling middleware must explicitly take exactly 4 arguments: `(err, req, res, next)`.

**Q2: What happens if an unhandled promise rejection occurs inside an async Express route handler?**  
*Model Answer*: If an async route handler rejects without a `try/catch` block calling `next(error)`, Express (prior to v5) would leave the HTTP request hanging until timeout, potentially causing memory leaks. CRAFTIQUE wraps async operations in `try/catch` and routes all exceptions to `next(error)`.

**Q3: Why is CORS necessary when the frontend is running on `localhost:3000` and the backend on `localhost:5000`?**  
*Model Answer*: Browsers enforce the Same-Origin Policy (SOP), which blocks web pages from making AJAX/Fetch requests to a different domain, protocol, or port unless the destination server explicitly returns HTTP headers like `Access-Control-Allow-Origin`. The `cors()` middleware adds these required response headers.

### 6. Demonstration & Common Pitfalls
* **Demonstration**: In Postman or test runner, send a request to `/api/unknown-endpoint` to show the centralized 404 handler returning `{ success: false, error: "API endpoint not found." }`.
* **Common Mistake**: Putting the 404 wildcard handler or error-handling middleware *before* the API routes, which causes all incoming requests to be prematurely intercepted.

---

# Topic 4: Authentication, Password Hashing, JWT & Role-Based Access Control

### 1. Purpose in CRAFTIQUE
Secures the platform against unauthenticated access, stores credentials securely using one-way cryptographic hashing, issues stateless signed tokens, and enforces granular role separation between Homeowners, Builders, and Professionals.

### 2. Actual Relevant File Paths & Key Functions
* [`server/models/User.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/User.js) — Mongoose user schema with `bcrypt` pre-save hook and `comparePassword` method.
* [`server/routes/authRoutes.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/authRoutes.js) — `POST /api/auth/register`, `POST /api/auth/login`, and production-guarded seeding.
* [`server/middleware/auth.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/middleware/auth.js) — `requireAuth` JWT validation middleware.
* [`server/middleware/roles.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/middleware/roles.js) — `requireRole(...roles)` RBAC authorization middleware.
* [`src/services/authService.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/services/authService.js) — Client-side token storage, profile management, and production-guarded demo fallback.

### 3. Student-Friendly Explanation: How the Code Works
1. **Password Hashing with Bcrypt**: Passwords are never stored in plain text. In [`server/models/User.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/User.js), a Mongoose `pre("save")` hook automatically generates a salt (`bcrypt.genSalt(10)`) and hashes the password before persistence.
2. **JWT Token Generation & Verification**:
   * Upon successful login, the server generates a JSON Web Token signed with `config.jwtSecret` containing `{ id, email, role, name }` with a 7-day expiration.
   * In [`server/middleware/auth.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/middleware/auth.js), `requireAuth` reads the `Authorization: Bearer <token>` header, verifies the signature with `jwt.verify()`, and attaches the decoded payload to `req.user`.
3. **Role-Based Access Control (RBAC)**:
   * Whitelisted roles: `"homeowner"`, `"builder"`, `"professional"`.
   * [`server/middleware/roles.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/middleware/roles.js) verifies that `req.user.role` matches the permitted roles for that endpoint; otherwise, it returns HTTP 403 Forbidden.
4. **Resource Ownership Enforcement**:
   * Homeowners can only modify/delete their own service requests.
   * Quotes can only be accepted/rejected by the recipient homeowner, and only withdrawn by the issuing provider.
   * Project stages can only be modified by assigned participants.
5. **Production Demo Guard**: In `server/routes/authRoutes.js`, `ensureDemoUsersSeeded()` has a strict environment guard: demo accounts are never automatically seeded when `NODE_ENV=production`.

### 4. Request / Data Flow
```
User submits { email, password } -> POST /api/auth/login ->
User.findOne({ email }).select("+password") -> bcrypt.compare(password, user.password) ->
jwt.sign(payload, secret) -> Returns { success: true, token, user } ->
Frontend saves token in localStorage -> Attaches to future requests: 'Authorization: Bearer <token>'
```

### 5. Likely Viva Questions & Model Answers

**Q1: What are the three parts of a JWT and what does each part contain?**  
*Model Answer*: A JWT consists of three Base64URL-encoded parts separated by dots:
1. **Header**: Specifies the token type (`JWT`) and signing algorithm (e.g., `HS256`).
2. **Payload**: Contains claims/data (e.g., user ID, role, name, expiration time `exp`).
3. **Signature**: Cryptographic hash generated by `HMACSHA256(base64UrlEncode(header) + "." + base64UrlEncode(payload), secret)` used by the server to verify that the payload has not been tampered with.

**Q2: What is the purpose of `select: false` on the password field in `server/models/User.js`?**  
*Model Answer*: `select: false` prevents the password hash from being included by default in query results (e.g., `User.find()` or `User.findById()`). This prevents accidental leakage of password hashes in API responses. When password verification is required during login, it must be explicitly requested using `.select("+password")`.

**Q3: What is the difference between Authentication (401) and Authorization (403)?**  
*Model Answer*: **Authentication** verifies *who you are* (e.g., invalid/missing token returns `401 Unauthorized`). **Authorization** verifies *what you are allowed to do* (e.g., an authenticated homeowner attempting to issue a commercial quote via a builder-only route returns `403 Forbidden`).

### 6. Demonstration & Common Pitfalls
* **Demonstration**: Run `npm run test:server` and observe section 3 and section 6 passing: token validation, expired token rejection, and role-rejection when a homeowner attempts to post a quote.
* **Common Mistake**: Storing passwords with reversible encryption (like AES) instead of one-way salted hashes (like bcrypt), or putting sensitive secrets in the JWT payload (which can be decoded by anyone on `jwt.io`).

---

# Topic 5: Multer File Uploads, Validation, Storage & Protected Downloads

### 1. Purpose in CRAFTIQUE
Allows homeowners to attach architectural blueprints, site photos, and technical specifications to project requests, while validating file formats, preventing path traversal attacks, and restricting attachment downloads to authorized participants.

### 2. Actual Relevant File Paths & Key Functions
* [`server/middleware/upload.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/middleware/upload.js) — Multer disk storage configuration, MIME whitelist filter, byte-signature validation.
* [`server/routes/requestRoutes.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/requestRoutes.js) — `POST /api/requests` (multipart upload) and `GET /api/requests/:id/attachment/:filename` (authenticated download).
* [`src/components/RequestItem.jsx`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/components/RequestItem.jsx) — Frontend blob download with JWT bearer header and memory-safe ObjectURL revocation.

### 3. Student-Friendly Explanation: How the Code Works
1. **Disk Storage & Filename Sanitization**: In [`server/middleware/upload.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/middleware/upload.js), Multer saves files to the `uploads/` directory with a timestamped prefix (`Date.now() + "-" + Math.round(Math.random() * 1e9) + extension`), preventing filename collisions and overwrites.
2. **Multi-Tier File Validation**:
   * **Size Limit**: Enforces a 10MB maximum file size limit.
   * **Extension Whitelist**: Only permits `.pdf`, `.png`, `.jpg`, `.jpeg`, and `.webp`. Rejects executable files (`.exe`, `.sh`, `.js`).
   * **Magic Byte Content Signature Check**: Inspects the first bytes of uploaded files to ensure a disguised executable (`malicious.exe` renamed to `blueprint.png`) is caught and rejected with HTTP 400.
3. **Protected Download Endpoint**:
   * Attachment downloads require `requireAuth`.
   * Enforces resource authorization: only the creator homeowner or authenticated builders/professionals can download files.
   * Prevents Path Traversal attacks by validating `path.basename(filename)` and verifying that the filename exists in the request document's `attachments` array.
4. **Client-Side Blob Handling**: [`src/components/RequestItem.jsx`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/components/RequestItem.jsx) downloads the attachment via Axios with `responseType: "blob"`, converts the binary response into a temporary URL via `window.URL.createObjectURL(blob)`, simulates a link click, and immediately calls `window.URL.revokeObjectURL(url)` to free browser memory.

### 4. Request / Data Flow
```
User selects file -> RequestForm creates FormData() -> POST /api/requests ->
Multer intercepts multipart stream -> Validates mime & magic bytes -> Saves to uploads/ ->
Route handler saves file metadata in Request.attachments -> Returns request JSON

Download: User clicks download -> Axios GET /api/requests/:id/attachment/:filename (with JWT) ->
Server verifies user permissions & filename membership -> res.download(filePath) ->
Browser receives Blob -> createObjectURL -> file saves to user's disk -> revokeObjectURL
```

### 5. Likely Viva Questions & Model Answers

**Q1: Why is file extension validation alone insufficient for upload security?**  
*Model Answer*: An attacker can rename a malicious executable script (e.g., `shell.php` or `trojan.exe`) to `document.pdf` to bypass simple extension checks. CRAFTIQUE implements multi-tier validation: extension check, MIME type check, and magic byte file signature inspection to verify the actual binary header of the file.

**Q2: What is a Path Traversal attack in file downloads, and how does CRAFTIQUE prevent it?**  
*Model Answer*: A Path Traversal attack occurs when an attacker requests a filename containing directory escape sequences like `../../../../etc/passwd` or `..\..\Windows\system.ini`. CRAFTIQUE prevents this by using `path.basename(req.params.filename)` to strip directory paths, and by verifying that the filename exists inside the authenticated request document's `attachments` array before serving it with `res.download()`.

### 6. Demonstration & Common Pitfalls
* **Demonstration**: Point to `server/test-backend.js` section 5 test cases showing that uploading an `.exe` file or passing `../../etc/passwd` as a download parameter returns HTTP 400.
* **Common Mistake**: Serving the `uploads/` directory as a public static folder (`app.use('/uploads', express.static('uploads'))`), which allows anyone on the internet to view private architectural blueprints without authentication.

---

# Topic 6: MongoDB Atlas, Mongoose Schemas & Fail-Closed Persistence

### 1. Purpose in CRAFTIQUE
Provides the document database schema modeling, data type validation, relationship referencing, and fail-closed persistence layer for users, service requests, quotations, and construction projects.

### 2. Actual Relevant File Paths & Key Functions
* [`server/config/db.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/config/db.js) — Connection manager, `isPlaceholderUri()`, `connectDB()`, and `isDatabaseConnected()`.
* [`server/models/User.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/User.js) — User schema (name, email, password, role).
* [`server/models/Request.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/Request.js) — Service request schema (title, budget, status, createdBy ref User).
* [`server/models/Quote.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/Quote.js) — Quotation schema (requestId ref Request, amount, timeline, status).
* [`server/models/Project.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/Project.js) — Active construction project schema (quoteId ref Quote with sparse unique index, stage enum).

### 3. Student-Friendly Explanation: How the Code Works
1. **Mongoose Schemas & Validation**: Every entity defines strict data types, required constraints, default values, and enums (e.g., project stages: `["Inception", "Civil Foundation", "Structural Framing", "MEP Installation", "Finishing", "Handover"]`).
2. **Document References (Relationships)**: Mongoose uses `ObjectId` references (`type: mongoose.Schema.Types.ObjectId, ref: "Request"`) to create relational connections between documents, enabling queries like `Quote.find({ requestId })`.
3. **Atlas Placeholder Detection & Fail-Closed Behavior**:
   * In [`server/config/db.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/config/db.js), `isPlaceholderUri()` checks if `MONGODB_URI` contains placeholder credentials like `<username>` or `<password>`.
   * If detected, the server immediately logs a notice and disables persistence without stalling network requests.
   * Routes check `isDatabaseConnected()`; if MongoDB is disconnected, mutating routes return HTTP 503 Service Unavailable rather than fabricating fake persistence.
4. **Current Persistence Verification Status**:
   > **Viva Defense Note**: In this academic environment, MongoDB Atlas connection code is fully implemented and fail-closed tested. However, live multi-node Atlas persistence **remains unverified until tested with valid connection credentials**.

### 4. Schema Relationship Diagram
```
  +------------------+         1 : N         +---------------------+
  |   User Model     | --------------------> |    Request Model    |
  |  (Homeowner /    |                       | (title, budget,     |
  |   Builder)       |                       |  attachments, etc.) |
  +------------------+                       +---------------------+
           |                                            |
           | 1 : N                                      | 1 : N
           v                                            v
  +------------------+         1 : 1         +---------------------+
  |   Project Model  | <-------------------- |     Quote Model     |
  | (quoteId unique, |                       | (amount, timeline,  |
  |  stage, status)  |                       |  status: accepted)  |
  +------------------+                       +---------------------+
```

### 5. Likely Viva Questions & Model Answers

**Q1: What is the difference between embedding documents and referencing documents in MongoDB?**  
*Model Answer*: **Embedding** stores related data directly inside a parent document as a subdocument array (e.g., `Request.attachments`), which is ideal for 1-to-few relationships accessed together. **Referencing** stores an `ObjectId` link pointing to a document in another collection (e.g., `Quote.requestId` referencing `Request`), which avoids document size limits (16MB), reduces duplication, and facilitates independent querying.

**Q2: What is the significance of `{ unique: true, sparse: true }` on `quoteId` in `server/models/Project.js`?**  
*Model Answer*: `unique: true` enforces a database-level uniqueness constraint preventing more than one project from referencing the same quotation (blocking duplicate projects). `sparse: true` ensures that documents where `quoteId` is null or undefined do not violate the uniqueness constraint.

**Q3: What does "fail-closed" mean in database architecture?**  
*Model Answer*: "Fail-closed" means that when a critical dependency (like the database) is unavailable, the application safely halts the operation and returns an explicit error (`503 Service Unavailable`) instead of falling back to a dummy in-memory store that falsely gives the user the impression that their data was persistently saved.

### 6. Demonstration & Common Pitfalls
* **Demonstration**: Show `server/config/db.js`, show `isPlaceholderUri()`, and show `npm run test:server` Section 2 asserting that invalid/placeholder URIs disable persistence cleanly without hanging.
* **Common Mistake**: Confusing Mongoose with MongoDB; MongoDB is the NoSQL document database server, while Mongoose is an Object Data Modeling (ODM) library for Node.js providing schema validation and hooks.

---

# Topic 7: React Architecture, Context State & API Client Integration

### 1. Purpose in CRAFTIQUE
Powers the interactive user interface, manages application state across components, handles form submissions, normalizes API communication, and coordinates role-specific dashboards.

### 2. Actual Relevant File Paths & Key Functions
* [`src/main.jsx`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/main.jsx) — Application bootstrap rendering `<App />` inside `React.StrictMode`.
* [`src/App.jsx`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/App.jsx) — Top-level router (`BrowserRouter`, `Routes`, `Route`, `CraftiqueProvider`).
* [`src/context/CraftiqueContext.jsx`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/context/CraftiqueContext.jsx) — Global state context, provider, and `useCraftique()` hook.
* [`src/services/api.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/services/api.js) — Centralized Axios HTTP client with request interceptors for JWT injection.
* [`src/services/quoteService.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/services/quoteService.js) & [`src/services/projectService.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/services/projectService.js) — Domain service layers.
* [`src/pages/RequestsPage.jsx`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/pages/RequestsPage.jsx) — Unified multi-tab coordination workspace (`Requests`, `Quotes`, `Projects`).

### 3. Student-Friendly Explanation: How the Code Works
1. **Central Axios Instance with Request Interceptor**: In [`src/services/api.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/services/api.js), an Axios client is configured with `baseURL: "/api"`. A request interceptor automatically retrieves the JWT token from `localStorage.getItem("craftique_token")` and attaches it to the `Authorization: Bearer <token>` header on every outgoing call.
2. **Context API State Management**: Rather than passing props down through multiple layers of components (prop drilling), [`src/context/CraftiqueContext.jsx`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/context/CraftiqueContext.jsx) manages shared state:
   * Current user profile and authentication status (`currentUser`, `isAuthenticated`).
   * Collections (`requests`, `quotes`, `projects`, `providers`).
   * Mutation actions (`addRequest`, `acceptQuote`, `advanceProject`).
   * Async feedback states (`requestsLoading`, `requestsError`, etc.).
3. **Tabbed Coordination Workspace**: [`src/pages/RequestsPage.jsx`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/pages/RequestsPage.jsx) provides a 3-tab interface:
   * **Requests**: View and submit project requests.
   * **Quotes**: View, create, accept, and reject quotations.
   * **Projects**: Monitor active construction milestones.

### 4. Request / Data Flow
```
User clicks 'Accept Quote' in QuoteSection -> Calls acceptQuote(quoteId) from Context ->
Calls quoteService.updateQuoteStatus(id, 'accepted') -> Axios adds JWT header ->
PUT /api/quotes/:id -> Server initializes Project & updates Quote ->
Returns { success: true, data: quote, project } ->
Context updates both quotes and projects arrays in state -> React re-renders UI
```

### 5. Likely Viva Questions & Model Answers

**Q1: Why use the React Context API instead of passing props (Prop Drilling)?**  
*Model Answer*: Prop drilling requires passing state and setter functions down through multiple intermediate components that don't need the data themselves. Context API creates a centralized state store accessible to any child component in the tree via a custom hook (`useCraftique()`), resulting in cleaner, maintainable, and decoupled code.

**Q2: What is an Axios Interceptor, and why is it used in CRAFTIQUE?**  
*Model Answer*: An Axios interceptor is a middleware function that intercepts HTTP requests or responses before they are handled by `then` or `catch`. CRAFTIQUE uses a request interceptor in `src/services/api.js` to automatically attach the JWT Bearer token to all outgoing requests without having to manually specify headers in every API call.

**Q3: What is the purpose of `React.StrictMode` in `src/main.jsx`?**  
*Model Answer*: `React.StrictMode` is a development-only tool that highlights potential problems in an application. It intentionally double-invokes lifecycle methods and effects to detect side-effect leaks, warns about deprecated APIs, and verifies that state updates are pure and predictable.

### 6. Demonstration & Common Pitfalls
* **Demonstration**: In the browser, open the React DevTools Components tab, inspect `<CraftiqueProvider>`, and observe `requests`, `quotes`, and `projects` state updating in real time as actions are taken.
* **Common Mistake**: Mutating state directly (e.g., `projects.push(newProject)`) instead of using setter functions or spread syntax (`setProjects(prev => [newProject, ...prev])`), which breaks React's change detection and prevents re-rendering.

---

# Topic 8: Quote Acceptance, Construction Stages & Idempotent Failure Handling

### 1. Purpose in CRAFTIQUE
Executes the business workflow: converting an agreed quote into an active construction project, advancing through sequential civil and structural milestones, and ensuring transactional consistency and idempotency during backend failures.

### 2. Actual Relevant File Paths & Key Functions
* [`server/routes/quoteRoutes.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/quoteRoutes.js) — `PUT /api/quotes/:id`, `supportsTransactions()`, and `processQuoteAcceptance()`.
* [`server/routes/projectRoutes.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/projectRoutes.js) — `PUT /api/projects/:id/stage`, `validateStageTransition()`, and `ALLOWED_STAGES`.
* [`src/components/QuoteSection.jsx`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/components/QuoteSection.jsx) — Quotation listing, issuance modal, and homeowner acceptance button.
* [`src/components/ProjectSection.jsx`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/components/ProjectSection.jsx) — Stage progression visualizer and stage advancement triggers.

### 3. Student-Friendly Explanation: How the Code Works
1. **Quote-Acceptance Consistency Hardening**:
   * Previously, if project creation failed after marking a quote as accepted, the client was falsely told the acceptance succeeded.
   * **Dual Topology Architecture**:
     * If MongoDB Atlas replica set transactions are supported, `session.startTransaction()` wraps quote updating and project creation into a single atomic ACID commit.
     * If running in standalone or dev mode, [`processQuoteAcceptance()`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/quoteRoutes.js#L30) executes a **compensating action pattern**: it initializes the project first. If project creation fails, the quote is untouched (remains `"sent"`) and returns HTTP 500. If quote save fails, the newly created project is deleted via `findByIdAndDelete()`, preventing orphan records.
2. **Duplicate Project Prevention**:
   * Repeated acceptance requests for an already accepted quote with an existing project are rejected with HTTP 400 (`"Quote has already been accepted and project is already active."`).
   * Schema-level uniqueness (`unique: true, sparse: true` on `quoteId`) blocks duplicates at the database engine level.
3. **Sequential Construction Stages**:
   * The project must advance through 6 sequential architectural phases:
     `Inception` → `Civil Foundation` → `Structural Framing` → `MEP Installation` → `Finishing` → `Handover`.
   * [`validateStageTransition()`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/projectRoutes.js#L23) enforces this server-side:
     * Stage regressions backward are rejected with HTTP 400.
     * Skipping stages forward is rejected with HTTP 400.
     * Once a project reaches `Handover`, it transitions to `status: "completed"` and becomes permanently immutable.

### 4. Stage Transition State Machine
```
[ Inception ] --------> [ Civil Foundation ] --------> [ Structural Framing ]
                                                             |
                                                             v
[ Handover (Completed) ] <------- [ Finishing ] <------- [ MEP Installation ]
```

### 5. Likely Viva Questions & Model Answers

**Q1: What is idempotency, and why is it important for quote acceptance?**  
*Model Answer*: An operation is **idempotent** if performing it once produces the exact same state as performing it multiple times. In quote acceptance, network delays might cause a homeowner to double-click "Accept Quote". Idempotent handling ensures that the server recognizes the quote has already been accepted and reuses or rejects the duplicate rather than creating two duplicate construction projects.

**Q2: How does the server enforce that projects advance sequentially?**  
*Model Answer*: In `server/routes/projectRoutes.js`, `validateStageTransition()` looks up the current stage index and the target stage index in the `ALLOWED_STAGES` array. It strictly requires `targetIdx === currentIdx + 1`. If the target index is lower, it rejects it as a backward regression; if the target index is greater than `currentIdx + 1`, it rejects it as an illegal stage skip.

**Q3: How do ACID transactions differ from the compensating action pattern?**  
*Model Answer*: ACID transactions in MongoDB replica sets provide hardware-level atomicity: if any operation fails, the database engine automatically rolls back all uncommitted operations as if they never happened. The compensating action pattern is an application-level pattern used when multi-document transactions are unsupported (e.g. standalone instances): if step 2 fails, the application explicitly runs code to undo step 1 (such as deleting the created project).

### 6. Demonstration & Common Pitfalls
* **Demonstration**: In `server/test-backend.js`, inspect Section 10 tests showing that attempting to jump from `Inception` directly to `Handover` returns HTTP 400, and attempting to modify a quote that is already `"withdrawn"` returns HTTP 400.
* **Common Mistake**: Relying solely on frontend UI disable attributes (`disabled={button}`) to prevent duplicate submissions; an attacker or faulty network can send raw HTTP requests directly to the API, so constraints must be enforced server-side.

---

# Topic 9: Testing, Verification Commands, Debugging & Security Architecture

### 1. Purpose in CRAFTIQUE
Ensures system stability, proves requirement adherence, validates edge-case handling, catches type regressions, and defends against common web application vulnerabilities (OWASP Top 10).

### 2. Actual Relevant File Paths & Key Functions
* [`server/test-backend.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/test-backend.js) — Master test suite (53 tests covering routes, auth, uploads, CastErrors, fallback, consistency, stages).
* [`package.json`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/package.json) — NPM test, lint, and build script definitions.
* [`backup/app.js.original.bak`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/backup/app.js.original.bak) & [`backup/vite.config.ts.original.bak`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/backup/vite.config.ts.original.bak) — Protected baseline backup files.

### 3. Student-Friendly Explanation: How the Code Works
1. **Automated Integration & Unit Testing**:
   * Running `npm run test:server` executes [`server/test-backend.js`](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/test-backend.js).
   * Spawns an internal server instance, tests endpoints with signed test JWTs, verifies error codes, inspects Mongoose schemas, and tests dual compensation logic.
2. **Type Checking & Linting**:
   * `npm run lint` executes `tsc --noEmit`, compiling TypeScript files and checking JSX types without generating output files, ensuring zero type regressions.
3. **Defense-in-Depth Security Decisions**:
   * **Fail-Closed Policy**: If the database is disconnected, endpoints return 503 rather than corrupting data.
   * **Sanitized Errors**: Internal stack traces and database details are suppressed in HTTP responses.
   * **Least Privilege**: Only builders can issue quotes; only project participants can view projects.
   * **Parameter Tampering Defense**: Resource ownership checks prevent User A from editing User B's requests.

### 4. Verification Test Matrix Summary

| Section | Domain Tested | Assertions | Status |
| :--- | :--- | :---: | :---: |
| **Section 1** | Baseline Route Verification (Health, Providers 404/200) | 5 | PASSED |
| **Section 2** | Atlas Placeholder & Fail-Closed Detection | 3 | PASSED |
| **Section 3** | Authentication & JWT Token Validation | 2 | PASSED |
| **Section 4** | Error Handling & Mongoose CastError Sanitization | 1 | PASSED |
| **Section 5** | Request Security, Attachment MIME & Path Traversal | 7 | PASSED |
| **Section 6** | Quote Ownership & RBAC Transition Controls | 4 | PASSED |
| **Section 7** | Project API Routes & Stage Validation | 4 | PASSED |
| **Section 8** | Authentication Fallback Security & Production Guards | 5 | PASSED |
| **Section 9** | Route Authorization & Cross-User Security Matrix | 7 | PASSED |
| **Section 10** | Batch 3A Consistency, Compensation & Stage Transitions | 15 | PASSED |
| **Total** | **Comprehensive Full-Stack Backend Security Suite** | **53 / 53** | **100% PASSED** |

### 5. Likely Viva Questions & Model Answers

**Q1: What are Mongoose `CastError` exceptions, and why is handling them a security requirement?**  
*Model Answer*: A `CastError` occurs when a user passes an invalid ID string (e.g. `/api/requests/123-not-valid`) that Mongoose cannot convert into a 24-character hexadecimal `ObjectId`. If unhandled, it triggers an uncaught 500 error that leaks database framework internals and stack traces. CRAFTIQUE's centralized error handler intercepts `CastError` and returns a sanitized HTTP 400 Bad Request.

**Q2: How do you verify the integrity of critical backup files in a production or audit workflow?**  
*Model Answer*: By calculating cryptographic hashes (such as SHA-256). In CRAFTIQUE, running `Get-FileHash -Algorithm SHA256` on `backup/app.js.original.bak` and `backup/vite.config.ts.original.bak` produces exact hash matches, proving mathematically that protected baseline assets have not been altered or tampered with.

**Q3: How does CRAFTIQUE defend against the OWASP Top 10 Broken Access Control vulnerability?**  
*Model Answer*: By enforcing authorization checks at the controller level on every state-changing route. It does not assume that a valid JWT token grants universal access; it verifies that `req.user.id` matches the document's `createdBy` or participant fields (`homeownerId`, `providerId`), returning HTTP 403 Forbidden if a user attempts to access or modify resources belonging to others.

### 6. Demonstration & Common Pitfalls
* **Demonstration**: Run `npm run test:server` live in the terminal. Show that 53 tests run cleanly and return exit code 0. Then run `npm run lint` to prove type safety.
* **Common Mistake**: Testing only the "happy path" (successful user flows). Examiners will look for how your application behaves under failure conditions: invalid tokens, expired sessions, non-existent IDs, and offline databases.

---

## 10-Minute Academic Viva Defense Cheat Sheet

| Time | Topic | What to Say / Show |
| :---: | :--- | :--- |
| **Min 0 - 2** | **Project Overview & Architecture** | Explain CRAFTIQUE as an architectural construction coordination platform. Show hybrid architecture: MPA for static exploration (`index.html`) and React SPA for dashboards (`/react.html`). |
| **Min 2 - 4** | **Backend, Express & Security** | Show `server/index.js` and `server/middleware/`. Highlight JWT token authentication (`requireAuth`), role guards (`requireRole`), and sanitized CastError handling. |
| **Min 4 - 6** | **Database & Consistency Hardening** | Open `server/routes/quoteRoutes.js`. Explain `supportsTransactions()` and the compensating rollback pattern that prevents quote-acceptance inconsistency. Mention fail-closed design and unverified live Atlas status. |
| **Min 6 - 8** | **File Uploads & Stage Milestones** | Open `server/middleware/upload.js` and `server/routes/projectRoutes.js`. Show MIME whitelist and path traversal defense. Show sequential stage progression (`Inception` to `Handover`). |
| **Min 8 - 10** | **Live Demonstration & Test Results** | Run `npm run test:server` (53/53 passed), run `npm run lint` (clean), and show the 3-tab coordination workspace in the browser (`/requests`). |

---
*CRAFTIQUE Academic Full-Stack Viva Guide — Fully aligned with actual source code.*
