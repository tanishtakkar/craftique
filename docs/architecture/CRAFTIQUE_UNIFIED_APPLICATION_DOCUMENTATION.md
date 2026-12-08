# CRAFTIQUE — UNIFIED APPLICATION DOCUMENTATION

**Document Title**: Complete Application Consolidation & Migration Architecture  
**Unified Entry Point**: `http://localhost:3000/craftique/`  
**Backend API Entry Point**: `http://localhost:5000/api`  
**Visual Source of Truth**: Application A — Legacy Dark-Gold Architectural UI (`index.html`, `login.html`, `signup.html`, `explore.html`, `about.html`, `homeowner/index.html`, `builder/index.html`, `professional/index.html`, `css/custom.css`)  
**Functionality Source of Truth**: Application B — React Service Layer (`src/services/*.js`) + Express Backend (`server/**`) + MongoDB (`server/models/*.js`)

---

## 1. Executive Summary

Previously, the CRAFTIQUE project maintained two separate frontend applications:
1. **Application A (Legacy Static Application at `/craftique/`)**: Featured the approved dark-gold architectural aesthetic (`#121518`, `#171b20`, `#c8a46a`, `#f1ede5`), multi-page navigation, and role-specific Command Center workspaces, but operated exclusively against isolated browser `localStorage` without calling the Express API or shared services.
2. **Application B (React Application at `/craftique/react`)**: Contained the production service layer (`apiClient.js`, `authService.js`, `quoteService.js`, `projectService.js`, `feedService.js`), JWT session management, Multer blueprint uploads, role-based access control, atomic/compensating quote-to-project initialization, and sequential 6-stage project tracking, but used an unapproved React UI.

This consolidation unifies both applications into **ONE cohesive CRAFTIQUE application served at `http://localhost:3000/craftique/`**. The legacy HTML/CSS visual presentation is 100% preserved while its JavaScript layer (`js/ui.js`, `js/auth.js`, `js/requests.js`, `js/quotes.js`, `js/projects.js`, `js/app.js`) is directly wired to the shared service layer (`src/services/*.js`), Express REST API (`http://localhost:5000/api`), and MongoDB models.

---

## 2. Previous Dual-Application Architecture

```mermaid
flowchart TD
  subgraph Dual["Previous Split Architecture"]
    direction TB
    A["Application A: Legacy UI (/craftique/)<br/>index.html, login.html, signup.html, explore.html,<br/>homeowner/, builder/, professional/"]
    A_JS["Legacy JS (js/*.js)<br/>Isolated localStorage / sessionStorage only"]
    B["Application B: React SPA (/craftique/react)<br/>react.html -> src/App.jsx (Unapproved UI)"]
    B_SVC["React Service Layer (src/services/*.js)<br/>apiClient, authService, quoteService, projectService, feedService"]
    API["Express Backend API (http://localhost:5000/api)<br/>JWT Auth, Multer Upload, RBAC, Routes"]
    DB[("MongoDB Atlas<br/>User, Request, Quote, Project")]

    A --> A_JS
    B --> B_SVC
    B_SVC --> API
    API --> DB
  end
```

---

## 3. Unified Target Architecture

```mermaid
flowchart TD
  subgraph Unified["Unified CRAFTIQUE Architecture (/craftique/)"]
    UI["Legacy Architectural HTML/CSS Presentation Layer<br/>index.html | login.html | signup.html | explore.html | about.html<br/>homeowner/index.html | builder/index.html | professional/index.html"]
    JS["Integrated JavaScript Functionality Layer<br/>js/app.js | js/ui.js | js/auth.js | js/requests.js | js/quotes.js | js/projects.js"]
    SVC["Shared API Client & Service Layer<br/>src/services/apiClient.js | authService.js | quoteService.js | projectService.js | feedService.js"]
    EXP["Express Backend Server (server/index.js on Port 5000)<br/>/api/health | /api/auth | /api/providers | /api/requests | /api/quotes | /api/projects"]
    MONGO[("MongoDB Database (craftique)<br/>User | RequestModel | Quote | Project")]

    UI --> JS
    JS --> SVC
    SVC --> EXP
    EXP --> MONGO
  end
```

---

## 4. Visual Preservation Strategy

1. **Zero Layout or Theme Alteration**: All 8 HTML entry points (`index.html`, `login.html`, `signup.html`, `explore.html`, `about.html`, `homeowner/index.html`, `builder/index.html`, `professional/index.html`) and `css/custom.css` retain their exact dark-gold architectural palette (`#121518` primary obsidian, `#171b20` secondary slate, `#20252b` card surface, `#c8a46a` brushed gold accent, `#f1ede5` alabaster text), typography (`Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`), grid patterns, cards, modals, and responsive breakpoints.
2. **Dark-Theme Alignment in Dynamic DOM Rendering**: All dynamically rendered HTML in `js/requests.js`, `js/quotes.js`, and `js/projects.js` (provider cards, request pipeline rows, attachment download pills, quote cards, and 6-stage project cards) has been aligned with the legacy dark-gold classes (`bg-[#121518]`, `bg-[#171b20]`, `border-white/10`, `text-[#c8a46a]`, `btn-arch-primary`, `btn-arch-outline`).
3. **Targeted UI Additions Within Legacy Styling**:
   - `login.html`: Added the 3-card role selector (`HOMEOWNER`, `BUILDER`, `PROFESSIONAL`) matching `signup.html`'s `role-select-card` pattern, plus one-click Demo Credential autofill pills (`amanjot@craftique.local`, `vikram@apexstructural.local`, `maya@architects.local`).
   - `explore.html`: Added the optional **Architectural Blueprint / Attachment** file input (`#request-attachment` for `.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`, max 5 MB) inside `#request-form`, and integrated the **Live Architectural & Structural Feed** section (`#architectural-bulletins`) powered by `src/services/feedService.js`.
   - `homeowner/index.html`, `builder/index.html`, `professional/index.html`: Integrated interactive 6-stage project progression cards (`#homeowner-projects-grid`, `#builder-projects-list`, `#pro-projects-list`).

---

## 5. React Functionality Extracted and Integrated

| React Module / Service | Extracted Capabilities | Integrated Legacy Target |
|---|---|---|
| [src/services/apiClient.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/services/apiClient.js) | Axios instance (`http://localhost:5000/api`), 10s timeout, `Bearer` JWT request interceptor, `setAuthToken`, `getAuthToken`, automatic session/localStorage token restoration on page load, `normalizeApiError` | [js/ui.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/ui.js), [js/requests.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/requests.js) |
| [src/services/authService.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/services/authService.js) | `loginUser`, `registerUser`, `DEMO_USERS`, `VALID_ROLES`, email/password/role validation, fail-closed security policy when backend is offline, development demo fallback (`isDemoFallback: true`) | [js/auth.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/auth.js), [login.html](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/login.html), [signup.html](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/signup.html) |
| [src/services/quoteService.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/services/quoteService.js) | `fetchQuotes` (`GET /api/quotes`), `submitQuote` (`POST /api/quotes`), `updateQuoteStatus` (`PUT /api/quotes/:id` for `accepted`, `rejected`, `withdrawn`) | [js/quotes.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/quotes.js) |
| [src/services/projectService.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/services/projectService.js) | `ALLOWED_STAGES` (`Inception` → `Civil Foundation` → `Structural Framing` → `MEP Installation` → `Finishing` → `Handover`), `fetchProjects` (`GET /api/projects`), `updateProjectStage` (`PUT /api/projects/:id/stage`) | [js/projects.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/projects.js) |
| [src/services/feedService.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/services/feedService.js) | `fetchBulletins` live architectural feed with category filtering (`all`, `Structural`, `Architecture`, `Interior`, `MEP`) and automatic resilience fallback to `MOCK_BULLETINS` | [js/requests.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/requests.js), [explore.html](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/explore.html) |

---

## 6. File-by-File Changes

1. **[src/services/apiClient.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/src/services/apiClient.js)**:
   - Added `restorePersistedToken()` and `getAuthToken()` so that when navigating across multi-page HTML entry points (`login.html` → `homeowner/index.html` → `explore.html`) or refreshing the browser (`F5`), the user's JWT token stored in `sessionStorage` / `localStorage` (`craftique_current_user`) is automatically attached to the Axios `Authorization: Bearer <token>` interceptor.
2. **[js/ui.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/ui.js)**:
   - Connected `setCurrentUser`, `getCurrentUser`, and `clearCurrentUser` to `setAuthToken` from `src/services/apiClient.js`.
   - Seeded provider metadata from `INITIAL_PROVIDERS` in `src/data/mockData.js`.
   - Updated `updateFilterButtonStyles` to use the legacy dark-gold pill classes (`bg-[#c8a46a] text-[#121518]`).
   - Added `CRAFTIQUE.showToast(message, type)` for non-intrusive dark-gold toast notifications.
3. **[js/auth.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/auth.js)**:
   - Replaced local-only `handleSignup` with async `registerUser()` (`POST /api/auth/register`), storing the returned user + JWT token and redirecting to the user's role workspace.
   - Replaced local-only `handleLogin` with async `loginUser()` (`POST /api/auth/login`), supporting role selection, device persistence (`#login-remember`), backend JWT authentication, and controlled development demo fallback (`DEMO_USERS`).
   - Added click handlers in `initializeLoginPage` for the demo quick-fill buttons on `login.html`.
4. **[js/requests.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/requests.js)**:
   - Added `syncProvidersFromBackend()` (`GET /api/providers`) and `openProviderModal()` (`GET /api/providers/:id`).
   - Connected `handleRequestSubmit()` to `POST /api/requests` with `FormData` support for Multer blueprint uploads (`#request-attachment`) as well as JSON payloads.
   - Added `syncRequestsFromBackend()` (`GET /api/requests`), `updateRequestStatus()` (`PUT /api/requests/:id/status`), `deleteHomeownerRequest()` (`DELETE /api/requests/:id`), and `downloadAttachment()` (`GET /api/requests/:id/attachment/:filename` with `responseType: "blob"`).
   - Added `renderBulletinsFeed()` powered by `fetchBulletins()` from `src/services/feedService.js`.
5. **[js/quotes.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/quotes.js)**:
   - Added `syncQuotesFromBackend()` (`GET /api/quotes` via `fetchQuotes()`).
   - Connected `handleQuoteSubmit()` to `submitQuote()` (`POST /api/quotes`).
   - Connected `updateQuoteDecision()` to `updateQuoteStatus()` (`PUT /api/quotes/:id` with `"accepted"` or `"rejected"`), triggering automatic project initialization on quote acceptance.
   - Added `withdrawProviderQuote()` (`PUT /api/quotes/:id` with `"withdrawn"`) for Builders and Professionals.
6. **[js/projects.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/projects.js)**:
   - Added `syncProjectsFromBackend()` (`GET /api/projects` via `fetchProjects()`).
   - Added `advanceProjectStage()` (`PUT /api/projects/:id/stage` via `updateProjectStage()`), enforcing sequential progression across the 6 stages (`Inception`, `Civil Foundation`, `Structural Framing`, `MEP Installation`, `Finishing`, `Handover`).
   - Rendered interactive 6-stage project cards in `homeowner/index.html`, `builder/index.html`, and `professional/index.html`.
7. **[js/app.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/js/app.js)**:
   - Updated `CRAFTIQUE.initApp` to orchestrate async initialization of auth state, provider directory, request pipelines, quote management, and project stage management.
8. **[login.html](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/login.html), [explore.html](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/explore.html), [homeowner/index.html](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/homeowner/index.html), [builder/index.html](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/builder/index.html), [professional/index.html](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/professional/index.html)**:
   - Added role selector and demo autofill buttons to `login.html`; added blueprint attachment input and live architectural feed section to `explore.html`; added live project tracking containers to `homeowner/index.html`, `builder/index.html`, and `professional/index.html`.
9. **[server/models/Request.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/Request.js), [server/models/Quote.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/Quote.js), [server/models/Project.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/Project.js), [server/routes/requestRoutes.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/requestRoutes.js), [server/routes/quoteRoutes.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/routes/quoteRoutes.js)**:
   - Added optional metadata fields (`providerId`, `providerName`, `providerRole`, `projectType`, `homeownerId`, `homeownerName`, `location`, `budget`, `timeline`, `scope`, `notes`) so full context from the legacy UI is persisted in MongoDB without altering any existing validation rules or breaking any of the 53 backend tests.
10. **[vite.config.ts](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/vite.config.ts)**:
    - Configured `/craftique/react` requests to redirect (`302`) to `/craftique/index.html`, unifying the user entry point at `/craftique/`.

---

## 7. Authentication and Session Flow

1. **Registration (`signup.html` → `js/auth.js` → `src/services/authService.js` → `POST /api/auth/register`)**:
   - Validates `name` (≥ 2 chars), `email` (regex), `password` (≥ 6 chars), `confirmPassword` match, `role` (`homeowner`, `builder`, `professional`), and `termsAccepted`.
   - When MongoDB is connected, hashes password with `bcryptjs` (10 salt rounds), creates the `User` document, signs a 7-day JWT token, stores `{ id, name, email, role, location, token }` in `sessionStorage` (`craftique_current_user`), calls `setAuthToken(token)`, and redirects to the role's workspace (`homeowner/index.html`, `builder/index.html`, or `professional/index.html`).
   - When the database is disconnected, `registerUser` fails closed (`HTTP 503`) and displays an explicit error banner without creating fake accounts.
2. **Login (`login.html` → `js/auth.js` → `src/services/authService.js` → `POST /api/auth/login`)**:
   - Submits `{ email, password, role }` to `POST /api/auth/login`.
   - On `HTTP 200`, persists the user session and JWT token (`sessionStorage`, plus `localStorage` if "Remember this device" is checked), attaches the `Bearer` token to `apiClient`, and redirects to the role's workspace.
   - If the backend/database is unreachable in development mode, `loginUser` evaluates the strict whitelist of 3 demo accounts (`amanjot@craftique.local`, `vikram@apexstructural.local`, `maya@architects.local` with `Password@123`), returning a session flagged with `isDemoFallback: true` and `token: null`. Arbitrary emails or wrong passwords are always rejected.
3. **Portal Protection (`CRAFTIQUE.protectPortal()` in `js/auth.js`)**:
   - Every role portal (`body[data-portal-role="homeowner|builder|professional"]`) validates the active session on load. Unauthenticated users are redirected to `../login.html`; cross-role accesses are automatically redirected to the user's authorized workspace.

---

## 8. Request Management Flow

1. **Creation (`explore.html` → `CRAFTIQUE.handleRequestSubmit` in `js/requests.js` → `POST /api/requests`)**:
   - Homeowner selects a provider in `explore.html`, opens `#provider-detail-modal`, fills `#request-form` (`title`, `projectType`, `location`, `budget`, `description`), and optionally attaches a blueprint file (`#request-attachment`).
   - If a file is attached, `js/requests.js` constructs a `FormData` payload with field `"attachment"` and dispatches `POST /api/requests` (`multipart/form-data`).
   - Backend Multer middleware (`server/middleware/upload.js`) validates MIME + extension (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`, max 5 MB), and `validateFileSignature` in `server/routes/requestRoutes.js` inspects the first 12 magic bytes (`%PDF-`, PNG `89 50 4E 47`, JPEG `FF D8 FF`, WebP `RIFF...WEBP`).
2. **Listing, Triage & Deletion (`homeowner/index.html`, `builder/index.html`, `professional/index.html`)**:
   - `CRAFTIQUE.syncRequestsFromBackend()` fetches `GET /api/requests` and merges with local state.
   - Builders and Professionals can **Accept** (`PUT /api/requests/:id/status` → `"Scope Approved"`) or **Decline** incoming requests, and download attached blueprints (`GET /api/requests/:id/attachment/:filename` with Bearer JWT token).
   - Homeowners can track status in `#homeowner-requests-table`, download their attachments, or delete their own requests (`DELETE /api/requests/:id`).

---

## 9. Provider Directory Flow

- **Directory Listing (`explore.html` → `CRAFTIQUE.syncProvidersFromBackend` → `GET /api/providers`)**:
  - Fetches the 6 verified builders and architectural professionals from `/api/providers`, displaying their rating, completed project count, specialties, category, and location in `#provider-grid`.
- **Search, Category Filter & Sorting**:
  - Supports real-time text search (`#explore-search-input`), category pills (`All`, `Builders`, `Architects`, `Interior Designers`, `Electricians`, `Carpenters`, `Plumbers`), and sorting (`Recommended`, `Name A–Z`, `Recently Added`).
- **Provider Dossier Modal (`CRAFTIQUE.openProviderModal` → `GET /api/providers/:id`)**:
  - Fetches provider specification details from `/api/providers/:id` and renders `#provider-detail-modal` with role-aware access control for `#request-form`.

---

## 10. Quote Management Flow

1. **Quote Submission (`builder/index.html` & `professional/index.html` → `js/quotes.js` → `src/services/quoteService.js` → `POST /api/quotes`)**:
   - Once a Builder or Professional accepts a request, clicking **Create Quote** opens `#quote-modal`.
   - Submitting `#quote-creation-form` validates positive `amount`, `timeline`, and `description` (≥ 20 chars), and calls `submitQuote()` (`POST /api/quotes`).
2. **Provider Quote Withdrawal (`PUT /api/quotes/:id` with `{ status: "withdrawn" }`)**:
   - Issuing Builders/Professionals can click **Withdraw** on any pending `"sent"` quote card to transition its status to `"withdrawn"`.
3. **Homeowner Quote Review & Decision (`homeowner/index.html` → `#quote-detail-modal` → `PUT /api/quotes/:id`)**:
   - Homeowners click **Review Proposal →** on any quote card in `#homeowner-quotes-grid` to inspect full commercial terms in `#quote-detail-modal`.
   - Clicking **Accept Quote** or **Decline Quote** opens `#quote-confirmation-box`. Confirming calls `updateQuoteStatus(quoteId, "accepted" | "rejected")`.

---

## 11. Project Management Flow

1. **Automatic Project Initialization on Quote Acceptance (`processQuoteAcceptance` in `server/routes/quoteRoutes.js`)**:
   - When a Homeowner accepts a quote (`PUT /api/quotes/:id` with `{ status: "accepted" }`), the backend atomically (via MongoDB transaction on replica sets or compensating rollback on standalone topologies) updates the quote to `"accepted"` and creates a `Project` document at `stage: "Inception"` and `status: "active"` (enforced by a sparse unique index on `quoteId`).
2. **Sequential 6-Stage Progression (`js/projects.js` → `src/services/projectService.js` → `PUT /api/projects/:id/stage`)**:
   - Both Homeowner (`#homeowner-projects-section` in `homeowner/index.html`) and Builder/Professional (`#active-projects` in `builder/index.html`, `#current-projects` in `professional/index.html`) workspaces render interactive project cards showing all 6 stages:
     1. `Inception` (16%)
     2. `Civil Foundation` (33%)
     3. `Structural Framing` (50%)
     4. `MEP Installation` (68%)
     5. `Finishing` (85%)
     6. `Handover` (100% — marks project `status: "completed"`)
   - Clicking **Advance to `<Next Stage>` →** calls `updateProjectStage(projectId, nextStage)` (`PUT /api/projects/:id/stage`), which strictly enforces sequential stage advancement (no skipping stages, no backward regression, and immutability once `Handover` is reached).

---

## 12. API Endpoint Mapping

| HTTP Method & Endpoint | Frontend Service / Module | Purpose & Authorization |
|---|---|---|
| `GET /api/health` | `apiClient` | Server & MongoDB connection health check (`200 OK`) |
| `POST /api/auth/register` | `authService.registerUser` → `js/auth.js` | Register new user account, hash password, issue JWT (`201 Created` / `503` if DB offline) |
| `POST /api/auth/login` | `authService.loginUser` → `js/auth.js` | Authenticate user credentials & role, issue JWT (`200 OK` / `401` / `403` / `503`) |
| `GET /api/auth/me` | `apiClient` (`requireAuth`) | Verify active JWT session and return user profile |
| `GET /api/providers` | `js/requests.js` (`syncProvidersFromBackend`) | Retrieve verified builders & professionals directory |
| `GET /api/providers/:id` | `js/requests.js` (`openProviderModal`) | Retrieve single provider dossier by ID |
| `GET /api/requests` | `js/requests.js` (`syncRequestsFromBackend`) | Retrieve service requests sorted newest first |
| `POST /api/requests` | `js/requests.js` (`handleRequestSubmit`) | Create service request + optional Multer blueprint upload (`requireAuth`) |
| `PUT /api/requests/:id/status` | `js/requests.js` (`updateRequestStatus`) | Update request status (`Pending Review`, `Under Evaluation`, `Scope Approved`) |
| `DELETE /api/requests/:id` | `js/requests.js` (`deleteHomeownerRequest`) | Delete request & clean up unreferenced attachment files (Owner only) |
| `GET /api/requests/:id/attachment/:filename` | `js/requests.js` (`downloadAttachment`) | Protected blueprint download with path-traversal guard (`requireAuth`, Owner/Provider) |
| `GET /api/quotes` | `quoteService.fetchQuotes` → `js/quotes.js` | List quotes filtered by authenticated user's role (`homeownerId` or `providerId`) |
| `POST /api/quotes` | `quoteService.submitQuote` → `js/quotes.js` | Submit commercial quotation (`requireAuth`, `requireRole("builder", "professional")`) |
| `PUT /api/quotes/:id` | `quoteService.updateQuoteStatus` → `js/quotes.js` | Accept/reject quote (Homeowner) or withdraw quote (Provider); initializes `Project` on accept |
| `GET /api/projects` | `projectService.fetchProjects` → `js/projects.js` | List active/completed projects for participant Homeowner or Provider |
| `GET /api/projects/:id` | `apiClient` (`requireAuth`) | Retrieve single project details (Participant check enforced) |
| `PUT /api/projects/:id/stage` | `projectService.updateProjectStage` → `js/projects.js` | Advance project stage sequentially (`Inception` → ... → `Handover`) |

---

## 13. Database Model Mapping

| Mongoose Model | File Path | Key Schema Fields | Used By Unified Frontend Modules |
|---|---|---|---|
| `User` | [server/models/User.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/User.js) | `name`, `email` (unique), `passwordHash`, `role` (`homeowner`, `builder`, `professional`), `location`, `comparePassword()` | `js/auth.js`, `src/services/authService.js` |
| `RequestModel` | [server/models/Request.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/Request.js) | `title`, `serviceType`, `projectType`, `location`, `budget`, `description`, `status`, `createdBy`, `creatorName`, `homeownerId`, `homeownerName`, `providerId`, `providerName`, `providerRole`, `attachments[]` | `js/requests.js` |
| `Quote` | [server/models/Quote.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/Quote.js) | `requestId`, `homeownerId`, `homeownerName`, `providerId`, `providerName`, `providerRole`, `title`, `projectType`, `location`, `budget`, `amount`, `timeline`, `description`, `notes`, `status` (`sent`, `accepted`, `rejected`, `withdrawn`) | `js/quotes.js`, `src/services/quoteService.js` |
| `Project` | [server/models/Project.js](file:///c:/Users/91762/Downloads/craftique-main/craftique-main/server/models/Project.js) | `title`, `requestId`, `quoteId` (sparse unique), `homeownerId`, `homeownerName`, `providerId`, `providerName`, `providerRole`, `projectType`, `location`, `budget`, `timeline`, `scope`, `notes`, `stage` (6 sequential stages), `status` (`active`, `completed`, `paused`) | `js/projects.js`, `src/services/projectService.js` |

---

## 14. Routing and Entry Point Consolidation

- **Primary Unified Entry Point**: `http://localhost:3000/craftique/` (serves `index.html`).
- **Consolidated Page Routes**:
  - `http://localhost:3000/craftique/index.html` — Landing Page
  - `http://localhost:3000/craftique/explore.html` — Provider Directory, Direct Request Dispatch & Live Architectural Feed
  - `http://localhost:3000/craftique/login.html` — Role-Aware Sign In & Demo Quick-Fill
  - `http://localhost:3000/craftique/signup.html` — Account Registration
  - `http://localhost:3000/craftique/about.html` — Platform Architecture & Standards
  - `http://localhost:3000/craftique/homeowner/index.html` — Homeowner Command Center
  - `http://localhost:3000/craftique/builder/index.html` — Builder Operations Center
  - `http://localhost:3000/craftique/professional/index.html` — Professional Practice Center
- **Legacy `/craftique/react` Redirection**: Requests to `/craftique/react` are automatically redirected (`302`) to `/craftique/index.html` by the Vite middleware in `vite.config.ts`, while `src/services/**` remains the active service layer imported by `js/*.js`.

---

## 15. Security and Validation Checks

1. **JWT Authentication & Expiry (`server/middleware/auth.js`)**: Protected endpoints verify `Authorization: Bearer <token>` using `jwt.verify()`. Tampered tokens return `401 Invalid authentication token`; expired tokens return `401 Session expired`.
2. **Role-Based Access Control (`server/middleware/roles.js` & `js/auth.js`)**: Only `builder` and `professional` roles can issue quotes (`POST /api/quotes`); only `homeowner` accounts can accept/reject quotes; portal pages enforce `CRAFTIQUE.protectPortal()`.
3. **Multer Upload & Magic-Byte Signature Verification (`server/middleware/upload.js` & `server/routes/requestRoutes.js`)**: Enforces 5 MB limit, extension/MIME whitelist (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`), and binary file header inspection (`validateFileSignature`) to block spoofed executables.
4. **Attachment Path-Traversal Protection**: `GET /api/requests/:id/attachment/:filename` rejects `..`, `/`, and `\` with `HTTP 400` and verifies ownership/role before serving files.
5. **Fail-Closed Offline Policy (`src/services/authService.js` & `server/routes/*.js`)**: When MongoDB is disconnected, write endpoints return `HTTP 503` without faking persistence, and `loginUser` blocks arbitrary credentials (allowing only the 3 whitelisted demo accounts in non-production mode).

---

## 16. Removed or Deprecated Duplicate Logic

- Deprecated isolated `localStorage`-only authentication in `js/auth.js` in favor of `loginUser` and `registerUser` from `src/services/authService.js`.
- Deprecated unstyled/light-mode dynamic table/card templates in `js/requests.js` and `js/quotes.js` in favor of unified dark-gold architectural templates matching `css/custom.css`.
- Deprecated separate user navigation to `/craftique/react` by redirecting `/craftique/react` to `/craftique/index.html`.

---

## 17. Build, Test, and Runtime Verification

### Feature Migration & Verification Matrix

| Feature | Legacy UI Element | React Logic / Service Source | Backend Route | Final Unified File | Verification Status |
|---|---|---|---|---|---|
| Landing Page & Navigation | `index.html`, `#main-header` | `apiClient` session restore | `GET /api/health` | `index.html`, `js/auth.js` | Verified |
| User Registration | `signup.html` (`#signup-form`) | `authService.registerUser` | `POST /api/auth/register` | `js/auth.js` | Verified |
| User Login & Demo Quick-Fill | `login.html` (`#login-form`) | `authService.loginUser`, `DEMO_USERS` | `POST /api/auth/login` | `login.html`, `js/auth.js` | Verified |
| JWT Session Persistence | All pages (`sessionStorage`/`localStorage`) | `apiClient.setAuthToken` / `restorePersistedToken` | `GET /api/auth/me` | `src/services/apiClient.js`, `js/ui.js` | Verified |
| Role-Based Portal Protection | `homeowner/`, `builder/`, `professional/` | `protectPortal`, `VALID_ROLES` | `requireAuth`, `requireRole` | `js/auth.js` | Verified |
| Provider Directory & Filtering | `explore.html` (`#provider-grid`) | `apiClient.get("/providers")` | `GET /api/providers` | `js/requests.js` | Verified |
| Provider Specification Modal | `explore.html` (`#provider-detail-modal`) | `apiClient.get("/providers/:id")` | `GET /api/providers/:id` | `js/requests.js` | Verified |
| Live Architectural Bulletins Feed | `explore.html` (`#architectural-bulletins`) | `feedService.fetchBulletins` | Live External / Fallback | `explore.html`, `js/requests.js` | Verified |
| Service Request Creation + Multer Upload | `explore.html` (`#request-form`, `#request-attachment`) | `apiClient.post("/requests", FormData)` | `POST /api/requests` | `explore.html`, `js/requests.js` | Verified |
| Protected Blueprint Download | Request tables (`📎 Blueprint` button) | `apiClient.get(..., { responseType: "blob" })` | `GET /api/requests/:id/attachment/:filename` | `js/requests.js` | Verified |
| Request Status Triage (Accept/Decline) | `builder/index.html`, `professional/index.html` | `apiClient.put("/requests/:id/status")` | `PUT /api/requests/:id/status` | `js/requests.js` | Verified |
| Homeowner Request Deletion | `homeowner/index.html` (`Delete` button) | `apiClient.delete("/requests/:id")` | `DELETE /api/requests/:id` | `js/requests.js` | Verified |
| Provider Quote Submission | `#quote-modal` (`#quote-creation-form`) | `quoteService.submitQuote` | `POST /api/quotes` | `js/quotes.js` | Verified |
| Provider Quote Withdrawal | `#builder-quotes-grid`, `#pro-quotes-grid` | `quoteService.updateQuoteStatus(..., "withdrawn")` | `PUT /api/quotes/:id` | `js/quotes.js` | Verified |
| Homeowner Quote Accept / Reject | `homeowner/index.html` (`#quote-detail-modal`) | `quoteService.updateQuoteStatus` | `PUT /api/quotes/:id` | `js/quotes.js` | Verified |
| Atomic Project Initialization | Quote Acceptance Confirmation | `processQuoteAcceptance` | `PUT /api/quotes/:id` | `server/routes/quoteRoutes.js`, `js/quotes.js` | Verified |
| 6-Stage Sequential Project Tracking | `#homeowner-projects-section`, `#active-projects`, `#current-projects` | `projectService.fetchProjects`, `updateProjectStage`, `ALLOWED_STAGES` | `GET /api/projects`, `PUT /api/projects/:id/stage` | `js/projects.js`, Portal HTMLs | Verified |

---

## 18. How to Run the Unified Project

1. **Install Dependencies**:
   ```bash
   cd craftique-main
   npm install
   ```
2. **Start the Express Backend Server (Port 5000)**:
   ```bash
   npm run server
   ```
3. **Start the Vite Frontend Server (Port 3000)**:
   ```bash
   npm run dev
   ```
4. **Open the Unified Application**:
   - Navigate to `http://localhost:3000/craftique/`
5. **Run Verification Suites**:
   ```bash
   npm run build
   npm run lint
   node server/test-backend.js
   ```

---

## 19. Viva / Architecture Explanation Notes

- **How does the legacy multi-page frontend share state and services with the React service layer?**  
  All 8 HTML entry points load `<script type="module" src="js/app.js"></script>` (bundled by Vite). `js/ui.js`, `js/auth.js`, `js/requests.js`, `js/quotes.js`, and `js/projects.js` directly import ES modules from `src/services/apiClient.js`, `src/services/authService.js`, `src/services/quoteService.js`, `src/services/projectService.js`, and `src/services/feedService.js`.
- **How are JWT tokens preserved across multi-page navigation?**  
  When `loginUser` or `registerUser` succeeds, `CRAFTIQUE.setCurrentUser(user)` stores the user object (including `user.token`) in `sessionStorage` (and `localStorage` if remembered). On every page load, `restorePersistedToken()` in `src/services/apiClient.js` and `CRAFTIQUE.getCurrentUser()` in `js/ui.js` automatically re-hydrate `authToken` into the Axios `Authorization: Bearer <token>` request interceptor.
- **How is data consistency guaranteed when a Homeowner accepts a Quote?**  
  `PUT /api/quotes/:id` invokes `processQuoteAcceptance()` in `server/routes/quoteRoutes.js`, which uses a MongoDB multi-document session transaction when connected to a replica set (such as MongoDB Atlas) or a two-phase compensating rollback when running on a standalone topology, combined with a sparse unique index on `Project.quoteId` to prevent duplicate project creation.

