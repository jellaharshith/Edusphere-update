# AGENTS.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Development commands

### Install and run
- `npm i` — install dependencies.
- `npm run dev` — run the Vite dev server (configured on port `8080`).
- `npm run build` — production build.
- `npm run build:dev` — development-mode build.
- `npm run preview` — preview a built app locally.
- `npm run lint` — run ESLint on the codebase.

### Environment setup
- Copy `.env.example` to `.env` and set:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- The app will throw at startup if either variable is missing (see `src/integrations/supabase/client.ts`).

### Database/migrations (Supabase)
- Local SQL migrations live in `supabase/migrations/`.
- Apply migrations with Supabase CLI: `supabase db push`.

### Tests
- There is currently no test script in `package.json` and no test files in the repo.
- There is no supported “single test” command until a test runner is added.

## Architecture overview

## Frontend stack and app shell
- Vite + React + TypeScript SPA.
- Entry point is `src/main.tsx`, which renders `src/App.tsx`.
- `App.tsx` wires core providers and routing:
  - `QueryClientProvider` (`@tanstack/react-query`) for server-state queries/mutations.
  - `ThemeProvider` (`src/contexts/ThemeContext.tsx`) for light/dark/system theme persisted in `localStorage`.
  - `AuthProvider` (`src/hooks/useAuth.tsx`) for Supabase auth/session/profile state.
  - React Router routes, with protected pages wrapped in `ProtectedRoute`.

## Auth and authorization flow
- Supabase client is centralized in `src/integrations/supabase/client.ts`.
- `AuthProvider` subscribes to Supabase auth state changes and fetches the `profiles` row for the current user.
- `ProtectedRoute` gates authenticated pages and redirects unauthenticated users to `/login`.
- Sign-up includes role metadata (`student` or `professor`) from `src/components/auth/AuthForm.tsx`; dashboard rendering is role-based via `RoleDashboard`.

## Data layer patterns
- The app talks directly to Supabase from page/components (no separate API server).
- React Query keys are feature + user scoped (e.g. `["applications", userId]`, `["saved_listing_ids", userId]`) and invalidated after mutations.
- Most feature pages follow this pattern:
  1. Query rows from Supabase.
  2. Map DB rows to UI types in-file.
  3. Run mutations with optimistic or post-success invalidation.

## Domain model and schema shape
- Core schema is defined in `supabase/migrations/20260406100000_initial_schema.sql`.
- Major entities:
  - `listings` (single table for `research_internship`, `research_project`, `internship`)
  - `saved_listings`
  - `applications`
  - `conversations` and `messages`
  - `profiles` plus `profile_education`, `profile_experience`, `profile_skills`
  - `user_settings`
  - `universities`
- Supabase RLS is enabled broadly; user-owned data tables restrict access by `auth.uid()`, while universities/listings are publicly readable and professor write access to listings is policy-controlled.

## Seed/demo behavior in UI
- `src/lib/seedDemoData.ts` inserts demo rows when user-owned tables are empty.
- Several student-facing pages call these helpers in `useEffect` before/around data queries (dashboard, applications, saved, messages, profile, settings).
- This means some pages intentionally auto-populate baseline data for fresh users.

## Routing and page organization
- Public marketing-style pages: `Index`, `AboutUs`, and auth pages.
- Authenticated app pages: `Dashboard`, `Opportunities`, `ResearchProjects`, `Internships`, `Saved`, `Applications`, `Messages`, `Profile`, `Settings`.
- Shared layout elements for authenticated area are `DashboardHeader` and `DashboardSidebar`.

## UI/component structure
- `src/components/ui/` contains shadcn/Radix primitives and wrappers.
- Feature folders (`components/dashboard`, `components/research`, `components/internships`, etc.) contain domain-specific cards/filters.
- Path alias `@/*` maps to `src/*` (configured in `vite.config.ts` and TS config).
