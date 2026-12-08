# CRAFTIQUE — Architectural Construction Management Platform

**CRAFTIQUE** is a full-stack architectural construction and project management web platform connecting **Homeowners**, **Builders**, and **Design Professionals** (Architects & Interior Designers) across the complete residential and commercial construction lifecycle.

---

## 1. Overview & Problem Statement

Residential and commercial construction projects frequently suffer from fragmented communication, unstandardized quotations, opaque milestone tracking, and competitor privacy leaks on open directories.

CRAFTIQUE addresses these challenges with a unified, database-backed platform that enforces structured state transitions from initial service request submission through competitive quotation evaluation, single-source-of-truth project initialization, and six-stage sequential construction milestone tracking.

---

## 2. Main Features

- **Unified Multi-Page Application (`/craftique/`) with Embedded React 19 Islands**: Cohesive dark matte-charcoal and champagne-gold architectural interface embedding interactive React 19 islands (`ProjectsTrackerIsland`, `TechnicalBulletinsIsland`) without splitting into separate applications.
- **Strict Role-Based Access Control (RBAC) & Competitor Privacy**: Dedicated portals for Homeowner, Builder, and Professional roles; authenticated Builders and Professionals are blocked (`HTTP 403`) from browsing competing provider profiles.
- **Persistent MongoDB Data Layer**: Authoritative Mongoose schemas with unique/compound indexes for Users, Service Requests (with magic-byte validated blueprint uploads), Quotations (duplicate-guarded `HTTP 409`), and Projects (`unique sparse quoteId`).
- **Six-Stage Sequential Project Governance**: Enforces `Inception → Civil Foundation → Structural Framing → MEP Installation → Finishing → Handover` with terminal immutability and synchronized cross-role visibility.
- **Account Profile Management & Live Workspace Controls**: Authenticated profile updates (`PUT /api/auth/me`), live workspace search (`Ctrl+K` / `⌘K`), and database-derived activity timelines.

---

## 3. Role Workflows

- **Homeowner**: Register/sign in → browse verified providers on **Explore Network** → create and manage construction service requests (optional PDF/PNG/JPG/WebP blueprints) → compare received quotations → accept or decline quotes (acceptance initializes exactly one Project at `Inception` and updates the linked Request to `Scope Approved`) → track real-time 6-stage progress.
- **Builder**: Register/sign in to the **Builder Workspace** (competitor directory disabled) → evaluate incoming homeowner requests → submit and manage structured quotations (price, timeline, scope) → advance awarded projects sequentially through all six construction stages.
- **Professional (Architect / Interior Designer)**: Register/sign in to the **Professional Workspace** (competitor directory disabled) → review architectural and design briefs → submit fee proposals → track and progress awarded design commissions.

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Vite 6 (MPA mode), React 19 (Islands), Tailwind CSS, Modular ES JavaScript, TypeScript (`tsc --noEmit`) |
| **Backend** | Node.js (ESM), Express 4, Multer, `bcryptjs`, `jsonwebtoken`, CORS |
| **Database** | MongoDB + Mongoose 9 (MongoDB Atlas in production; optional local persistent WiredTiger fallback strictly for development via `ALLOW_LOCAL_DB_FALLBACK=true`) |

---

## 5. System Architecture

1. **Presentation Tier (Port `3000` in dev / `dist/` in prod)**: Unified Vite MPA pages under `/craftique/` (`index.html`, `login.html`, `signup.html`, `explore.html`, `about.html`, `homeowner/`, `builder/`, `professional/`) paired with modular ES services (`js/`, `src/services/`) and React 19 Islands (`src/islands/`).
2. **Application Tier (Express REST API — Port `5000`)**: Stateless REST API (`/api/health`, `/api/auth`, `/api/providers`, `/api/requests`, `/api/quotes`, `/api/projects`) with JWT verification, role/ownership guards, rate limiting, upload signature validation, domain services (`server/services/`), and centralized error sanitization.
3. **Data Tier (MongoDB)**: Four Mongoose collections (`users`, `requests`, `quotes`, `projects`) plus validated blueprint attachment storage (`server/uploads/`).

---

## 6. Repository Structure

```text
craftique-main/
├── index.html, login.html, signup.html, explore.html, about.html
├── homeowner/          # Homeowner portal entry point
├── builder/            # Builder portal entry point
├── professional/       # Professional portal entry point
├── css/                # Shared architectural design tokens & styles
├── js/                 # Modular frontend application logic
├── src/
│   ├── islands/        # React 19 Islands & mount orchestrator
│   ├── services/       # Shared Axios API clients
│   └── data/           # Directory provider definitions
├── server/
│   ├── config/         # Environment validation & MongoDB connection
│   ├── middleware/     # Auth, RBAC, upload & centralized error handling
│   ├── models/         # Mongoose schemas (User, Request, Quote, Project)
│   ├── routes/         # Express REST routers
│   ├── services/       # Domain services (quoteService)
│   ├── utils/          # Reusable helpers (fileValidation, tokenHelper)
│   ├── index.js        # Express server entry point
│   ├── test-backend.js # Unit & security audit test suite (53 tests)
│   └── test-e2e-lifecycle.js # Live MongoDB E2E suite (29 tests)
├── docs/
│   ├── README.md       # Documentation index
│   ├── architecture/   # Implementation map & unified architecture docs
│   ├── reports/        # Engineering & project audit reports
│   └── viva/           # Complete codebase viva guides (MD, DOCX, PDF)
├── submission/         # Academic submission package & genuine screenshots
├── package.json, package-lock.json
├── vite.config.ts, tsconfig.json, netlify.toml
└── .env.example, .gitignore
```

---

## 7. Installation & Environment Setup

### Prerequisites
- **Node.js** v18+ / v20+
- **npm** v9+
- **MongoDB Atlas** cluster (or local dev fallback via `ALLOW_LOCAL_DB_FALLBACK=true`)

### Install Dependencies
```bash
npm install
```

### Configure Environment Variables
Copy `.env.example` to `.env` and fill in your values (never commit `.env`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/craftique?retryWrites=true&w=majority
ALLOW_LOCAL_DB_FALLBACK=true
JWT_SECRET=<replace_with_a_secure_random_secret_at_least_32_characters>
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE_BYTES=5242880
UPLOAD_DIR=./server/uploads
CLIENT_ORIGIN=http://localhost:3000
VITE_API_URL=http://localhost:5000/api
```

> **Production Guard**: When `NODE_ENV=production`, local database fallback and demo seeding are strictly disabled; the server fails fast if `MONGODB_URI` or `JWT_SECRET` is invalid.

---

## 8. Development, Testing & Production Commands

```bash
# Start Express Backend API (http://localhost:5000)
npm run server

# Start Unified Frontend Dev Server (http://localhost:3000/craftique/)
npm run dev

# TypeScript Check + Vite Production Build
npm run check

# Individual Quality & Test Commands
npm run lint          # TypeScript static type check (tsc --noEmit)
npm run build         # Vite multi-page production build -> dist/
npm run test:e2e      # Live MongoDB E2E lifecycle & security suite (29 tests; requires backend running)
npm run test:server   # Backend unit & fail-closed security suite (53 tests; stop port 5000 server first)
```

---

## 9. Security Considerations

- **Authentication**: Salted `bcryptjs` password hashing (10 rounds) and signed bearer JWTs verified on all protected endpoints (`HTTP 401` on invalid/expired tokens).
- **Authorization & Privacy**: Server-side role guards (`requireRole`), owner/participant IDOR checks (`HTTP 403`), authenticated homeowner request scoping, and competitor-privacy blocking (`HTTP 403` on `/api/providers` for builders and professionals).
- **Input & Upload Hardening**: NoSQL operator-injection type guards (`HTTP 400`), auth rate limiting (`HTTP 429`), 5 MB upload limits, extension whitelisting, binary magic-byte file signature checks, and path-traversal rejection.
- **HTTP Headers & Error Sanitization**: Disabled `X-Powered-By`, strict security headers (`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`), and sanitized Mongoose error responses with zero stack-trace leaks.

---

## 10. Deployment Instructions

1. **Production Environment Variables**: Configure `NODE_ENV=production`, a valid `MONGODB_URI` (MongoDB Atlas with deployment server IP whitelisted), a strong random `JWT_SECRET` (≥ 32 chars), `CLIENT_ORIGIN`, `APP_BASE_URL`, and transactional SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`).
2. **Build Static Frontend**: Run `npm run build` to emit all 8 unified MPA HTML entry points and split vendor bundles into `dist/` (compatible with Netlify via `netlify.toml` or GitHub Pages via `.github/workflows/deploy.yml`).
3. **Start Backend API**: Run `npm run server` on your Node.js host (`PORT=5000` or platform-assigned port) and confirm `GET /api/health` reports `database: "connected"` and `databaseMode: "atlas"`.

---

## 11. Known Limitations

- **Live SMTP Email Delivery Pending Credentials**: Email normalization, syntax validation, DNS MX checks, SHA-256 single-use verification tokens, expiry (`410`), replay protection (`400`), resend rate limiting (`429`), and unverified login blocking (`403`) are implemented and tested; real inbox delivery requires configuring live SMTP credentials in `.env` (unconfigured environments report `emailDelivery.configured: false` honestly without simulating delivery).
- **Provider Directory Source**: `GET /api/providers` currently serves curated directory records from `src/data/mockData.js`; migrating to MongoDB `User` queries is recommended for full multi-tenant production scale.
- **Attachments & Real-Time Updates**: Blueprint uploads are stored on local disk (`server/uploads/`); cloud object storage (S3/GCS) and WebSocket real-time notifications are recommended future enhancements.

---

## 12. Documentation

- **[Documentation Index](docs/README.md)**
- **[Academic Submission Package](submission/README.md)**
- **[Complete Project Report](submission/01-project-report.md)**
- **[Architecture & ER Diagrams](submission/02-architecture-diagrams.md)**
- **[Testing Methodology & Results](submission/03-testing-report.md)**
- **[Setup & Live Demonstration Guide](submission/04-setup-and-demo-guide.md)**
- **[Viva Voce Preparation (30 Q&A)](submission/05-viva-qa.md)**
