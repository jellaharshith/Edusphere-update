# EduSphere

MIT License · Contributions welcome

---

## Overview

**EduSphere** is an open-source web application for the academic and early-career pipeline: it helps **students** discover and act on research internships, standalone research projects, and industry internships, and browse a **universities** directory. **Professors** use role-specific flows to publish and manage opportunity listings. The product centers on clarity of information—structured listings, saved items, applications, in-app messaging, and rich profiles—so stakeholders spend less time searching across fragmented sources.

The client is a **single-page application** (Vite, React, TypeScript). Data and authentication are provided by **Supabase** (PostgreSQL with Row Level Security). There is **no separate first-party API server** in this repository; the browser talks to Supabase directly. **Optional** capabilities such as an AI assistant, smart application assistance, and resume parsing call **OpenRouter** from the client when an API key is configured.

---

## Table of contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Database & migrations](#database--migrations)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)

---

## Features

| Area | Capabilities |
|------|----------------|
| **Public** | Landing, authentication, unified opportunities exploration, dedicated research and internship views, universities directory, about |
| **Students** | Dashboard, saved listings, application tracking, messaging, profile and settings |
| **Professors** | Role-based experience for posting and managing listings aligned with institutional workflows |
| **AI (optional)** | AI Assistant, Smart Apply, and resume parsing when `VITE_OPENROUTER_API_KEY` is set — implemented in `src/lib/ai.ts`, `src/lib/smartApply.ts`, and `src/lib/resumeParser.ts` |

Application routes live in `src/App.tsx`. Authenticated routes are wrapped with `src/components/supabase/ProtectedRoute.tsx`.

---

## Architecture

The browser loads a Vite-built React SPA. The client authenticates and reads or writes application data through Supabase. Optional AI requests are sent from the browser to OpenRouter using credentials from the environment.

```mermaid
flowchart LR
  browser[Browser]
  spa[Vite_React_SPA]
  supabase[Supabase_Auth_and_DB]
  openrouter[OpenRouter_API]

  browser --> spa
  spa --> supabase
  spa -. optional_AI .-> openrouter
```

---

## Tech stack

| Layer | Technologies |
|-------|----------------|
| **UI** | React 18, TypeScript, Tailwind CSS, shadcn/ui (Radix UI primitives) |
| **Application** | Vite, React Router, TanStack Query |
| **Data & auth** | Supabase JavaScript client, PostgreSQL, Row Level Security |
| **Optional AI** | OpenRouter (model selection is defined in application code) |

---

## Prerequisites

- Node.js and npm
- A Supabase project for database and authentication
- For AI features: an OpenRouter API key

---

## Quick start

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_PROJECT_DIRECTORY>

npm install

cp .env.example .env
# Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (required).
# Optionally set VITE_OPENROUTER_API_KEY for AI features.

npm run dev
```

The development server listens on **port 8080** (see `vite.config.ts`). Open `http://localhost:8080` in your browser.

---

## Environment variables

Copy `.env.example` to `.env` in the project root.

| Variable | Required | Purpose |
|----------|----------|---------|
| `VITE_SUPABASE_URL` | Yes | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Supabase anonymous (publishable) key |
| `VITE_OPENROUTER_API_KEY` | No | Enables AI Assistant, Smart Apply, and resume parsing |

If Supabase variables are missing, the application fails fast at startup; see `src/integrations/supabase/client.ts`.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (port 8080) |
| `npm run build` | Production build |
| `npm run build:dev` | Development-mode build |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |

---

## Database & migrations

SQL migrations and policies are under `supabase/migrations/`. Apply them with the Supabase CLI, for example:

```bash
supabase db push
```

Representative entities:

- **`listings`** — single table for `research_internship`, `research_project`, and `internship` records
- **`profiles`** plus education, experience, and skills extensions
- **`saved_listings`**, **`applications`**, **`conversations`** and **`messages`**
- **`universities`**, **`user_settings`**

Repository conventions are summarized in `AGENTS.md`.

---

## Contributing

1. Fork the repository and create a feature branch from `main`.
2. Keep each pull request focused on one coherent change.
3. Run `npm run lint` before submitting.
4. Describe the change and rationale in the pull request.

Align new work with existing patterns for UI components, React Query usage, and Supabase access.

---

## Security

Do not report security vulnerabilities in public issues. Use GitHub private vulnerability reporting if it is enabled for this repository, or contact maintainers through a private channel agreed for your organization.

---

## License

This project is released under the MIT License. See the `LICENSE` file in the repository root.
