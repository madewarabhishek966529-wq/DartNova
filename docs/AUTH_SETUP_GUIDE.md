# DartNova Authentication & Protected Code Setup Guide

This guide covers environment configuration, Supabase Dashboard setup (Google OAuth, email/password, password reset, database RLS), API endpoints, and local/production deployment for DartNova's progressive authentication system.

## 1. Architecture Overview

DartNova uses a **progressive authentication** model backed by **Supabase Auth (PKCE)** and a **server-side protected code API**:

- **Public Frontend (`dist/`):** Contains only component metadata, interactive HTML/CSS motion visualizers, search/filters, `Parameters & API` reference tables, and public docs. Protected Flutter/Dart source code is **never** bundled into frontend JavaScript.
- **Protected Backend (`server/`):** Mounted automatically in Vite Dev/Preview (`vite.config.js`) and in the standalone production Node server (`server/index.js`). Every protected source-code request validates the user's Supabase Bearer JWT via `supabase.auth.getUser(token)` before generating or serving Flutter/Dart code.

| Endpoint | Method | Auth | Protection / Behavior |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Public | Returns service status and protected component count (`468`). |
| `/api/auth/register` | `POST` | Public | Server-side field validation + IP rate limit (`6 / 15m`), calls `supabase.auth.signUp`. |
| `/api/auth/login` | `POST` | Public | Server-side validation + IP (`12 / 15m`) & per-email (`6 / 15m`) brute-force throttling (`429` + `Retry-After`). |
| `/api/auth/forgot-password` | `POST` | Public | Rate-limited (`5 / 15m`), anti-enumeration generic `200` response, triggers password reset email to `/#reset-password`. |
| `/api/profile/me` | `GET` | Bearer JWT | Returns sanitized user profile (`401` if invalid/expired, `403` if email unverified when enforced). |
| `/api/components/:id/code` | `GET`, `POST` | Bearer JWT | Returns dynamically parameterized Flutter usage snippet, standalone app, and widget class (`401`/`403`/`429`). |
| `/api/components/:id/download` | `GET`, `POST` | Bearer JWT | Streams downloadable `<id>.dart` attachment (`Content-Disposition: attachment`, `401`/`403`/`429`). |

---

## 2. Environment Variables

Copy `.env.example` to `.env.local` (`.env.local` is listed in `.gitignore` and must never be committed):

```env
# Supabase Project URL (Settings -> API in Supabase Dashboard)
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co

# Supabase Publishable / Anon Key (safe for frontend PKCE auth + server JWT validation)
VITE_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>

# Optional: Enforce verified email before returning protected Flutter source code (HTTP 403 otherwise)
REQUIRE_VERIFIED_EMAIL=false

# Optional: Production HTTP port for `npm start` (defaults to 3000)
PORT=3000
```

> **Security Note:** Never put `SUPABASE_SERVICE_ROLE_KEY` or database passwords in any `VITE_*` variable or frontend file. DartNova's server verifies user JWTs using the publishable key and enforces database ownership via Supabase Row Level Security (RLS).

---

## 3. Supabase Dashboard Configuration

Complete these steps once in your Supabase project dashboard:

### A. URL Configuration (Required for OAuth & Password Reset)
1. Go to **Authentication -> URL Configuration**.
2. Set **Site URL** to your primary origin (e.g., `http://localhost:3000` for local development, or `https://your-domain.com` in production).
3. Add the following **Redirect URLs**:
   - `http://localhost:3000/*`
   - `http://localhost:3000/#reset-password`
   - `https://<your-production-domain>/*`
   - `https://<your-production-domain>/#reset-password`

### B. Enable Google OAuth (PKCE)
1. In Google Cloud Console, create an **OAuth 2.0 Client ID** (Web Application).
2. Add your Supabase callback URI as an **Authorized redirect URI**:
   - `https://<your-project-ref>.supabase.co/auth/v1/callback`
3. In Supabase Dashboard -> **Authentication -> Providers -> Google**, enable Google and paste your Google **Client ID** and **Client Secret**.

### C. Email/Password & Email Verification
1. Go to **Authentication -> Providers -> Email** and ensure **Email** provider is enabled.
2. Enable **Confirm email** so new signups receive verification emails.
3. Optional: Once email confirmation is active in production, set `REQUIRE_VERIFIED_EMAIL=true` in your server environment so unverified accounts receive HTTP `403` from `/api/components/:id/code` and `/download`.

### D. Apply Database Migration (Profiles, Favorites, Recent Components + RLS)
1. Open **SQL Editor** in Supabase Dashboard.
2. Run the contents of [`supabase/migrations/001_dartnova_auth_tables.sql`](../supabase/migrations/001_dartnova_auth_tables.sql).
3. This creates:
   - `public.profiles` (with automatic `on_auth_user_created` trigger on `auth.users`)
   - `public.user_favorites`
   - `public.user_recent_components`
   - Strict Row Level Security policies (`auth.uid() = id` / `auth.uid() = user_id`) so users can only read and modify their own rows.

> Until the SQL migration is executed, DartNova gracefully falls back to Supabase `auth.users` metadata and local browser storage without crashing.

---

## 4. Running Locally & Deploying to Production

### Local Development
```bash
npm install
npm run dev
```
Vite serves both the SPA and `/api/*` endpoints together on `http://localhost:3000`.

### Production Build & Full-Stack Server
```bash
npm run build
npm start
```
`server/index.js` serves the static `dist/` bundle with security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, path-traversal & dotfile blocking, immutable asset caching) alongside the `/api/*` endpoints.

### Deployment Options

#### Option A: Netlify (Recommended — Preconfigured via `netlify.toml`)
DartNova includes `netlify.toml` and `netlify/functions/api.mjs`, which mount `/api/*` as a Netlify Function v2 so protected Flutter source code remains server-side:
1. In **Netlify Dashboard -> Site configuration -> Environment variables**, add:
   - `VITE_SUPABASE_URL` = `https://<your-project-ref>.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = `<your-publishable-key>`
   - Optional: `REQUIRE_VERIFIED_EMAIL` = `false` (or `true` when email verification is enforced)
2. In **Supabase Dashboard -> Authentication -> URL Configuration**, add your Netlify domain to **Site URL** and **Redirect URLs** (`https://<your-site>.netlify.app/*` and `https://<your-site>.netlify.app/#reset-password`).
3. In **Google Cloud Console -> OAuth 2.0 Client -> Authorized JavaScript origins**, add `https://<your-site>.netlify.app`.
4. Push to Git and trigger **Clear cache and deploy site** on Netlify.
5. Verify `https://<your-site>.netlify.app/api/health` returns `200` with `"authConfigured": true` and `/api/components/pop-button/code` returns `401` without a Bearer token.

#### Option B: Standalone Node.js Server (Render, Railway, Fly.io, Cloud Run, VPS)
1. Deploy as a Node.js web service running `npm run build` followed by `npm start`.
2. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` at build time and runtime, plus `REQUIRE_VERIFIED_EMAIL=true` if enforcing email verification.
3. Confirm `GET /api/health` returns `200` with `"authConfigured": true` and `GET /api/components/pop-button/code` without a token returns `401`.
