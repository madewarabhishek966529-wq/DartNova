# DartNova — Security Audit (`docs/SECURITY_AUDIT.md`)

**Audit Date:** December 30, 2026  
**Target:** DartNova Web Showcase + Flutter Reference Package  
**Classification:** Defensive Security Assessment (26 Fixes #1–#7 + Client App Hardening)

---

## 1. Attack Surface & Architecture Scope

DartNova is a **client-side static web application** paired with a local Flutter widget package. It has **no backend server, no database, no user accounts, no session cookies, and no file upload endpoints**.

Accordingly:
- **SQL Injection, IDOR, Row Level Security (Fix #1), Password Hashing / Auth Cookies (Fix #4), API Rate Limiting (Fix #5), Turnstile Bot Protection (Fix #6), and DB Backups (Fix #7)** are **architecturally inapplicable** (no server/auth/DB exists).
- **Primary Real Attack Surfaces:**
  1. Client-side DOM Cross-Site Scripting (XSS) via user-editable inputs & URL hash routing
  2. Supply-chain dependency vulnerabilities (`package.json` / `package-lock.json`)
  3. Missing Content Security Policy (CSP) & external third-party resource loading
  4. Secret hygiene across working tree & Git history
  5. Browser storage integrity & outbound navigation safety

---

## 2. Security Findings

### SEC-01: DOM Cross-Site Scripting (XSS) in 8 Live Component Previews
- **Severity:** **Critical**
- **Affected File:** `src/registry/components.js`
  - Line 33 (`pop-button`): `btn.innerHTML = \`<span>${props.label}</span>...\``
  - Line 206 (`radial-glow-button`): `btn.innerHTML = \`<span>${props.label}</span>\``
  - Line 1109 (`cursor-card`): `<h4>${props.title}</h4><p>${props.subtitle}</p>`
  - Line 1871 (`tooltip-avatars`): `${props.username}`, `${props.role}`
  - Line 2593 (`animated-welcome-screen`): `${props.title}`
  - Line 3364 (`swipeable-card`): `${props.title}`
  - Line 3698 (`kinetic-marquee`): `${props.message}`
  - Line 3873 (`neon-gauge`): `${props.percent}`
- **Root Cause:** Text inputs in `controls.js` update `store.componentProps`, which are passed directly into `.innerHTML` template strings without calling `escapeHtml()`.
- **Exploit Path:** Entering `<img src=x onerror=alert(1)>` in the Button Text / Marquee Text / Title property control immediately executes arbitrary JavaScript in the page origin.
- **Recommended Solution:** Escape every dynamic prop via `escapeHtml()` or set text via `textContent`. Add automated XSS regression tests in `tests/security.test.js` covering all 8 components.

### SEC-02: Vulnerable `devDependencies` (`tinypool`, `esbuild`, `@vitest/mocker`)
- **Severity:** **High (Development Environment Only)**
- **Affected Files:** `package.json`, `package-lock.json`
- **Confirmed Installed Versions:**
  - `tinypool@1.1.1` (Critical prototype pollution advisories GHSA-5gmw-xhrv-c9v3 / GHSA-85c8-ppgw-ccpr)
  - `esbuild@0.21.5` (Moderate dev-server cross-origin read advisory GHSA-67mh-4wv8-2f99)
  - `@vitest/mocker@2.1.9` (Moderate path traversal advisory GHSA-82fw-gwwq-j7x9)
- **Production Bundle Impact:** None (`dist/` contains zero code from `devDependencies`), but local dev/CI environments remain exposed.
- **Recommended Solution:** Upgrade `vite` and `vitest` to latest patched versions and run `npm audit` to confirm 0 advisories.

### SEC-03: Missing Content Security Policy (CSP) & Security Headers
- **Severity:** **Medium**
- **Affected Files:** `index.html`, deployment config (none exists)
- **Root Cause:** No `<meta http-equiv="Content-Security-Policy">` or static hosting header policy is configured.
- **Recommended Solution:** Add a strict CSP meta tag (`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; object-src 'none'; base-uri 'self'`) — made cleaner once Unsplash third-party images are replaced with local SVG/CSS avatars — plus `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `X-Frame-Options: DENY` in deployment config.

### SEC-04: Unused Input Sanitizer (`sanitizeSearchQuery`)
- **Severity:** **Medium**
- **Affected Files:** `src/utils/security.js`, `src/playground/navigation.js`, `src/views/landing.js`, `src/utils/command-palette.js`
- **Root Cause:** `sanitizeSearchQuery()` enforces trimming and a 100-character bound, but is only called in unit tests — none of the 3 search inputs invoke it.
- **Recommended Solution:** Route all search queries through `sanitizeSearchQuery()` to prevent oversized string matching overhead and keep input validation consistent.

### SEC-05: Unused Production Dependency (`prismjs@1.30.0`)
- **Severity:** **Low**
- **Affected File:** `package.json`
- **Root Cause:** `prismjs` is installed in `dependencies` but never imported anywhere in `src/`, adding unnecessary supply-chain surface.
- **Recommended Solution:** Remove `prismjs` from `package.json`.

### SEC-06: Missing `.env*` Ignore Rules in `.gitignore`
- **Severity:** **Low**
- **Affected File:** `.gitignore`
- **Root Cause:** `.gitignore` does not list `.env`, `.env.local`, or `.env.*.local`. While no secrets exist today, future monitoring keys (e.g., Sentry DSN) could be committed accidentally.
- **Recommended Solution:** Add `.env` and `.env*.local` to `.gitignore` and provide a clean `.env.example` documenting optional monitoring variables without real values.

---

## 3. Verified Passing Controls

| Security Check | Method | Result |
|---|---|---|
| **Secrets in Working Tree** | Pattern scan (`AKIA...`, `BEGIN PRIVATE KEY`, `ghp_...`, `api_key`/`password`/`token` assignments) across all source/config/docs files | **PASS (0 hits)** |
| **Secrets in Git History** | `git log --all --full-history` for `.env*`, `*secret*`, `*.pem`, `*.key` and `git log -G` regex scan | **PASS (0 hits)** |
| **Controls Dock Attribute Injection** | `src/playground/controls.js` uses `escapeHtml()` (verified by `tests/controls-lifecycle.test.js`) | **PASS** |
| **Outbound Link Isolation** | All `target="_blank"` links (`index.html`, `landing.js`, `code-generator.js`) use `rel="noopener noreferrer"` | **PASS** |
| **Client Storage Hygiene** | Only non-sensitive UI preferences (`dartnova_favorites`, `dartnova_sound_enabled`, `dartnova_split_ratio`) stored; guarded with `try/catch` and schema validation | **PASS** |
| **Syntax Highlighter Escaping** | `highlightDart()` HTML-escapes `&`, `<`, `>` before tokenizing (verified by `tests/security.test.js`) | **PASS** |
