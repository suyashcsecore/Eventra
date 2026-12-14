# Eventra — Campus Events & Smart Entry Platform

- **Live App:** https://eventra-phi-eight.vercel.app

## Project Summary

Eventra is an intelligent campus event management and smart entry platform designed to streamline the entire event lifecycle—from AI-powered poster-to-event creation and event discovery to KMS-signed QR ticketing, offline-capable gate scanning, live communication, a per-event AI assistant, analytics, and administration. It combines a React + TypeScript web frontend, a Fastify 5 modular monolith backend, and an AWS serverless gate-entry pipeline.

---

## Repository Layout

| Directory | Description |
| --- | --- |
| `frontend/` | React 19 + TypeScript + Vite 6 web application (Eventra UI, Home Showcase, AI Chatbot) |
| `backend/` | Fastify 5 modular monolith (TypeScript, Node >= 22): `src/`, `tests/`, `scripts/` |
| `gatepass/` | npm workspace: `web` (organizer/attendee app), `scanner` (gate PWA), `ui`, `integration` |
| `docs/` | Architecture, modules, API (OpenAPI), database, security, and development guides |
| `infrastructure/` | SQL migrations, AWS IAM policy templates, SAM Lambda templates, deployment configs, `docker-compose.yml` |

---

## Frontend (`frontend/`)

Built with **React 19**, **TypeScript**, **Vite 6**, **Zustand**, **Clerk**, **Lucide React**, and **DOMPurify** (`frontend/package.json`):

- **About & Platform Overview (`src/App.tsx`, `src/onda.css`, `src/motionKit.ts`):**
  - Full-page Eventra overview showcasing the end-to-end event lifecycle, smart gate workflows, and AWS architecture cards.
  - Responsive desktop and mobile navigation (**Home**, **About**, **Upcoming Events**, **AI Chatbot**).
- **Home Showcase (`src/components/HomeModal.tsx`, `public/bakery.html`):**
  - Interactive campus showcase modal with embedded **About** and **Back to Eventra** navbar actions that smoothly return to the top of the About page.
- **Eventra AI Chatbot (`src/components/ChatbotModal.tsx`, `ChatInterface.tsx`, `ChatSidebar.tsx`, `src/data/eventraKnowledge.ts`, `src/styles/chatbot.css`):**
  - Scoped dark-theme AI assistant powered by **Groq** (`VITE_GROQ_API_KEY`, `VITE_GROQ_MODEL`) with automatic local knowledge-base fallback.
  - Includes **Gate & Entry Guide** and **FAQ & Support** tabs for attendees, volunteers, and organizers.
- **Upcoming Events:**
  - Directs users to the live campus event registration & discovery portal.
- **API Routing (`frontend/vercel.json`):**
  - Proxies `/api/:path*` to `https://eventra-backend-kuxl.onrender.com/api/:path*` and handles SPA fallback routing.

### Run Frontend Locally

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # TypeScript check + Vite production build -> dist/
npm run preview  # Preview production build locally
```

---

## Backend (`backend/`)

Fastify 5 modular monolith in TypeScript (`backend/src`), targeting **Node >= 22**:

- **Entry Points:** `src/app.ts` (Fastify app factory), `src/server.ts` (HTTP server), `src/lambda.ts` (AWS Lambda handler via `@fastify/aws-lambda`), and `src/vercel-entry.ts` (serverless entry).
- **Core Request Pipeline:** Auth guard (`aws-jwt-verify` for Cognito JWTs), role check, Zod schema validation, resource ownership hook, rate limiting (`@fastify/rate-limit`), security headers (`@fastify/helmet`), CORS (`@fastify/cors`), and standardized error envelopes.
- **Database & Migrations:** PostgreSQL (`pg`) with local migration runner (`npm run db:migrate`) and in-memory/PGlite test support (`@electric-sql/pglite` + `vitest`).

### Modules

All eleven modules are documented in [`docs/modules/MODULES.md`](docs/modules/MODULES.md):

| # | Module | Code |
| --- | --- | --- |
| 01 | Authentication & Role Management | `backend/src/modules/auth` |
| 02 | Organizer Profiles & Social Networking | `backend/src/modules/organizers` |
| 03 | Event Management & Publishing | `backend/src/modules/events` |
| 04 | AI Poster Scanner & Automatic Event Creation | `backend/src/modules/poster-ai` |
| 05 | Registration & Smart QR Ticketing | `backend/src/modules/ticketing` |
| 06 | Smart Gate Management & Attendance | `backend/src/modules/gates` |
| 07 | Event Communication & Notifications | `backend/src/modules/notifications` |
| 08 | Event-Specific AI Assistant & Knowledge Base | `backend/src/modules/event-assistant` |
| 09 | Dashboards & Analytics | `backend/src/modules/analytics` |
| 10 | Administration & Moderation | `backend/src/modules/administration` |
| 11 | Security, Infrastructure & Operations | `backend/src/middleware`, `infrastructure/` |

### Serverless Gate Flow (`backend/src/modules/gates/gate-flow.ts`)

Implements 14 end-to-end operations on **AWS Lambda + DynamoDB + Cognito + KMS + SES**:
- Create events and gates, import participants, issue and email KMS-signed QR tickets, single-use gate scanning, live headcount tracking, scanner-device endpoints, and attendance CSV export.

### Backend Scripts & Local Setup

```bash
cd backend
npm install
cp .env.example .env          # review values; contains no secrets
npm run verify                # repo checks, circular dependency check, typecheck, and vitest suite
npm run dev                   # http://localhost:3000/health, restarts on file changes
npm run build                 # esbuild bundle -> dist/server.js
npm run openapi               # regenerate OpenAPI specs in docs/api/openapi/
```

Details: [`backend/README.md`](backend/README.md), [`docs/development/ENVIRONMENT_SETUP.md`](docs/development/ENVIRONMENT_SETUP.md), [`docs/development/DEVELOPMENT_GUIDE.md`](docs/development/DEVELOPMENT_GUIDE.md).

---

## GatePass Workspace (`gatepass/`) & Infrastructure (`infrastructure/`)

- **`gatepass/`:** npm workspace containing `web` (organizer/attendee app), `scanner` (offline-capable gate PWA), `ui`, and `integration`.
- **`infrastructure/`:** SQL migrations, AWS IAM/policy templates, SAM Lambda templates (`infrastructure/sam/README.md`), deployment configs, and `docker-compose.yml` for local PostgreSQL.

---

## Documentation

| Document | Purpose |
| --- | --- |
| [ARCHITECTURE](docs/architecture/ARCHITECTURE.md) | Boundaries, request pipeline, events, decisions |
| [MODULES](docs/modules/MODULES.md) | The 11 modules: scope, boundaries, data, status |
| [DATABASE_DESIGN](docs/database/DATABASE_DESIGN.md) | Schema, constraints, indexes, ownership, access control |
| [API_SPECIFICATION](docs/api/API_SPECIFICATION.md) | Conventions + generated OpenAPI in `docs/api/openapi/` |
| [AWS_ARCHITECTURE](docs/architecture/AWS_ARCHITECTURE.md) | Service choices, alternatives, responsibilities |
| [SECURITY](docs/security/SECURITY.md) | Permissions, ticket signing, devices, offline limits, isolation |
| [DEVELOPMENT_GUIDE](docs/development/DEVELOPMENT_GUIDE.md) | How to add a route/handler/module, testing rules |
| [IMPLEMENTATION_ROADMAP](docs/development/IMPLEMENTATION_ROADMAP.md) | Suggested build sequence (dependency-driven, not priority-driven) |
| [ENVIRONMENT_SETUP](docs/development/ENVIRONMENT_SETUP.md) | Tooling, environment variables, local database |

---

## Implementation Status

- **Implemented & Tested:** Configuration loading, API request pipeline (auth guard, role check, validation, ownership hook, rate limiting, error envelope, security headers), `/health` and `/ready`, QR token sign/verify (Ed25519, WebCrypto), poster-extraction validation, event lifecycle table, knowledge-ingestion gate, CSV export escaping, SQL schema and invariants, the 14-operation serverless gate flow (`backend/src/modules/gates/gate-flow.ts`), and the full Eventra web frontend (`frontend/`).
- **Specified (HTTP 501):** Remaining OpenAPI endpoints have contracts, schemas, and pending tests (`backend/tests/pending/`).
