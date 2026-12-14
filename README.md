# Eventra - Campus Events & Smart Entry Platform

- **Live App:** https://eventra-phi-eight.vercel.app

## Project Summary

Eventra is an intelligent campus event management and smart entry platform designed to streamline the entire event lifecycle-from AI-powered poster-to-event creation and event discovery to KMS-signed QR ticketing, offline-capable gate scanning, live communication, a per-event AI assistant, analytics, and administration. It combines a React 19 + TypeScript web frontend, a Fastify 5 modular monolith backend, an offline-capable GatePass PWA workspace, and an AWS serverless gate-entry pipeline.

---

## Product Features

### Event Management and Gate Entry

- Discover campus events, filter event listings, view event details, and register for events.
- Create and publish events directly or start from poster details extracted with Amazon Textract.
- Manage organizers, event capacity, entry gates, participant imports, and signed QR ticket delivery.
- Validate tickets at the gate, including offline signature checks and single-use scan handling.
- Track gate-level attendance, notifications, live event communication, and export formula-safe attendance CSVs.
- Support attendee registrations, certificates, public certificate verification, organizer dashboards, and administration tools.
- Provide event-specific assistants backed by organizer-provided event knowledge.

### Eventra AI Chatbot

- Open the full-screen assistant from the Eventra navigation and ask about event planning, poster scanning, QR ticketing, gate check-in, analytics, authentication, or the AWS architecture.
- Use the optional Groq Chat Completions integration. Configure `VITE_GROQ_API_KEY` and, optionally, `VITE_GROQ_MODEL` (defaults to `qwen/qwen3.8-27b`). If no key is configured or a usable response is unavailable, the chatbot falls back to its local Eventra knowledge responder.
- `VITE_*` variables are included in browser code. Do not put a privileged production secret in `VITE_GROQ_API_KEY`; use a restricted key or move Groq requests behind a protected backend.
- Start, switch between, and delete conversations. Zustand persists chat sessions in browser storage.
- Explore suggested questions, Markdown-formatted replies, the four-step **Gate & Entry Guide** for the 14-operation serverless flow, and **FAQ & Support**.
- The chat interface accepts PDF, DOC, DOCX, image, and TXT attachments and posts them to `/api/upload-resume` for text extraction; this UI depends on that endpoint being available in the deployment.

### ChitChat Student Community

ChitChat is available inside the embedded campus events application at `/chitchat`. It requires sign-in and checks that the account uses an eligible KIIT email address.

- Browse a community feed and publish text or image posts, with hashtag formatting and post likes.
- Create and view text, image, and video stories.
- Discover peers by name, roll number, username, bio, or skills.
- View and edit profiles, including profile and cover images, bio, and location; browse profile posts and media.
- Manage followers, following, pending connection requests, and accepted connections.
- Send direct text or image messages to connections, review recent conversations, and receive incoming-message notifications.

### GatePass and Scanner Workspace

- Provide organizer and attendee web experiences, shared UI components, and a Progressive Web App scanner.
- Support offline-capable QR validation, queued check-ins, synchronization, and integration testing for the gate workflow.

---

## Repository Layout

| Directory | Description |
| --- | --- |
| `frontend/` | React 19 + TypeScript + Vite 6 web application (Eventra UI, Home Showcase, Eventra AI Chatbot, embedded events and ChitChat app) |
| `backend/` | Fastify 5 modular monolith (TypeScript, Node >= 22): `src/`, `tests/`, `scripts/` |
| `gatepass/` | npm workspace: `web` (organizer/attendee app), `scanner` (offline gate PWA), `ui`, `integration` |
| `docs/` | Architecture, modules, API (OpenAPI), database, security, and development guides |
| `infrastructure/` | SQL migrations, AWS IAM/KMS policy templates, SAM Lambda templates, deployment configs, `docker-compose.yml` |

---

## AWS Services & Cloud Architecture

Eventra's serverless gate-entry and identity pipeline is built on **AWS** (defined in [`infrastructure/sam/template.yaml`](infrastructure/sam/template.yaml) and [`docs/architecture/AWS_ARCHITECTURE.md`](docs/architecture/AWS_ARCHITECTURE.md)):

| AWS Service | Role in Eventra | Implementation Files |
| --- | --- | --- |
| **AWS Lambda** | Runs the Fastify serverless API (`@fastify/aws-lambda`) and Cognito auth triggers | `backend/src/lambda.ts`, `backend/src/triggers/pre-signup.ts`, `backend/src/triggers/post-confirmation.ts` |
| **Amazon API Gateway** | HTTP API routing for serverless endpoints (`/health`, `/ready`, gate-flow operations) | `infrastructure/sam/template.yaml` |
| **Amazon Cognito** | User authentication, JWT verification (`aws-jwt-verify`), role claims, and user directory lookup | `backend/src/shared/aws/cognito-auth.ts`, `backend/src/shared/aws/user-directory.ts` |
| **Amazon DynamoDB** | Single-table store for events, gates, participant registrations, and idempotent scan records | `backend/src/shared/aws/store.ts`, `backend/src/shared/aws/registrations.ts`, `backend/src/shared/aws/ownership.ts` |
| **AWS KMS** | Asymmetric cryptographic signing and verification for tamper-proof QR tickets | `backend/src/modules/ticketing/kms-signer.ts`, `infrastructure/aws/policies/ticket-signing-key.kms-policy.template.json` |
| **Amazon SES (SESv2)** | Transactional email delivery for issued QR tickets and event notifications | `backend/src/modules/ticketing/ses-mailer.ts`, `backend/src/modules/ticketing/mime.ts` |
| **Amazon IAM** | Least-privilege execution policies for API tasks, DynamoDB, KMS, and SES | `infrastructure/aws/policies/api-task-role.policy.template.json` |
| **PostgreSQL + pgvector** | Relational + vector schema for modular monolith data and AI knowledge-base embeddings | `infrastructure/database/migrations/0001_init.sql`, `0002_vector.sql`, `backend/src/database/pg.ts` |

---

## Frontend (`frontend/`)

Built with **React 19**, **TypeScript**, **Vite 6**, **Zustand**, **Clerk**, **Lucide React**, and **DOMPurify** (`frontend/package.json`).

### File-by-File Breakdown (`frontend/src/`)

| File | Purpose |
| --- | --- |
| `main.tsx` | Application entry point mounting `App` and loading global styles |
| `App.tsx` | Main Eventra landing & About experience: hero, workflow cards, AWS architecture showcase, and desktop/mobile navigation (**Home**, **About**, **Upcoming Events**, **AI Chatbot**) |
| `components/HomeModal.tsx` | Full-screen modal rendering `/bakery.html` with `postMessage` listeners for **About** and **Back to Eventra** navigation |
| `components/ChatbotModal.tsx` | Full-screen assistant modal with **Eventra AI**, **Gate & Entry Guide**, and **FAQ & Support** tabs |
| `components/ChatInterface.tsx` | Event Q&A with optional Groq integration, local knowledge fallback, suggested prompts, Markdown replies, and conversation input |
| `components/ChatSidebar.tsx` | New chat, recent conversation switching/deletion, and navigation between chatbot tabs |
| `components/UpcomingEventsModal.tsx` | Modal wrapper for the embedded campus events application |
| `store/chatStore.ts` | Zustand state store managing chat sessions, messages, and active tabs |
| `lib/eventraKnowledge.ts` | Structured Eventra domain knowledge base used for offline/fallback AI responses |
| `lib/motionKit.ts` | Scroll-reveal and interactive animation utilities |
| `styles/onda.css` | Core Eventra dark-theme design system (`#09080c` / `#0d0c11` + `#6c3cff`) |
| `styles/chatbot.css` | Scoped `.chatbot-root` styles isolated from `onda.css` |
| `utils/sanitize.ts` | DOMPurify-based HTML/Markdown sanitization for rendered AI responses |
| `public/bakery.html` | Interactive campus Home showcase page |
| `public/elabs/index.html` | Embedded campus event application, including the ChitChat student community |
| `vercel.json` | Proxies `/api/:path*` to the backend API and handles SPA fallback routing |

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

Fastify 5 modular monolith in TypeScript (`backend/src`), targeting **Node >= 22**.

### Core Infrastructure (`backend/src/`)

| Path | Purpose |
| --- | --- |
| `app.ts` | Fastify application factory registering Helmet, CORS, rate-limiting, error handler, and routes |
| `server.ts` | Local/container HTTP server entrypoint |
| `lambda.ts` | AWS Lambda adapter entrypoint (`@fastify/aws-lambda`) |
| `vercel-entry.ts` | Serverless handler entrypoint |
| `compose.ts` | Dependency composition wiring repositories, services, and AWS adapters |
| `config/index.ts` | Environment configuration loader and validator |
| `database/pg.ts`, `database/types.ts` | PostgreSQL connection pool and query/transaction types |
| `middleware/auth.ts` | Cognito JWT verification and role extraction |
| `middleware/error-handler.ts` | Standardized API error envelope |
| `middleware/register-routes.ts` | Central route registration across all 11 modules |
| `shared/` | Shared errors, validation helpers, Ed25519/WebCrypto `ticket-token.ts`, and `shared/aws/` adapters (`cognito-auth.ts`, `store.ts`, `registrations.ts`, `ownership.ts`, `participants-csv.ts`, `user-directory.ts`) |
| `triggers/` | Cognito Lambda triggers (`pre-signup.ts`, `post-confirmation.ts`) |

### Modules (`backend/src/modules/`)

All eleven modules are documented in [`docs/modules/MODULES.md`](docs/modules/MODULES.md):

| # | Module | Key Files |
| --- | --- | --- |
| 01 | Authentication & Role Management | `auth/routes.ts`, `service.ts`, `repository.ts`, `schemas.ts` |
| 02 | Organizer Profiles & Social Networking | `organizers/routes.ts`, `service.ts`, `repository.ts`, `schemas.ts` |
| 03 | Event Management & Publishing | `events/routes.ts`, `service.ts`, `repository.ts`, `schemas.ts` |
| 04 | AI Poster Scanner & Automatic Event Creation | `poster-ai/routes.ts`, `validate-extraction.ts`, `ports.ts`, `schemas.ts` |
| 05 | Registration & Smart QR Ticketing | `ticketing/routes.ts`, `registration-flow.ts`, `kms-signer.ts`, `ses-mailer.ts`, `mime.ts` |
| 06 | Smart Gate Management & Attendance | `gates/routes.ts`, `gate-flow.ts` (14 serverless operations), `ports.ts`, `schemas.ts` |
| 07 | Event Communication & Notifications | `notifications/routes.ts`, `ports.ts`, `repository.ts`, `schemas.ts` |
| 08 | Event-Specific AI Assistant & Knowledge Base | `event-assistant/routes.ts`, `eligibility.ts`, `ports.ts`, `schemas.ts` |
| 09 | Dashboards & Analytics | `analytics/routes.ts`, `csv.ts`, `repository.ts`, `schemas.ts` |
| 10 | Administration & Moderation | `administration/routes.ts`, `repository.ts`, `schemas.ts` |
| 11 | Security, Infrastructure & Operations | `platform/routes.ts`, `schemas.ts`, `middleware/`, `infrastructure/` |

### Backend Scripts & Local Setup

```bash
cd backend
npm install
cp .env.example .env          # review values; contains no secrets
npm run verify                # repo checks, circular dependency check, typecheck, and vitest suite
npm run dev                   # http://localhost:3000/health, restarts on file changes
npm run build                 # esbuild bundle -> dist/server.js
npm run openapi               # regenerate OpenAPI specs in docs/api/openapi/
npm run db:migrate            # run PostgreSQL migrations
```

Details: [`backend/README.md`](backend/README.md), [`docs/development/ENVIRONMENT_SETUP.md`](docs/development/ENVIRONMENT_SETUP.md), [`docs/development/DEVELOPMENT_GUIDE.md`](docs/development/DEVELOPMENT_GUIDE.md).

---

## GatePass Workspace (`gatepass/`) & Infrastructure (`infrastructure/`)

- **`gatepass/`:** npm workspace containing:
  - `web/` - Organizer and attendee web client
  - `scanner/` - Offline-capable gate scanner PWA
  - `ui/` - Shared UI components
  - `integration/` - End-to-end integration tests
- **`infrastructure/`:**
  - `database/migrations/` - `0001_init.sql` (core schema) and `0002_vector.sql` (pgvector embeddings)
  - `aws/policies/` - `api-task-role.policy.template.json` and `ticket-signing-key.kms-policy.template.json`
  - `sam/` - `template.yaml` and [`infrastructure/sam/README.md`](infrastructure/sam/README.md)
  - `docker-compose.yml` - Local PostgreSQL setup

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

- **Implemented & Tested:** Configuration loading, API request pipeline (auth guard, role check, validation, ownership hook, rate limiting, error envelope, security headers), `/health` and `/ready`, QR token sign/verify (Ed25519, WebCrypto), poster-extraction validation, event lifecycle table, knowledge-ingestion gate, CSV export escaping, SQL schema and invariants, the 14-operation serverless gate flow (`backend/src/modules/gates/gate-flow.ts` on AWS Lambda + DynamoDB + Cognito + KMS + SES), and the full Eventra web frontend (`frontend/`).
- **Specified (HTTP 501):** Remaining OpenAPI endpoints have contracts, schemas, and pending tests (`backend/tests/pending/`).
