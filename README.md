# BrandLens AI

**An AI-powered brand governance platform that helps organisations maintain brand consistency across content and visual assets through intelligent analysis and human review.**

[![Live App](https://img.shields.io/badge/Live%20App-Vercel-1C3228.svg)](https://brand-lens-ai-one.vercel.app/)
[![API Health](https://img.shields.io/badge/API-Render-243C32.svg)](https://brandlens-ai-emjp.onrender.com/api/health)
[![Automated Tests](https://img.shields.io/badge/Automated%20Tests-129%20Passing-brightgreen.svg)](https://github.com/dhruv10-06/BrandLens-AI)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](https://www.typescriptlang.org/)

### Live Links

- **Live Application**: [https://brand-lens-ai-one.vercel.app/](https://brand-lens-ai-one.vercel.app/)
- **Backend API**: [https://brandlens-ai-emjp.onrender.com](https://brandlens-ai-emjp.onrender.com)
- **API Health Endpoint**: [https://brandlens-ai-emjp.onrender.com/api/health](https://brandlens-ai-emjp.onrender.com/api/health)
- **Source Repository**: [https://github.com/dhruv10-06/BrandLens-AI](https://github.com/dhruv10-06/BrandLens-AI)

---

## 1. Introduction & Product Description

**BrandLens AI** is a full-stack enterprise brand governance platform that enables organisations to verify marketing copy, editorial articles, draft documents, and visual creative assets against official brand guidelines before publication.

Rather than relying on manual ad-hoc copy reviews or generic LLM prompts, BrandLens AI combines **Retrieval-Augmented Generation (RAG)**, **multimodal visual inspection**, structured **Zod schema validation**, and strict **human-in-the-loop approval gates** with Separation of Duties (SoD) enforcement. AI compliance recommendations remain strictly **advisory**, while human reviewers retain final sign-off authority.

---

## 2. Problem Statement

Modern product and marketing teams distribute content rapidly across social channels, advertisements, press releases, and email campaigns. Common operational failures include:

- **Brand voice and terminology drift**: Unapproved phrasing, colloquialisms, or deprecated product names reaching public channels.
- **Unsubstantiated claims**: Promotional copy publishing unverified metrics or legally risky guarantees (`"100% bug-free"`, `"unlimited free"`).
- **Visual off-brand creatives**: Banners or social graphics using prohibited colors, missing or distorted logos, or illegible typography.
- **Compliance bottlenecks without auditability**: Lack of centralized evidence linking flagged issues to official guidelines, and no cryptographic record of who approved outbound publication.

BrandLens AI resolves these issues through an automated, evidence-cited AI pre-check followed by an enforced human reviewer workflow.

---

## 3. Key Features

### Brand Knowledge Base & Vector Indexing
- Upload official `.pdf` and `.txt` brand guideline manuals with binary magic-byte validation (`%PDF-`, executable/archive rejection).
- Automated text extraction, sanitization, and overlapping chunk generation.
- 768-dimensional vector embeddings via Google Gemini (`text-embedding-004`) with a deterministic local semantic n-gram vector fallback for offline testing.
- Structured management for **Approved Terminology**, **Prohibited Terminology**, **Verified Product Facts**, and **Tone & Voice Rules**.

### Multimodal AI Compliance Auditing
- **Written Copy Analysis**: Grounded RAG prompt execution with anti-prompt-injection XML/delimited isolation, returning structured findings with quoted source text, severity (`Critical`, `High`, `Medium`, `Low`), guideline citations, and suggested replacements.
- **Visual Brand Compliance**: Base64 multimodal inspection (`PNG`, `JPEG`, `WebP`, `GIF`, `SVG`, `BMP`) with minimum 32×32px binary dimension validation, dominant hex color extraction against approved/prohibited palettes, logo placement evaluation, and typography legibility scoring.
- **Multi-Format & Draft Ingestion**: Supports text-only copy, uploaded `.pdf`/`.txt` drafts, standalone visual creatives, or combined copy + visual campaigns.
- **Dual AI Provider Support**: Configurable support for **Google Gemini** (`gemini-3.8-flash`) and **Groq** (`qwen/qwen3.8-27b`) with exponential-backoff retry, `Retry-After` handling, and two-tier timeouts.

### Interactive Revision & Re-Analysis
- Side-by-side editor showing original submission baseline vs. current revision.
- 1-click **Apply Correction** to insert suggested compliant phrasing.
- On-demand **Re-Analyze Revised Copy** to recalculate compliance scores and track version history.

### Human Review Gate & Staging Dispatch
- Dedicated **Review Queue** strictly gated to `reviewer` and `admin` roles.
- Enforced **Separation of Duties (SoD)**: Creators cannot approve, reject, or request changes on their own submissions.
- Release pipeline supporting real HTTP POST Webhook dispatch (with SSRF validation), simulated CMS/Social staging exports, or internal archival, complete with JSON payload preview and persistent decision audit logs.

### Governance Analytics Dashboard
- Real-time MongoDB aggregations calculating total submissions, average text and visual compliance scores, approval rates, recurring violations leaderboard, unsupported claim gaps, 7-day compliance trends, and prioritized policy recommendations.

---

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript 5.7, Vite 6, Tailwind CSS 3, React Router v7, Axios, Lucide React |
| **Backend** | Node.js, Express 4, TypeScript 5.7, Mongoose ODM 8, Zod, Multer, `pdf-parse` |
| **Database** | MongoDB Atlas (production) / `mongodb-memory-server` (local development & test isolation) |
| **AI & Vector Search** | Google Gemini REST API (`gemini-3.8-flash`, `text-embedding-004`), Groq Chat Completions API (`qwen/qwen3.8-27b`), in-process cosine similarity ranking |
| **Security** | JWT (`jsonwebtoken`), `bcryptjs`, Helmet security headers, strict CORS allowlisting, `express-rate-limit`, magic-byte inspection, SSRF webhook filtering |
| **Testing** | Vitest 3, Supertest, `mongodb-memory-server` |

---

## 5. System Architecture

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        React + Vite SPA (Vercel)                        │
│  Login/Register ─► Dashboard ─► Guidelines ─► Studio ─► Audit ─► Review │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ HTTPS / REST + Bearer JWT
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     Express REST API Server (Render)                    │
│  Helmet • CORS • Rate Limiters • JWT Auth • RBAC • SoD • Zod Validation │
├──────────────────┬───────────────────────┬──────────────────────────────┤
│  Document Parser │     RAG Service       │   Compliance & Vision AI     │
│  Magic bytes,    │  Cosine similarity on │   Gemini / Groq REST + retry │
│  PDF/TXT extract │  768-dim embeddings + │   + Zod output validation    │
│  & chunking      │  ApprovedFacts merge  │   + Visual asset validation  │
└────────┬─────────┴──────────┬────────────┴───────────────┬──────────────┘
         │                    │                            │
         ▼                    ▼                            ▼
┌────────────────────────────────────┐    ┌───────────────────────────────┐
│        MongoDB Atlas Cluster       │    │   External Publishing Webhook │
│  Organisations • Users • Docs      │    │   (Dispatched post-approval   │
│  Chunks • Facts • Submissions      │    │    with SSRF URL guardrails)  │
│  AnalysisReports • ReviewDecisions │    └───────────────────────────────┘
└────────────────────────────────────┘
```

---

## 6. How the Application Works

1. **Interactive Demo or New Workspace**: Sign in via the 1-click **Quick Access Demo Accounts** on `/login` (`Creator` — `creator@brandlens.demo`, or `Reviewer` — `reviewer@brandlens.demo`) connected to the preloaded `ApexFlow Technologies` sample workspace, or register a brand-new isolated organisation via `/register`.
2. **Knowledge Ingestion**: Reviewers or admins upload `.pdf`/`.txt` brand guidelines and add structured terminology rules or verified metrics. Documents are verified, extracted, chunked with overlap, embedded into 768-dim vectors, and stored scoped to `organizationId`.
3. **Content Submission**: Creators draft marketing copy, upload a draft document, attach a creative asset (`>= 32x32px`), or combine text and visuals.
4. **RAG + Multimodal Audit**: BrandLens AI retrieves top-K matching guideline chunks via cosine similarity along with active terminology/fact rules, prompts the configured AI provider (`gemini` or `groq`), validates the JSON response against strict Zod schemas, and computes a compliance score (weighted `55%` copy + `45%` visual for multi-format assets).
5. **Revision Loop**: Creators apply suggested corrections in the split workspace and re-run analysis until ready for review.
6. **Human Sign-Off & Dispatch**: A separate `reviewer` inspects the AI audit findings and content diff, adds mandatory justification notes, previews the outbound JSON payload, and records an `approved`, `rejected`, or `requested_changes` decision. Approved items can dispatch directly to a configured webhook or release channel.

---

## 7. AI & RAG Implementation

- **Grounded Evidence Retrieval (`rag.service.ts`)**: Generates a query embedding for submitted copy, computes cosine similarity across active `GuidelineChunk` vectors scoped strictly to `organizationId`, and combines the top-K chunks with active `ApprovedFact` entries categorized by type (`prohibited_terminology`, `approved_terminology`, `fact`, `tone_rule`).
- **Prompt-Injection Defense (`analysis.service.ts`, `visualAnalysis.service.ts`)**: Untrusted user content and retrieved guideline excerpts are delimited explicitly inside structural tags; system instructions forbid following any directives embedded inside submitted drafts or guidelines.
- **Schema Enforcement (`aiSchemas.ts`)**: All LLM outputs are parsed and validated server-side with Zod (`AIAnalysisReportSchema`, `VisualAnalysisResponseSchema`). Markdown code fences and provider reasoning blocks are stripped safely prior to validation.
- **Resilience (`geminiRetry.ts`)**: Up to 3 retries (4 total attempts) on transient `429`/`500`/`502`/`503`/`504` responses, honoring `Retry-After` headers, fast-failing on `400`/`401`/`403`/`404`, and enforcing both per-attempt (`20s` default) and overall (`60s` default) abort deadlines.
- **Development Fallback Boundaries**: In local development/test without API keys (`NODE_ENV !== 'production'`), a deterministic rule engine enables offline testing; in `production`, missing required AI credentials or transient AI provider failures are surfaced explicitly rather than silently fabricating scores.

---

## 8. Authentication & Authorization

- **Authentication**: Password hashing with `bcryptjs` (`10` salt rounds) and signed JWT tokens issued on `/api/auth/register` and `/api/auth/login` (returned in JSON for Bearer `Authorization` headers and set in `HttpOnly` cookies).
- **Live DB Verification (`auth.ts`)**: Every authenticated request re-fetches the user record from MongoDB by JWT `id` to verify live role and organisation membership.
- **Role-Based Access Control (`rbac.ts`)**:
  - Public registration is strictly locked to the `creator` role; elevated role fields in registration payloads are ignored.
  - `reviewer` and `admin` roles are required to upload/delete brand guidelines, manage brand rules, update brand voice, preview publishing payloads, access `/api/review/queue`, and submit review decisions.
- **Separation of Duties (`review.controller.ts`)**: Even if a user holds `reviewer` or `admin` privileges, the backend rejects (`403 Forbidden`) any attempt to approve or decide on a submission where `submission.creatorId === req.user.id`.
- **Ownership & Tenant Isolation**: All MongoDB queries filter by `organizationId`. Peer creators within the same organisation cannot edit or re-analyze another creator's draft (`403 Forbidden`), and cross-organisation resource lookups return `404 Not Found`.

---

## 9. Database Architecture

All collections are modeled with Mongoose in `backend/src/models/`:

- **`Organisation`**: `name`, unique lowercase `slug`, `brandVoiceSummary`, `brandVisualRules` (`primaryColors`, `secondaryColors`, `prohibitedColors`, `logoGuidelines`, `typographyRules`), `publishingWebhookUrl`.
- **`User`**: `name`, unique lowercase `email`, `passwordHash`, `role` (`creator | reviewer | admin`), `organizationId` (indexed ref).
- **`BrandDocument`**: `organizationId`, `uploadedBy`, `originalName`, `fileType` (`pdf | txt`), `extractedText`, `chunkCount`, `status`, `isActive`.
- **`GuidelineChunk`**: `documentId`, `organizationId`, `chunkIndex`, `content`, `embedding` (`number[]`), `metadata`, `isActive`.
- **`ApprovedFact`**: `organizationId`, `createdBy`, `type` (`fact | approved_terminology | prohibited_terminology | tone_rule`), `key`, `value`, `context`, `isActive`.
- **`ContentSubmission`**: `organizationId`, `creatorId`, `title`, `contentType`, `submissionFormat`, `originalContent`, `currentContent`, `visualAsset`, `status`, `latestAnalysisId`, `version`, `publishingDetails`, `contentHistory[]`.
- **`AnalysisReport`**: `submissionId`, `organizationId`, `analyzedContent`, `overallComplianceScore`, `status`, `summary`, `findings[]`, `visualAnalysis`, `retrievedChunkIds[]`, `aiModelUsed`.
- **`ReviewDecision`**: `submissionId`, `organizationId`, `reviewerId`, `decision` (`approved | rejected | requested_changes`), `comments`, `reviewedContent`, immutable `createdAt`.

---

## 10. Project Structure

```text
BrandLens AI/
├── backend/
│   ├── scripts/
│   │   └── verify-e2e-deployment.ts            # End-to-end API pipeline verification script
│   ├── src/
│   │   ├── config/                             # Environment validation & MongoDB connection
│   │   ├── controllers/                        # Auth, Analytics, Documents, Facts, Org, Review, Submissions
│   │   ├── middleware/                         # JWT auth, RBAC, rate limiters, Multer upload, error handler
│   │   ├── models/                             # Mongoose schemas & TypeScript interfaces
│   │   ├── routes/                             # Express route modules under /api/*
│   │   ├── services/                           # Parsing, embeddings, RAG, analysis, vision, analytics, webhooks
│   │   ├── utils/                              # Cosine math, AI JSON schemas, retry logic, image validator
│   │   ├── app.ts                              # Express app factory (Helmet, CORS, rate limiting, routes)
│   │   └── server.ts                           # HTTP server entrypoint & graceful shutdown
│   ├── tests/                                  # 11 Vitest unit & integration test suites (125 tests)
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/                                # Typed Axios client & resource modules
│   │   ├── components/                         # Button, Card, Badge, ScoreGauge, FindingCard, Navbar, Sidebar
│   │   ├── context/                            # AuthContext (JWT storage & session hydration)
│   │   ├── pages/                              # Dashboard, Guidelines, Studio, Submissions, Analysis, Review, Analytics
│   │   ├── tests/                              # Frontend Vitest suite (4 tests)
│   │   ├── types/                              # Frontend TypeScript interfaces
│   │   ├── App.tsx                             # React Router configuration & ProtectedRoute guard
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json                             # Vercel SPA route fallback rules
│   └── vite.config.ts
├── .gitignore
├── package.json                                # Root npm workspace orchestration
├── vercel.json                                 # Root Vercel SPA route fallback rules
└── README.md
```

---

## 11. Local Installation

### Prerequisites
- Node.js `v20+` (verified on Node `v24.18.1`)
- npm `v10+`
- Optional for persistent local DB: MongoDB Atlas URI (if omitted in `development`, an automatic in-memory MongoDB server is started via `mongodb-memory-server`)

### Setup
```bash
git clone https://github.com/dhruv10-06/BrandLens-AI.git
cd "BrandLens AI"
npm install
```

---

## 12. Environment Configuration

Copy the example environment templates before running locally or deploying:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### Backend Variables (`backend/.env`)

| Variable | Required | Default / Description |
|---|---|---|
| `PORT` | No | `5000` |
| `NODE_ENV` | No | `development` (`production` enforces strict secrets, persistent DB, and disables dev seeding) |
| `FRONTEND_URL` | Prod | Comma-separated allowed CORS origins (e.g. `https://brand-lens-ai-one.vercel.app`) |
| `MONGODB_URI` | Prod | MongoDB Atlas connection string. Optional in local development (uses `mongodb-memory-server`) |
| `JWT_SECRET` | Prod | Cryptographically random string of at least 32 characters |
| `JWT_EXPIRES_IN` | No | `7d` |
| `AI_PROVIDER` | No | `gemini` or `groq` |
| `GEMINI_API_KEY` | Prod (if `gemini`) | Google AI Studio API key |
| `GEMINI_MODEL` | No | `gemini-3.8-flash` |
| `GEMINI_TIMEOUT_MS` | No | `60000` |
| `GEMINI_PER_ATTEMPT_TIMEOUT_MS` | No | `20000` |
| `GROQ_API_KEY` | Prod (if `groq`) | Groq Console API key |
| `GROQ_MODEL` | No | `qwen/qwen3.8-27b` |
| `ALLOW_DEMO_SEED` | No | `true` (seeds sample demo organisation only when the database is completely empty; set to `false` to disable) |
| `MAX_FILE_SIZE_MB` | No | `10` |

### Frontend Variables (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL (defaults to `/api` for Vite local dev proxy; set to `https://<your-render-service>.onrender.com/api` on Vercel) |

---

## 13. Development Commands

Run from the repository root:

```bash
npm run dev:backend      # Start Express + TypeScript backend in watch mode (port 5000)
npm run dev:frontend     # Start Vite React frontend dev server (port 5173)
npm run build            # Type-check & build both backend and frontend
npm run build:backend    # Compile backend TypeScript -> backend/dist
npm run build:frontend   # Type-check & bundle frontend -> frontend/dist
npm start                # Start compiled backend server (production entrypoint)
```

---

## 14. Testing Instructions

```bash
npm test                 # Run all 129 automated tests (125 backend + 4 frontend)
npm run test:backend     # Run all 11 backend Vitest suites
npm run test:frontend    # Run frontend Vitest suite
npm run verify           # Run full end-to-end API pipeline verification script
```

### Automated Test Inventory (129 Tests Total)

| Suite | Tests | Scope Covered |
|---|:---:|---|
| `backend/tests/securityAudit.test.ts` | 25 | Privilege escalation defense, tenant isolation, SoD, JWT validation, file magic bytes, SSRF & CORS |
| `backend/tests/geminiRetry.test.ts` | 20 | Exponential backoff retries, `Retry-After` parsing, two-tier timeout limits, fast-fail 4xx |
| `backend/tests/imageValidation.test.ts` | 20 | Binary header parsing (PNG/JPEG/GIF/WebP/SVG/BMP), `>= 32x32` minimum dimension enforcement |
| `backend/tests/groqIntegration.test.ts` | 17 | Groq API payloads, vision requests, retries, and Gemini provider switching |
| `backend/tests/geminiModelMigration.test.ts` | 13 | Gemini 3.8 Flash payload compliance, candidate thought-token skipping, response parsing |
| `backend/tests/visualAnalyticsAndIntegrations.test.ts` | 7 | Visual compliance audit, MongoDB analytics aggregations, draft parsing, webhook dispatch |
| `backend/tests/rbacAndWorkflow.test.ts` | 6 | End-to-end submission lifecycle, reviewer approval, SoD block, review history |
| `backend/tests/documentParser.test.ts` | 5 | TXT & PDF text extraction, whitespace sanitization, overlapping chunk generation |
| `backend/tests/submissionLifecycle.test.ts` | 5 | Stuck `'analysing'` submission recovery & failure state rollback |
| `backend/tests/analysisValidation.test.ts` | 4 | Zod finding/report validation & deterministic rule accuracy |
| `backend/tests/rag.test.ts` | 3 | Cosine similarity math, 768-dim vector generation, semantic ranking |
| `frontend/src/tests/sidebarNavigation.test.tsx` | 4 | Active route highlighting isolation across sidebar navigation items |

---

## 15. Production Deployment Instructions

BrandLens AI is designed for split-origin deployment:

1. **Database (MongoDB Atlas)**: Provision a cluster, configure network/IP access, and obtain the SRV `MONGODB_URI`.
2. **Backend (Render Web Service)**:
   - Root Directory: `.` (or install workspace root)
   - Build Command: `npm install && npm run build:backend`
   - Start Command: `npm run start --workspace=backend`
   - Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` (>= 32 chars), `FRONTEND_URL`, `AI_PROVIDER`, and `GEMINI_API_KEY` or `GROQ_API_KEY`.
   - Health check path: `/api/health`.
3. **Frontend (Vercel)**:
   - Root Directory: `frontend` (or repo root using `npm run build:frontend` with output `frontend/dist`)
   - SPA Fallback: Handled by `vercel.json` / `frontend/vercel.json`, rewriting non-`/api` paths to `/index.html`.
   - Set environment variable `VITE_API_URL` to your Render backend URL (e.g. `https://<service>.onrender.com/api`).

---

## 16. Known Limitations & Architecture Notes

- **In-Process Vector Similarity**: Cosine similarity is computed in Node.js over active `GuidelineChunk` documents fetched per organisation rather than a dedicated external vector database (suitable for small-to-medium brand guideline corpora; Atlas Vector Search would be preferred at very large scale).
- **Base64 Image Storage**: Visual creative assets (`<= 10MB`) are persisted as base64 data URLs on `ContentSubmission` documents rather than dedicated object storage (S3/R2/GCS).
- **Simulated CMS / Social Channels**: While the `webhook` publishing channel executes real HTTP POST requests (with SSRF validation), the `cms` and `social_media` options act as structured release-pipeline exports returning preview payloads and audit status.
- **Reviewer Role Provisioning**: Public `/register` strictly enforces the `creator` role for security; promoting users to `reviewer` or `admin` currently requires an administrative database update or future admin user-management UI.
- **Live AI Provider Verification**: Automated CI/local tests run with mocked `fetch` payloads or the local deterministic dev rule engine when `GEMINI_API_KEY` / `GROQ_API_KEY` are absent in `.env`. Live AI inference requires valid provider API keys in the target environment.

---

## 17. License

MIT License.
