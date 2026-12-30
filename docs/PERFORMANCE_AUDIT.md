# DartNova — Performance Audit (`docs/PERFORMANCE_AUDIT.md`)

**Audit Date:** December 30, 2026  
**Framework Reference:** 26 Fixes #8–#19 (Search Debouncing, Images, Compression, Pagination, CDN, Skeletons, Optimistic UI, Layout Stability)

---

## 1. Current Production Build Metrics (`dist/`)

Measured from `npm run build` (Vite `5.4.21`, built in `905ms`):

| Asset | Unminified | Gzip | Analysis |
|---|---:|---:|---|
| `dist/index.html` | `8.29 kB` | `2.93 kB` | Clean SPA shell with Google Fonts `<link rel="preconnect">` |
| `dist/assets/index-*.css` | `77.91 kB` | `14.39 kB` | Already reduced by `-14.46 kB` (-15.7%) after dead CSS cleanup |
| `dist/assets/index-*.js` | `87.09 kB` | `22.36 kB` | App shell, router, store, landing/docs/playground controllers |
| `dist/assets/catalog-registry-*.js` | `587.65 kB` | `109.35 kB` | **Bottleneck:** All 468 components & 18 visualizers loaded eagerly on Landing page boot |
| `dist/assets/favicon-*.svg` | `0.27 kB` | `0.20 kB` | Inline-ready SVG icon |
| **Total Static Payload** | **`761.21 kB`** | **`149.23 kB`** | Core shell is lean; registry chunk is 77% of JS payload |

---

## 2. Performance Bottlenecks Discovered

### PERF-01: Eager 589 kB Registry Download on Landing Page Boot
- **Severity:** **High**
- **Affected Files:** `src/views/landing.js`, `src/router.js`, `src/playground/navigation.js`, `src/utils/command-palette.js`
- **Root Cause:** Static top-level `import { COMPONENTS } from '../registry/components.js'` pulls all 442 roadmap specs and all 18 visualizer modules (`587.65 kB`) before the Landing page renders its 6 featured cards.
- **Recommended Solution:** Keep lightweight metadata/featured 6 components in the initial entry or dynamically `import()` roadmap/visualizer chunks on entering `#playground` or opening Command Palette, paired with a lightweight loading skeleton.

### PERF-02: Unpaginated Visual Gallery Injects 468 Card DOM Shells Simultaneously
- **Severity:** **High**
- **Affected File:** `src/playground/preview.js:140–175`
- **Root Cause:** Although `IntersectionObserver` now prevents mounting all 468 visualizers simultaneously, `filtered.map(...)` still creates and parses **468 card DOM trees (~4,700 DOM nodes)** in a single `innerHTML` pass when opening Visual Gallery.
- **Recommended Solution:** Paginate Gallery to **24–36 cards per page** with a clean "Load More (showing 24 of 468)" button or page switcher, plus a skeleton shimmer placeholder inside `.gallery-card-preview` before `IntersectionObserver` mounts it.

### PERF-03: Inconsistent & Missing Search Debouncing (Fix #8)
- **Severity:** **Medium**
- **Affected Files:**
  - `src/views/landing.js:350` — **0 ms debounce** (tears down & re-mounts all 6 live featured previews on every keystroke!)
  - `src/utils/command-palette.js:139` — **0 ms debounce** (filters 468 components & rebuilds 50 DOM nodes synchronously on every keystroke)
  - `src/playground/navigation.js:211` — `80 ms` debounce (short; tuning to `200–300 ms` reduces redundant 468-row list rebuilds during fast typing)
- **Recommended Solution:** Apply consistent debouncing (`250–300 ms` on Landing & Sidebar search; `150–200 ms` on Command Palette for snappy feel) with timer cleanup on unmount/clear.

### PERF-04: Toggling Favorite in Inspector Rebuilds Entire Workspace DOM & Restarts Animation (Fixes #16 & #19)
- **Severity:** **Medium**
- **Affected File:** `src/playground/preview.js:420`
- **Root Cause:** `state.favorites !== prev?.favorites` triggers full `render()` even in Inspector mode, destroying `#preview-canvas-container`, tearing down & recreating `controls.js`, and causing visual jitter / layout shift.
- **Recommended Solution:** In Inspector mode, update `#workspace-fav-btn`'s `.is-fav` class and text optimistically in-place without rebuilding the workspace or restarting the animation.

### PERF-05: Missing Static Hosting Compression & CDN Cache Headers (Fixes #11 & #13)
- **Severity:** **Medium**
- **Affected Files:** Deployment configuration (none present)
- **Root Cause:** No `vercel.json`, `netlify.toml`, or `public/_headers` specifies long-lived `Cache-Control: public, max-age=31536000, immutable` for hashed `dist/assets/*` or `no-cache` for `index.html`, nor verifies Brotli/Gzip serving.
- **Recommended Solution:** Add standard static hosting header config (compatible with Netlify/Cloudflare Pages/Vercel) documenting CDN caching and Brotli/Gzip delivery without adding paid services.

### PERF-06: External Unoptimized Unsplash Images in 2 Live Components (Fix #9)
- **Severity:** **Low**
- **Affected File:** `src/registry/components.js:1738–1741, 1866`
- **Root Cause:** `avatar-group` and `tooltip-avatars` trigger 4 external HTTP requests to `images.unsplash.com` on render with no offline fallback.
- **Recommended Solution:** Replace with crisp local inline SVG / CSS gradient avatar badges (zero network requests, instant render, 0 CLS).

### PERF-07: Remaining Dead Code & Unused Assets
- **Severity:** **Low**
- **Affected Files:** `src/playground/resizer.js`, `package.json` (`prismjs`)
- **Root Cause:** Legacy vertical split resizer is unused (`index.html` omits `.playground-resizer`; CSS hides it); `prismjs` is never imported.
- **Recommended Solution:** Remove dead `resizer.js` and `prismjs` once confirmed by user.

---

## 3. Already-Verified Optimizations in Place
- `IntersectionObserver` lazy-mounting/unmounting in Visual Gallery (`src/playground/preview.js`)
- Single $O(n)$ grouping + single delegated click listener + persistent search shell in Sidebar (`src/playground/navigation.js`)
- Command Palette DOM cap (`MAX_RENDERED_RESULTS = 50`) in `src/utils/command-palette.js`
- Automatic teardown of hidden Landing/Playground animations on view switch (`src/views/landing.js`, `src/playground/preview.js`)
- Disabled `pointermove` spotlight listeners on touch (`pointer: coarse`) and `prefers-reduced-motion` devices (`src/utils/mouse-glow.js`)
- Non-blocking Google Fonts `<link rel="preconnect">` in `index.html`
- `-14.46 kB` dead CSS removed from `styles/landing.css`, `styles/layout.css`, `styles/tokens.css`, `styles/playground.css`
