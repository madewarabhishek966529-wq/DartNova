# DartNova — Complete Project Audit (`docs/PROJECT_AUDIT.md`)

**Audit Date:** December 30, 2026  
**Repository:** `c:\Users\madew\Desktop\Production Project\DartNova`  
**Git Branch / HEAD:** `main...origin/main` @ `f20550a` (`Redesign and Restructure`)  
**Uncommitted Working Tree State (Preserved, Untouched During Audit):**
- `M src/registry/components.js` (live `spring-fab` & `fluid-tab-bar` animation fixes)
- `M src/registry/visualizers/navigation.js` (all 24 roadmap navigation & menu visualizers repaired)
- `?? tests/navigation-visualizers.test.js` (new 4-test / 26-component navigation verification suite)

**Audit Framework:** Full codebase inspection aligned with **26 Fixes for Your Vibe Coded App** (applied strictly where technically relevant to DartNova's actual architecture).

---

## 1. Architecture & Component Stack Discovery

| Layer | Actual Repository Implementation | Notes |
|---|---|---|
| **Frontend** | Vanilla JS (ES Modules), HTML5, CSS3, Vite `5.4.21` | Client-side hash-routed SPA (`#landing`, `#playground[/:id]`, `#favorites`, `#docs`) with 468 components across 18 categories |
| **Backend / APIs** | **None** | Pure static client-side Jamstack site; no REST/GraphQL server, no auth endpoints |
| **Database** | **None** | Browser `localStorage` only (`dartnova_favorites`, `dartnova_sound_enabled`, `dartnova_split_ratio`) |
| **Authentication** | **None** | Public open-source developer showcase & code playground |
| **External Integrations** | DartPad (`https://dartpad.dev`), Google Fonts (`fonts.googleapis.com`), Unsplash avatar photos (`images.unsplash.com`), GitHub/Flutter/Dart outbound links | Unsplash avatar backgrounds break offline / under strict CSP |
| **Flutter Library** | `examples/flutter/` (`package:dartnova`, Dart/Flutter `>=3.0.0`, 0 external pub deps) | 26 standalone widgets + barrel `lib/dartnova.dart` + 8 widget tests |
| **Dependencies** | Prod: `prismjs@1.30.0` (**unused**). Dev: `vite@5.4.21`, `vitest@2.1.9`, `happy-dom@21.0.1` | 6 known upstream `devDependencies` security advisories (`tinypool`, `esbuild`, `@vitest/mocker`) |
| **Deployment / CI** | None configured | Static `dist/` build only; no `.github/workflows`, no `vercel.json`/`netlify.toml`, no ESLint/Prettier, no `analysis_options.yaml` |

---

## 2. Applicability of "26 Fixes for Your Vibe Coded App"

| # | Fix Area | Applies to DartNova? | Current Status |
|---|---|:---:|---|
| 1 | Data Ownership / RLS / IDOR | N/A (No backend/DB/users) | Architecturally N/A |
| 2 | Secret Management | Yes | **Pass** — 0 secrets in files or git history; add `.env*` guard to `.gitignore` |
| 3 | Input Validation & XSS | **Yes (Critical)** | **Fail** — 8 unescaped `innerHTML` XSS sinks in `components.js`; `sanitizeSearchQuery` unused; missing CSP |
| 4 | Authentication Security | N/A | No authentication system |
| 5 | Rate Limiting | N/A | No backend API endpoints |
| 6 | Bot Protection (Turnstile) | N/A | No public registration/contact submission forms |
| 7 | Database Backups | N/A | No database |
| 8 | Search Debouncing (~300 ms) | **Yes** | **Partial** — `navigation.js` is 80ms; `landing.js` & `command-palette.js` have 0ms debounce |
| 9 | Image Optimization | **Yes (Low/Med)** | External Unsplash avatar URLs in `components.js` have no offline/alt fallback; SVG favicon/logo already lightweight |
| 10 | Database Optimization | N/A | No database |
| 11 | Compression (Brotli/Gzip) | **Yes** | **Missing** — no hosting config (`vercel.json`/`netlify.toml`/`_headers`) |
| 12 | Pagination | **Yes (High)** | **Missing** — Visual Gallery renders all 468 card DOM shells at once instead of paginating (e.g. 24–36/page) |
| 13 | CDN & Static Caching | **Yes** | **Missing** — no `Cache-Control: immutable` config for hashed `dist/assets/*`; `catalog-registry` (589 kB) loaded eagerly on landing page |
| 14 | Redis Caching | N/A | No backend server |
| 15 | Skeleton Loaders | **Yes** | **Missing** — lazy Gallery cards & dynamic imports lack skeleton placeholders |
| 16 | Optimistic UI | **Yes** | **Buggy** — toggling Favorite in `preview.js` rebuilds the entire workspace DOM & restarts the active animation |
| 17 | Empty States | **Yes** | **Partial** — `navigation.js` & `landing.js` have empty states; **Visual Gallery has no empty state** |
| 18 | Responsive Design (360–1440px) | **Yes** | **Improved / Needs Live Verification** — breakpoints implemented; live browser screenshot check pending outside sandbox; `code-panel.js` feedback broken `<1250px` |
| 19 | Layout Stability (CLS) | **Yes** | **Partial** — preview heights reserved, but Favorite toggle remounts workspace & causes layout/animation jump |
| 20 | External Service Reliability | **Yes** | **Partial** — `openInDartPad` ignores popup-blocker / clipboard failure; Unsplash images break offline |
| 21 | Scalability | Static CDN Ready | Edge-cacheable SPA; zero server session state |
| 22 | Load Balancing | N/A | Static site served via CDN |
| 23 | Error Monitoring & Logging | **Yes** | **Missing** — no global `error` / `unhandledrejection` structured client monitor |

---

## 3. Master Issue Summary (By Severity)

### Critical Issues
| ID | Issue | Affected File(s) | Root Cause | Recommended Solution |
|---|---|---|---|---|
| **CRIT-01** | **8 DOM XSS Sinks in Live Component Previews** | `src/registry/components.js` (lines 33, 206, 1109, 1871, 2593, 3364, 3698, 3873) | User-editable text props (`label`, `title`, `subtitle`, `username`, `role`, `message`, `percent`) interpolated raw into `.innerHTML` without `escapeHtml()` | Escape all interpolated prop strings with `escapeHtml()` or set via `.textContent` |
| **CRIT-02** | **21 Components Generate Uncompilable Dart Code** | `src/registry/visualizer.js:88`, `src/utils/code-generator.js:106–117` | 15 components start class names with digits (`class 3DFlipTile`, `class 8SectorPieMenuWheel`); 6 live components place `import 'dart:math'`/`'dart:async'` after `void main()` | Prefix/sanitize Dart identifiers starting with digits (`Nova3D...`) and hoist all `import` directives to file top |
| **CRIT-03** | **442 / 468 Components Output Identical Placeholder Flutter Widget** | `src/registry/visualizer.js:117–214` | `createRoadmapComponent()` uses one generic tap-to-glow `Container(child: Text(name))` template for all 442 roadmap components while labeling them `complete` / `Live Demo` | Build category-specific real Flutter animation templates (18 genuine motion primitives) and transparently label `Starter Template` vs. `Bespoke Widget` |
| **CRIT-04** | **178 Static-Only Visualizers + 88 Single-Quoted `${accent}` Bugs Across 17 Categories** | `src/registry/visualizers/*.js` (all except `navigation.js`) | 178 visualizer branches have zero event listeners and zero animations; 88 `cssText` strings use `'...${accent}...'` single quotes; 17/18 files ignore `duration` | Fix all 88 single-quoted template bugs, wire `duration`, and upgrade static stubs into real interactive/animated Motion UI visualizers |

### High Issues
| ID | Issue | Affected File(s) | Root Cause | Recommended Solution |
|---|---|---|---|---|
| **HIGH-01** | **3 Missing CSS `@keyframes` & 2 Dead Custom Props** | `styles/components.css`, `styles/motion-catalog.css`, `src/registry/components.js`, `src/registry/visualizers/buttons.js` | `dnBorderPulse` (`glow-pulse-card`), `dnMarqueeScroll` (`kinetic-marquee`), and `dnRippleWave` (`ripple-pulse-button`) are never defined; `--glow-size` & `--shimmer-speed` are never read | Define all 3 `@keyframes` and bind `var(--glow-size)` / `var(--shimmer-speed)` in CSS |
| **HIGH-02** | **Flutter `SwipeablePhysicsCard` Listener Memory/CPU Leak** | `examples/flutter/lib/cards/swipeable_card.dart:56–61` & `src/registry/components.js` | `_springController.addListener(...)` registered inside `_onPanEnd` on every swipe without removal | Register a single listener once in `initState()` (and mirror fix in `components.js`) |
| **HIGH-03** | **Flutter SDK Version Incompatibility (`.withValues` vs `>=3.0.0`)** | `examples/flutter/pubspec.yaml`, 3 Flutter widgets, `src/registry/visualizer.js` | `.withValues(alpha: ...)` requires Flutter `3.27+`, conflicting with declared `flutter: ">=3.0.0"` and 7 widgets using `.withOpacity()` | Align APIs consistently with `pubspec.yaml` SDK constraint (either `.withOpacity()` for `>=3.0.0` or bump constraint to `>=3.27.0` and modernize all 26 widgets) |
| **HIGH-04** | **6 Upstream `devDependencies` Advisories** | `package.json` / `package-lock.json` (`tinypool@1.1.1`, `esbuild@0.21.5`, `@vitest/mocker@2.1.9`) | Outdated `vite@5.4.21` and `vitest@2.1.9` toolchain | Upgrade `vite` and `vitest` to patched releases and verify `npm audit` |
| **HIGH-05** | **Broken Keyboard Accessibility in `accessibility.js`** | `src/utils/accessibility.js:30,55` | `Space` calls `e.preventDefault()` even on focused `<button>`/`<a>` and toggles unused `isPlaying`; `/` intercepts key on Landing/Docs where `#component-search` is hidden | Ignore `Space` on interactive elements (or wire play/pause properly), and make `/` open Command Palette when not in Playground |
| **HIGH-06** | **27 Control-to-Snippet Sync Mismatches + Multi-Text Overwrite** | `src/utils/code-generator.js:35–85`, `src/registry/components.js` | Live control prop names (`glowSize`, `cutSize`, `percent`, `speed`) don't match snippet param names (`glowRadius`, `value`, `velocity`); regex `(${propName}\|text\|label\|title)` overwrites sibling text fields and corrupts `$` patterns | Use prop-specific replacement with function replacers and align control props / snippet parameters |
| **HIGH-07** | **Eager 589 kB Registry Load on Landing + Unpaginated 468-Card Gallery** | `src/views/landing.js`, `src/playground/preview.js` | All 468 visualizers load synchronously at boot; Gallery injects 468 card shells at once and has no empty state | Dynamically import full registry on Playground/Search entry and paginate Gallery (24–36 items/page + Load More + Empty State + Skeletons) |

### Medium & Low Issues
- **MED-01:** `src/utils/highlighter.js` runs `//` comment regex before string literals (corrupting `'https://...'`), breaks triple quotes `'''`, and interprets `$` replacement tokens.
- **MED-02:** `preview.js` favorite button click triggers full workspace re-render & restarts active animation instead of optimistic in-place toggle.
- **MED-03:** `landing.js` hero quick search has 0ms debounce (destroys & remounts 6 live previews on every keystroke); `sanitizeSearchQuery()` in `security.js` is never called.
- **MED-04:** Missing CSP `<meta>` header in `index.html`, no global client error monitor (`error` / `unhandledrejection`), and `openInDartPad()` doesn't handle popup-blocker or clipboard failure.
- **MED-05:** `examples/flutter/lib/text/kinetic_marquee.dart` ignores `widget.velocity`; `spring_fab.dart` applies negative `Transform.scale` during `Curves.easeInBack` reverse close.
- **MED-06:** `code-panel.js` Download/DartPad button feedback updates only `.btn-label-long` (hidden `<1250px`).
- **MED-07:** External Unsplash avatar images in `components.js` have no offline fallback or `alt` attributes.
- **LOW-01:** Unused production dependency `prismjs@1.30.0`, dead `src/playground/resizer.js`, outdated `README.md` ("160 components across 16 categories") and `examples/flutter/README.md` (missing 6 widgets).
- **LOW-02:** No CI/CD pipeline (`.github/workflows`), no ESLint/Prettier, no `examples/flutter/analysis_options.yaml`, no deployment cache/compression config.

---

## 4. Detailed Companion Reports
- [BUG_REPORT.md](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/docs/BUG_REPORT.md) — Full defect catalog with root causes & exact file/line references
- [SECURITY_AUDIT.md](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/docs/SECURITY_AUDIT.md) — Threat model, XSS sinks, secret scan, CSP & dependency advisories
- [PERFORMANCE_AUDIT.md](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/docs/PERFORMANCE_AUDIT.md) — Bundle breakdown, rendering bottlenecks, debouncing, pagination & caching plan
- [TESTING_REPORT.md](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/docs/TESTING_REPORT.md) — Current 48/48 Vitest baseline, untested modules, Flutter test gaps & test strategy

---

## 5. Phased Implementation Plan (Awaiting Approval)

1. **Checkpoint & Safety:** Create a clean Git checkpoint/backup branch preserving existing uncommitted Navigation & Menus work before modifying any files.
2. **Phase 2 — Security Hardening:** Fix all 8 `components.js` XSS sinks, wire `sanitizeSearchQuery()`, add CSP to `index.html`, remove unused `prismjs`, add `.env*` ignore rule, and upgrade `vite`/`vitest` (with approval for network install).
3. **Phase 3 — Performance Optimization:** Tune search debouncing (~250–300ms on landing/palette/sidebar), paginate Visual Gallery (24/page + Load More), lazy-load full registry chunk on Playground demand, replace/fallback external Unsplash avatar URLs, and add static CDN/compression headers config.
4. **Phase 4 — UX & Motion UI Quality:** Fix all 88 single-quoted `${accent}` visualizer bugs, fix 3 missing CSS `@keyframes` & dead custom props, upgrade static-only visualizers across remaining categories to real interactive animations with `duration` support, add Gallery empty state & card skeletons, make Favorite button update optimistically in-place, fix `accessibility.js` (`Space`/`/`), and fix `<1250px` code action labels.
5. **Phase 5 & 6 — Reliability, Dart Code Correctness & Monitoring:** Fix 21 uncompilable Dart outputs (15 digit class names + 6 mid-file imports), upgrade roadmap Flutter templates to category-specific animations + align SDK version (`withOpacity`/`withValues`), fix 27 live control-to-snippet syncs, fix `highlighter.js`, fix `openInDartPad` failure handling, fix Flutter package defects (`SwipeablePhysicsCard`, `KineticMarquee`, `SpringSpeedDialFAB`), and add lightweight structured client error monitoring.
6. **Phase 7–10 — Complete Testing, Final Validation & Deliverables:** Expand Vitest unit/integration/regression tests across all untested modules, expand & run Flutter `analyze`/`test` (outside sandbox), verify live responsive viewports (360px/390px/768px/1024px/1440px), add GitHub Actions CI, and finalize `CHANGELOG.md` & `DEPLOYMENT_GUIDE.md`.
