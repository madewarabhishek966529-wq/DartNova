# DartNova Security, Authentication & RBAC Setup Guide

This guide documents DartNova's server-only authentication, **zero-frontend-API-key** architecture, **Argon2id** hashing, **server-enforced RBAC**, **per-API-key rate limiting**, and **SQL/LLM/Dart injection defenses**.

## 1. Security Architecture Summary

| Security Control | Implementation |
| :--- | :--- |
| **Zero Frontend API Keys** | `@supabase/supabase-js` and all Supabase URLs/keys live **100% server-side** (`server/api-handler.js`, `netlify/functions/api.mjs`). Zero keys ship in `dist/assets/*.js`. |
| **HttpOnly Session Cookies & Server PKCE** | Login, registration, and Google OAuth (`/api/auth/oauth/google` -> `/api/auth/callback`) run server-side and issue `HttpOnly; SameSite=Lax` (`Secure` on HTTPS) `dn_access` & `dn_refresh` cookies. Browser JS never sees raw JWTs. |
| **Argon2id Hashing** | `server/password-hash.js` hashes server-managed secrets and personal API keys using Node 24 native `crypto.argon2('argon2id', { memory: 19456, passes: 2, parallelism: 1 })` in PHC format (`$argon2id$v=19$...`) with constant-time verification (`crypto.timingSafeEqual`). Supabase GoTrue hashes `auth.users` credentials inside Postgres (never plaintext). |
| **Server-Enforced RBAC** | `server/rbac.js` assigns every user an authoritative role (`user`, `moderator`, `admin`) resolved strictly from server-trusted sources (`ADMIN_EMAILS`, `app_metadata.role`, trigger-protected `profiles.role`)—explicitly ignoring attacker-editable `user_metadata.role`. Privileged routes (`/api/admin/overview`, `/api/admin/users/:id/role`) reject non-admins with **HTTP `403`** even via direct API calls. |
| **API Key Rate Limiting** | Personal API keys (`X-API-Key: dn_live_<prefix>_<secret>`) are Argon2id-hashed (plaintext shown once on creation) and enforced by dedicated per-key sliding-window rate limits (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `429` + `Retry-After`). |
| **SQL, LLM & Dart Injection Defense** | `server/input-guard.js` treats all user input strictly as passive data: strict allowlist IDs (`isSafeComponentId`, `isSafeUuid`), parameterized PostgREST queries, JSON prototype-pollution stripping, Dart `$`/`'`/`\` literal escaping, and cryptographic-nonce `<untrusted_data>` LLM prompt-isolation envelopes. |

---

## 2. Server-Only Environment Variables

Set these in local `.env.local` (gitignored) or in **Netlify -> Site configuration -> Environment variables** (**Functions** scope — **no `VITE_*` prefix required**, though existing `VITE_SUPABASE_*` names remain accepted as fallbacks):

```env
# Server-only Supabase configuration (NEVER bundled into dist/)
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>

# Optional: Comma-separated administrator emails granted server-side 'admin' role
ADMIN_EMAILS=you@example.com

# Optional: Enforce verified email before returning protected Flutter code (HTTP 403)
REQUIRE_VERIFIED_EMAIL=false

# Optional: Standalone Node server port (`npm start`)
PORT=3000
```

> **Never use `SUPABASE_SECRET_KEY` / `service_role` in frontend code or `VITE_*` variables.** Rotate any secret key immediately if ever pasted in chat or committed to Git.

---

## 3. Supabase Dashboard & SQL Migrations

1. **Authentication -> URL Configuration:**
   - **Site URL:** `https://dartnova.netlify.app` (or `http://localhost:3000` for local only)
   - **Redirect URLs:**
     - `http://localhost:3000/*`
     - `http://localhost:3000/api/auth/callback`
     - `https://dartnova.netlify.app/*`
     - `https://dartnova.netlify.app/api/auth/callback`
2. **Authentication -> Providers -> Google:** Enable Google with your Google OAuth Client ID/Secret. Keep Authorized Redirect URI in Google Cloud Console as `https://<your-project-ref>.supabase.co/auth/v1/callback`, and Authorized JavaScript origins as `http://localhost:3000` and `https://dartnova.netlify.app`.
3. **Run SQL Migrations (in order) in Supabase SQL Editor:**
   - [`supabase/migrations/001_dartnova_auth_tables.sql`](../supabase/migrations/001_dartnova_auth_tables.sql) — `profiles`, `user_favorites`, `user_recent_components` + RLS.
   - [`supabase/migrations/002_rbac_and_security.sql`](../supabase/migrations/002_rbac_and_security.sql) — `profiles.role`, `prevent_role_self_escalation` DB trigger, admin RLS policies, and Argon2id `api_keys` table.

---

## 4. Deploy & Verify (Netlify or Standalone Node)

### Local Development / Production Server
```bash
npm run dev              # Local Vite + server-side /api/* on http://localhost:3000
npm run build && npm start # Standalone Node 24 production server
```

### Netlify (`netlify.toml` + `netlify/functions/api.mjs`)
1. Commit and push to GitHub.
2. Add `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (and optional `ADMIN_EMAILS`) in **Netlify -> Environment variables** (**Functions** + **Production** scope).
3. Click **Deploys -> Trigger deploy -> Clear cache and deploy site**.
4. Verify:
   - `GET https://dartnova.netlify.app/api/health` -> `200` with `"authConfigured": true`, `"passwordHashAlgorithm": "argon2id"`, `"frontendApiKeysExposed": false`.
   - `GET https://dartnova.netlify.app/api/admin/overview` -> `401` (guest) / `403` (non-admin user).
   - `GET https://dartnova.netlify.app/api/components/pop-button/code` -> `401` (guest).
