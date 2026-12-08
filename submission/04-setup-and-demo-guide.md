# CRAFTIQUE — Setup, Installation & Live Demonstration Guide

This guide provides exact, verified instructions to install, configure, run, and demonstrate the CRAFTIQUE application locally.

---

## 1. Prerequisites

- **Node.js**: v18.x or v20.x+ (ESM support enabled via `"type": "module"` in `package.json`)
- **npm**: v9.x or v10.x+
- **Web Browser**: Google Chrome, Microsoft Edge, or Firefox (modern ES modules support)
- **Database (Choose One)**:
  - **Local Development (Zero External Setup)**: Uses the built-in persistent WiredTiger MongoDB fallback (`mongodb-memory-server`) stored at `server/.mongodb-data` when `ALLOW_LOCAL_DB_FALLBACK=true` in `NODE_ENV=development`.
  - **Production / Cloud**: MongoDB Atlas cluster with your deployment IP whitelisted in *Network Access*.

---

## 2. Installation Commands

Clone or navigate into the project directory and install all dependencies:

```bash
cd craftique-main
npm install
```

---

## 3. Environment Configuration

Copy `.env.example` to `.env` in the project root and configure your values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/craftique?retryWrites=true&w=majority
ALLOW_LOCAL_DB_FALLBACK=true
JWT_SECRET=replace_with_a_secure_random_server_secret_at_least_32_characters
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE_BYTES=5242880
UPLOAD_DIR=./server/uploads
CLIENT_ORIGIN=http://localhost:3000
VITE_API_URL=http://localhost:5000/api
```

### Important Environment Rules (`server/config/env.js`)
- **`NODE_ENV=development` + `ALLOW_LOCAL_DB_FALLBACK=true`**: Attempts primary `MONGODB_URI` first; if unreachable (e.g., Atlas IP not whitelisted), starts a persistent local WiredTiger MongoDB instance stored in `server/.mongodb-data` so all data persists across server restarts.
- **`NODE_ENV=production`**: Strictly **prohibits** local DB fallback and demo account seeding. Requires a valid, non-placeholder `MONGODB_URI` and a strong `JWT_SECRET` (≥ 32 characters); otherwise aborts startup immediately (fail-fast).

---

## 4. Database Setup & Startup

### Step A — Start the Backend API Server (Terminal 1)
```bash
npm run server
```
Expected console confirmation:
- `[CRAFTIQUE SERVER] Running on http://localhost:5000 in development mode`
- `[CRAFTIQUE SERVER] Database Status: connected (local-persistent)` *(or `(atlas)` when Atlas IP is whitelisted)*

Verify health via browser or terminal:
```bash
curl http://localhost:5000/api/health
```
Expected JSON response includes `"status": "ok"`, `"database": "connected"`, and `"databaseMode": "local-persistent"` (or `"atlas"`).

### Step B — Start the Unified Frontend Dev Server (Terminal 2)
```bash
npm run dev
```
Open the unified application in your browser at:
- **Main Entry URL**: `http://localhost:3000/craftique/`

*(Note: Legacy `/craftique/react` URLs automatically redirect via HTTP `302` to the unified `/craftique/` pages.)*

---

## 5. Seeded Demo Accounts (Development Mode Only)

When running in `NODE_ENV=development`, `ensureDemoUsersSeeded()` in `server/routes/authRoutes.js` automatically seeds the following verified demo accounts on first startup:

| Role | Name | Email | Password | Portal URL |
| :--- | :--- | :--- | :--- | :--- |
| **Homeowner** | Amanjot Singh | `amanjot@craftique.local` | `Password@123` | `/craftique/homeowner/index.html` |
| **Builder** | Vikram Malhotra | `vikram@apexstructural.local` | `Password@123` | `/craftique/builder/index.html` |
| **Professional** | Ar. Maya Sharma | `maya@architects.local` | `Password@123` | `/craftique/professional/index.html` |

Additional seeded directory accounts (password: `password123`): `apex@craftique.demo`, `northline@craftique.demo`, `urbanframe@craftique.demo` (Builders); `maya@craftique.demo`, `arjun@craftique.demo` (Professionals).

---

## 6. Recommended Live Viva Demonstration Flow

1. **Landing & Explore (Guest / Homeowner)**:
   - Open `http://localhost:3000/craftique/` and showcase the unified dark architectural UI.
   - Navigate to **Explore Network** (`/craftique/explore.html`) to show the vetted provider directory and the embedded React 19 `TechnicalBulletinsIsland`.
2. **Homeowner Portal**:
   - Sign in at `/craftique/login.html` as `amanjot@craftique.local` / `Password@123`.
   - Submit a new construction service request under **My Requests** (optionally attach a PDF/PNG architectural drawing).
3. **Builder Portal & Competitor Privacy**:
   - Sign out and sign in as `vikram@apexstructural.local` / `Password@123`.
   - Point out that **Explore Network** is removed from Builder navigation (and manually navigating to `/craftique/explore.html` redirects back; `GET /api/providers` returns `HTTP 403`).
   - Open **Incoming Requests**, locate Amanjot's new request, and submit a structured **Quotation** (price, timeline, scope).
4. **Quote Acceptance & Single Project Initialization**:
   - Sign back in as Homeowner (`amanjot@craftique.local`), open **Received Quotes**, and click **Accept Quotation**.
   - Show that the linked Request status automatically updates to **Scope Approved** and exactly **one** Active Project is created at stage **Inception**.
5. **React 19 6-Stage Project Tracking**:
   - Open **Active Projects** (powered by React 19 `ProjectsTrackerIsland`), advance the project sequentially (`Inception → Civil Foundation → ... → Handover`), and verify that both Homeowner and Builder see the synchronized stage in real time after reload.
6. **Automated Test Verification (Optional Live Proof)**:
   - Run `npm run test:e2e` (29/29), `npm run lint` (0 errors), and `npm run build` live in the terminal.

---

## 7. Troubleshooting Guide

| Symptom | Likely Cause | Resolution |
| :--- | :--- | :--- |
| `/api/health` shows `database: "disconnected"` | `MONGODB_URI` is unreachable (Atlas IP not whitelisted) and `ALLOW_LOCAL_DB_FALLBACK` is not `true`. | For local development, set `ALLOW_LOCAL_DB_FALLBACK=true` in `.env` and restart `npm run server`. For production, whitelist your server IP in MongoDB Atlas Network Access. |
| `SSL alert number 80` in backend logs | Current IP address is blocked by MongoDB Atlas IP Access List. | Add your current IP in MongoDB Atlas → *Network Access*, or use `ALLOW_LOCAL_DB_FALLBACK=true` for local dev. |
| `EADDRINUSE: port 5000` or `3000` | An existing server process is already running on that port. | Stop the existing Node/Vite process before restarting `npm run server` or `npm run dev`. |
| `npm run test:server` fails on port 5000 | Live `npm run server` is already occupying port 5000, or live DB is connected during fail-closed tests. | Stop the running backend server first, then run `npm run test:server` with a placeholder `MONGODB_URI` so fail-closed tests run cleanly, then restart `npm run server`. |
| `403 Forbidden` on `/api/providers` | Logged in as `builder` or `professional`. | Expected behavior — competitor-privacy RBAC intentionally blocks providers from browsing competing provider profiles. Log in as a `homeowner` or log out to view Explore Network. |
