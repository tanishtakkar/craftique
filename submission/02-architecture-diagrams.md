# CRAFTIQUE — System & Architecture Diagrams

This document presents the verified architectural, communication, security, lifecycle, and database entity-relationship diagrams corresponding directly to the implemented CRAFTIQUE codebase.

---

## 1. Overall System Architecture

```mermaid
flowchart TB
    subgraph Client["Client Tier (Browser — Unified /craftique/ App)"]
        MPA["Unified MPA Pages<br/>index, login, signup, explore, about<br/>homeowner/, builder/, professional/"]
        Islands["Embedded React 19 Islands<br/>ProjectsTrackerIsland.jsx<br/>TechnicalBulletinsIsland.jsx"]
        ClientServices["Frontend API & Auth Services<br/>js/services/* & src/services/*"]
        MPA --> Islands
        MPA --> ClientServices
        Islands --> ClientServices
    end

    subgraph Server["Application Tier (Node.js + Express — Port 5000)"]
        MW["Global Middleware<br/>CORS, Security Headers, JSON Parser"]
        AuthMW["Auth & RBAC Middleware<br/>requireAuth (JWT), requireRole, authRateLimiter"]
        UploadMW["File Upload Guard<br/>Multer (5MB) + Magic-Byte Signature Check"]

        subgraph Routes["REST API Routers"]
            RHealth["GET /api/health"]
            RAuth["/api/auth"]
            RProv["/api/providers<br/>(403 for Builder/Pro)"]
            RReq["/api/requests"]
            RQuote["/api/quotes"]
            RProj["/api/projects"]
        end

        ErrMW["Centralized Error Handler<br/>notFoundHandler & errorHandler"]

        MW --> AuthMW
        AuthMW --> Routes
        RReq --> UploadMW
        Routes --> ErrMW
    end

    subgraph Data["Data & Storage Tier"]
        Mongoose["Mongoose ODM<br/>Schemas, Enums, Unique & Compound Indexes"]
        MongoAtlas["Production: MongoDB Atlas<br/>(Fail-Fast Required in NODE_ENV=production)"]
        MongoLocal["Dev Fallback: Local Persistent WiredTiger<br/>server/.mongodb-data (ALLOW_LOCAL_DB_FALLBACK=true)"]
        Uploads["Local Disk Storage<br/>server/uploads/ (PDF, PNG, JPG, WebP)"]

        Mongoose --> MongoAtlas
        Mongoose -. "Dev Fallback Only" .-> MongoLocal
    end

    ClientServices -- "HTTPS / HTTP REST (JSON + Bearer JWT)" --> MW
    Routes --> Mongoose
    UploadMW --> Uploads
```

---

## 2. Frontend, React Islands, Express, and MongoDB Communication

```mermaid
sequenceDiagram
    participant Browser as Browser (/craftique/ Portal)
    participant AppJS as js/app.js + mountIslands.jsx
    participant ReactIsland as React 19 ProjectsTrackerIsland
    participant Express as Express API (Port 5000)
    participant MongoDB as MongoDB (Mongoose ODM)

    Browser->>AppJS: Load portal HTML (body[data-portal-role])
    AppJS->>AppJS: Verify JWT session & role guard
    AppJS->>ReactIsland: createRoot(container).render(<ProjectsTrackerIsland role=... />)
    ReactIsland->>Express: GET /api/projects (Authorization: Bearer <JWT>)
    Express->>Express: requireAuth() verifies JWT signature & expiry
    Express->>MongoDB: Project.find({ homeownerId | providerId }).sort({ createdAt: -1 })
    MongoDB-->>Express: Participant-scoped Project documents
    Express-->>ReactIsland: 200 OK { success: true, data: [...] }
    ReactIsland-->>Browser: Render 6-stage architectural milestone tracker

    Note over Browser,MongoDB: User clicks "Advance Stage" (e.g., Inception -> Civil Foundation)
    Browser->>ReactIsland: Click stage progression action
    ReactIsland->>Express: PUT /api/projects/:id/stage { stage: "Civil Foundation" }
    Express->>MongoDB: Project.findById(id)
    Express->>Express: Verify participant + validateStageTransition()
    Express->>MongoDB: Save updated stage (and status="completed" at Handover)
    MongoDB-->>Express: Updated Project document
    Express-->>ReactIsland: 200 OK { success: true, data: project }
    ReactIsland-->>Browser: Synchronized UI update across Homeowner & Provider
```

---

## 3. Authentication & Role-Based Access Control (RBAC)

```mermaid
flowchart LR
    Req["Incoming HTTP Request"] --> HasRoute{"Protected<br/>Endpoint?"}
    HasRoute -- "Public (/api/health, /api/auth/login, /register)" --> RateLimit["authRateLimiter<br/>(Login / Register)"]
    RateLimit --> Bcrypt["bcryptjs.compare / hash<br/>(10 Salt Rounds)"]
    Bcrypt --> IssueJWT["Sign JWT<br/>{ id, email, role, name }"]

    HasRoute -- "GET /api/providers" --> OptJWT{"Bearer JWT<br/>Present?"}
    OptJWT -- "No Token (Public Guest)" --> AllowProv["200 OK<br/>Provider Directory"]
    OptJWT -- "role == homeowner" --> AllowProv
    OptJWT -- "role == builder OR professional" --> Block403["403 Forbidden<br/>Competitor Privacy Guard"]

    HasRoute -- "Protected (/requests, /quotes, /projects)" --> VerifyJWT["requireAuth()<br/>Verify Bearer JWT"]
    VerifyJWT -- "Missing / Invalid / Expired" --> Block401["401 Unauthorized"]
    VerifyJWT -- "Valid Token" --> RoleCheck{"requireRole() &<br/>Ownership Check"}

    RoleCheck -- "Homeowner" --> HoPerm["Create/Edit/Delete Own Requests<br/>Accept/Reject Own Quotes<br/>View/Track Own Projects"]
    RoleCheck -- "Builder / Professional" --> ProvPerm["View Incoming Requests<br/>Submit/Withdraw Own Quotes<br/>Track & Advance Assigned Projects"]
    RoleCheck -- "Wrong Role or Non-Participant (IDOR)" --> BlockIDOR["403 Forbidden"]
```

---

## 4. Complete Request → Quote → Acceptance → Project Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PendingReview : Homeowner creates Request (POST /api/requests)

    state "Request Lifecycle" as ReqPhase {
        PendingReview : Pending Review
        UnderEvaluation : Under Evaluation
        Declined : Declined
        ScopeApproved : Scope Approved

        PendingReview --> UnderEvaluation : Provider reviews
        PendingReview --> Declined : Provider declines
        UnderEvaluation --> Declined : Provider declines
    }

    state "Quotation Lifecycle" as QuotePhase {
        QuoteSent : Quote Sent (POST /api/quotes)
        QuoteRejected : Quote Rejected
        QuoteWithdrawn : Quote Withdrawn
        QuoteAccepted : Quote Accepted (PUT /api/quotes/:id)

        QuoteSent --> QuoteRejected : Homeowner rejects
        QuoteSent --> QuoteWithdrawn : Provider withdraws
        QuoteSent --> QuoteAccepted : Homeowner accepts
    }

    PendingReview --> QuoteSent : Builder/Pro submits Quote (409 if duplicate active)
    QuoteAccepted --> ScopeApproved : Auto-update linked Request

    state "Project 6-Stage Sequential Lifecycle" as ProjPhase {
        Inception : 1. Inception (status: active)
        CivilFoundation : 2. Civil Foundation
        StructuralFraming : 3. Structural Framing
        MEPInstallation : 4. MEP Installation
        Finishing : 5. Finishing
        Handover : 6. Handover (status: completed, immutable)

        Inception --> CivilFoundation
        CivilFoundation --> StructuralFraming
        StructuralFraming --> MEPInstallation
        MEPInstallation --> Finishing
        Finishing --> Handover
    }

    QuoteAccepted --> Inception : Single Project created (unique sparse quoteId)
    Handover --> [*]
```

---

## 5. Database Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        String name
        String email UK
        String passwordHash
        String role "homeowner | builder | professional"
        String location
        String companyName
        Date createdAt
        Date updatedAt
    }

    REQUEST {
        ObjectId _id PK
        ObjectId createdBy FK
        String homeownerId
        String homeownerName
        String providerId
        String providerName
        String providerRole
        String title
        String serviceType
        String projectType
        String location
        String budget
        String description
        String status "Pending Review | Under Evaluation | Scope Approved | Declined"
        Array attachments "Embedded Attachment subdocuments"
        Date createdAt
        Date updatedAt
    }

    QUOTE {
        ObjectId _id PK
        ObjectId requestId FK
        String homeownerId
        String homeownerName
        String providerId
        String providerName
        String providerRole "builder | professional"
        String title
        String projectType
        String location
        String budget
        Number amount
        String timeline
        String description
        String notes
        String status "sent | accepted | rejected | withdrawn"
        Date createdAt
        Date updatedAt
    }

    PROJECT {
        ObjectId _id PK
        ObjectId requestId FK
        ObjectId quoteId UK "Unique Sparse Index"
        String homeownerId
        String providerId
        String homeownerName
        String providerName
        String providerRole
        String title
        String projectType
        Number budget
        String timeline
        String scope
        String notes
        String location
        String stage "Inception -> ... -> Handover"
        String status "active | completed | paused"
        Date createdAt
        Date updatedAt
    }

    USER ||--o{ REQUEST : "creates (homeowner)"
    REQUEST ||--o{ QUOTE : "receives"
    USER ||--o{ QUOTE : "submits (builder / professional)"
    QUOTE ||--o| PROJECT : "initializes exactly one"
    REQUEST ||--o| PROJECT : "transitions to"
    USER ||--o{ PROJECT : "participates as homeowner or provider"
```
