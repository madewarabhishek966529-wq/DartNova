# DartNova — Comprehensive Project Audit (`docs/PROJECT_AUDIT.md`)

**Audit Date:** December 30, 2026  
**Repository:** `c:\Users\madew\Desktop\Production Project\DartNova`  
**Git Branch / HEAD:** `main...origin/main` @ `f087523` (`fixed readme file v`) — working tree clean before audit  
**Audit Scope:** Full static code inspection, live test suite execution (Vitest), CSS/DOM/Dart parity scanning, security review, performance analysis, and architecture audit across both the Web Showcase (Vanilla JS/Vite) and Flutter Reference Package (`examples/flutter/`).

> [!NOTE]
> An earlier report suite exists under `reports/` (`reports/website-audit.md`, `reports/bug-report.md`, `reports/security-audit.md`, etc.). This independent audit re-inspected the actual repository source of truth and uncovered multiple critical functional, security, Dart compilation, memory-leak, and visual defects that were missed in the prior reports.

---

## 1. Project Overview

**DartNova** (*"Motion for Flutter"*) is a client-side interactive UI motion library and developer showcase for Flutter developers, bundled alongside a standalone zero-dependency Flutter reference package:

1. **Web Showcase & Interactive Playground (Root — Vite + Vanilla ES Modules):**
   - Catalogs **468 motion components** organized across **18 formal categories** (26 components per category).
   - Provides a Landing page (`#landing`), Interactive Playground (`#playground` / `#playground/<id>`), Favorites filter view (`#favorites`), and Developer Documentation (`#docs`).
   - Supports Inspector and Visual Gallery modes, live property customization controls, dark/light/AMOLED/grid canvas surfaces, Fluid/Tablet/Phone viewport frames, an IDE-style Dart code viewer (`Widget Usage`, `Complete Implementation`, `Parameters & API`), Copy Code, Download `.dart`, Run in DartPad, 4 accent themes, synthesized Web Audio click feedback, and a `⌘K` Command Palette.
2. **Flutter Reference Package (`examples/flutter/`):**
   - Pure Dart/Flutter library (`package:dartnova`, zero external pub dependencies) containing **26 standalone widget source files** exported via `lib/dartnova.dart` and tested by `test/dartnova_test.dart`.

**No backend server, database, or authentication system exists.** All persistence is client-side via `localStorage` (`dartnova_favorites`, `dartnova_theme`, `dartnova_sound_enabled`, `dartnova_split_ratio`).

---

## 2. Technology Stack

| Layer | Technology | Configured / Installed Version | Notes |
|---|---|---|---|
| **Web Runtime** | Vanilla JS (ES Modules), HTML5, CSS3 | Native Browser ESM | Zero frontend framework |
| **Build Tool / Dev Server** | Vite | `^5.4.2` (installed `5.4.21`) | Port `3000`, Rollup chunk split for `src/registry` |
| **Runtime Dependencies** | `prismjs` | `^1.29.0` (installed `1.30.0`) | **Unused** — never imported anywhere in `src/` |
| **Test Framework (Web)** | Vitest + `happy-dom` | `^2.0.5` (`2.1.9`) / `^21.0.1` | 8 test files, 37 passing tests |
| **Flutter Package** | Flutter / Dart SDK | `sdk: >=3.0.0 <4.0.0`, `flutter: >=3.0.0` | `flutter_lints: ^3.0.0`, 0 runtime pub deps |
| **Local Toolchain** | Node.js / npm / Flutter | Node `v24.21.0`, npm `11.19.0`, `C:\flutter\bin\flutter.bat` | Flutter CLI could not run inside sandbox (cache lockfile access outside workspace) |
| **External Web Assets** | Google Fonts (`Inter`, `JetBrains Mono`, `Outfit`) | Loaded via `@import` in `styles/base.css` | External network dependency; no SRI/fallback preload |
| **CI/CD & Linters** | None | — | No `.github/workflows`, ESLint, Prettier, or `analysis_options.yaml` |

---

## 3. Existing Architecture

```text
index.html (SPA shell: Header, Mobile Drawer, #view-landing, #view-playground, #view-docs)
 └── src/main.js (Bootstrap, theme/audio/mobile drawer, view switcher, MutationObserver for controls)
      ├── src/state.js (Singleton pub/sub Store synced with localStorage favorites)
      ├── src/router.js (Hash router: #landing, #playground[/:id], #favorites, #docs, #components, #categories)
      ├── src/views/
      │    ├── landing.js (Hero, quick search, 6 live featured cards, 18 category cards, workflow, footer)
      │    └── docs.js (Static HTML developer guide + Dart snippets)
      ├── src/playground/
      │    ├── navigation.js (Sidebar search, category/sort dropdowns, All/Favorites filter, 468-item list)
      │    ├── preview.js (Inspector mode + Visual Gallery bento grid + viewport/canvas toolbars)
      │    ├── controls.js (Dynamic prop sliders, text inputs, color pickers, toggles)
      │    ├── code-panel.js (IDE code viewer, Usage/Full/Params tabs, Copy/Download/DartPad)
      │    └── resizer.js (DEAD CODE — .playground-resizer removed from index.html & hidden via CSS)
      ├── src/registry/
      │    ├── categories.js (19 entries: 'all' + 18 motion categories)
      │    ├── components.js (26 bespoke LIVE_COMPONENTS + spread of ROADMAP_COMPONENTS = 468 total)
      │    ├── roadmap-components.js (Aggregates 18 modules under src/registry/roadmap/*.js)
      │    ├── visualizer.js (createMotionVisualizer dispatcher + createRoadmapComponent factory)
      │    └── visualizers/*.js (18 category DOM visualizer modules)
      └── src/utils/
           ├── accessibility.js, audio.js, clipboard.js, code-generator.js,
           └── command-palette.js, favorites.js, highlighter.js, mouse-glow.js, security.js

examples/flutter/
 ├── pubspec.yaml (0 runtime pub dependencies)
 ├── lib/dartnova.dart (Barrel exporting 26 widgets across avatars/, buttons/, cards/, effects/, text/)
 └── test/dartnova_test.dart (8 Flutter widget tests covering 8 of 26 widgets)
```

### Architectural Patterns & Observations
- **Centralized Pub/Sub Store (`src/state.js`):** Simple synchronous `Set` of listeners receiving `(state, prevState)`. Modules re-render sections via full `innerHTML` replacement rather than fine-grained DOM patching.
- **Dual-Tier Component Catalog:** Despite all 468 components being tagged `status: 'complete'`, the catalog actually consists of **26 bespoke live components** (backed by matching widgets in `examples/flutter/lib/`) and **442 factory-generated roadmap components** (`createRoadmapComponent()`).
- **No Build-Time Compilation Check for Generated Dart:** Generated Flutter code strings live inside JS template literals with no automated `dart analyze` verification against generated output.

---

## 4. Feature Inventory

| Feature | Entry Point(s) | Current Status | Audit Verdict |
|---|---|---|---|
| Landing Hero & Quick Search | `src/views/landing.js` | Implemented | Working, but re-mounts all 6 featured previews on every keystroke; `#components` / `#categories-showcase` anchors mismatch `router.js` |
| Featured Curated Cards (6) | `src/views/landing.js` | Implemented | Working, but previews keep running when hidden; double re-renders on favorite toggle |
| 18-Category Showcase | `src/views/landing.js` | Implemented | Working |
| Hash Router | `src/router.js` | Implemented | `#components` broken (targets `#featured-components` instead of `#featured-animations`); `#categories-showcase` falls through; no cleanup on re-init |
| Sidebar Search, Filter & Sort | `src/playground/navigation.js` | **Broken UX** | Typing 1 char destroys `#component-search` before focus check, dropping focus immediately |
| Live Preview Inspector | `src/playground/preview.js` | Partially Broken | Re-renders entire workspace & destroys active controls on every prop change due to `state.js` bug; `isPlaying` & `animationSpeed` unused |
| Visual Gallery Mode | `src/playground/preview.js` | Severe Perf/UX | Mounts all 468 live visualizers simultaneously; card click does nothing; inspecting keeps stale `componentProps` & stale URL hash |
| Property Controls Dock | `src/playground/controls.js` | **Critically Broken** | Destroyed mid-drag/mid-type; leaks a permanent store subscriber on every prop/component change; XSS in text inputs |
| Dynamic Flutter Code Generator | `src/utils/code-generator.js` | **Broken Dart Output** | Produces uncompilable Dart for 15 digit-prefixed components + 6 live components with `dart:math`/`dart:async`; 22/26 live controls don't update snippet |
| IDE Code Viewer (Usage/Full/Params) | `src/playground/code-panel.js` | Partially Broken | Copy/Download/DartPad work, but 442/468 components show identical generic boilerplate widget; button feedback misses short labels on `<1250px` |
| Dart Syntax Highlighter | `src/utils/highlighter.js` | Buggy | Breaks on `//` inside strings, triple-quoted strings, and `$` replacement sequences (`$&`, `$'`, `$$`) |
| Favorites Persistence | `src/utils/favorites.js` | Implemented | Works on valid arrays; crashes if `localStorage` contains non-array JSON |
| Command Palette (`⌘K`) | `src/utils/command-palette.js` | Implemented | Works, but renders all 468 DOM nodes on open; doesn't exit Gallery mode on select; missing ARIA dialog semantics |
| Accent Themes (4) & Web Audio | `src/main.js`, `src/utils/audio.js` | Implemented | Works; unguarded `localStorage` reads crash on boot if storage access is blocked |
| Accessibility & Shortcuts | `src/utils/accessibility.js` | Partially Broken | `Space` shortcut intercepts focused `<button>`/`<a>` elements in playground and toggles unused `isPlaying`; `/` swallows key on Landing/Docs |
| Documentation View | `src/views/docs.js` | Outdated Copy | Claims 26 widgets/category in paragraph but hardcodes `"10 widgets"` on all 18 category cards |
| Split Resizer | `src/playground/resizer.js` | **Dead Code** | `.playground-resizer` does not exist in `index.html` and is `display: none !important` in CSS |
| Flutter Reference Package | `examples/flutter/` | Partially Broken | 26 widgets, 1 confirmed listener leak (`SwipeablePhysicsCard`), mixed SDK 3.0 vs 3.27 APIs, unused `velocity` prop in `KineticMarquee`, only 8/26 tested |

---

## 5. Critical Issues

### CRIT-01: `store.updateComponentProp()` Omits `prevState`, Breaking Live Property Controls & Causing Unbounded Memory Leaks
- **Location:** `src/state.js` (lines 21–30), `src/playground/preview.js` (lines 420–453), `src/playground/navigation.js` (lines 275–289), `src/main.js` (lines 48–56)
- **Root Cause:** `updateComponentProp()` calls `this.notify()` with no argument (`prevState === undefined`). Every subscriber checks `state.X !== prev?.X`, which always evaluates to `true`.
- **Impact:**
  1. Every slider drag step or keystroke in `controls.js` forces `preview.js` to replace the entire `workspaceEl.innerHTML`, destroying the focused input/slider mid-interaction.
  2. Destroying `#controls-dock-mount` triggers `main.js`'s `MutationObserver`, which calls `setupControls()` again and registers a **brand-new permanent `store.subscribe()` listener** on a detached DOM node — leaking listeners and DOM references on every property edit and every component switch.
  3. Every property edit also re-renders the entire 468-item sidebar DOM in `navigation.js` and re-runs `updateView` + `updatePlaygroundLayout` in `main.js`.

### CRIT-02: DOM Cross-Site Scripting (XSS) via Unescaped Component Props & Controls
- **Location:** `src/playground/controls.js` (line 77), `src/registry/components.js` (lines 33, 206, 1109, 1871, 2593, 3347, 3681, 3856)
- **Root Cause:** User-editable text control values (`label`, `title`, `subtitle`, `username`, `role`, `message`) are interpolated directly into `.innerHTML` without `escapeHtml()` in 8 live component renderers and in `controls.js`'s `<input value="${val}">`.
- **Impact:** Typing `" onfocus="alert(1)` or `<img src=x onerror=alert(1)>` in any text property control immediately executes arbitrary JavaScript in the browser context. (The earlier `reports/security-audit.md` only tested `#component-search` and missed this vector.)

### CRIT-03: 94.4% of Catalog (442 / 468 Components) Generates Identical Generic Placeholder Flutter Code
- **Location:** `src/registry/visualizer.js` (`createRoadmapComponent`, lines 117–214)
- **Root Cause:** All 442 components in `src/registry/roadmap/*.js` are tagged `status: 'complete'` and `badge: 'Live Demo'`, yet all 442 return the exact same 75-line boilerplate `GestureDetector` -> `AnimatedBuilder` -> `Container(child: Text('${name}'))` widget regardless of whether the component claims to be a *3D Rotating Cube*, *GLSL Fluid Smoke Shader*, *Donut Chart*, *Password Strength Meter*, or *Voice Orb Pulsar*.
- **Impact:** Misleads Flutter developers copying "production-ready" Dart code — pasting the code produces a plain clickable text box rather than the previewed animation.

### CRIT-04: Generated Standalone Flutter Code Fails to Compile for 21 Components
- **Location:** `src/registry/visualizer.js` (line 88), `src/utils/code-generator.js` (lines 106–117)
- **Root Cause (Part A — 15 Invalid Dart Class Identifiers):** `name.replace(/[^a-zA-Z0-9]/g, '')` produces identifiers starting with digits for 15 components (`3DTextExtrusion`, `3DFlipTile`, `3DCubePageTurn`, `8SectorPieMenuWheel`, `35mmFilmStripReel`, `6DigitOTPVerificationBox`, `5StarRatingBurst`, etc.) in both `flutterFullCode` and `generateStandaloneFlutterApp()` (`class 3DFlipTilePreviewApp`). Dart syntax forbids identifiers starting with digits.
- **Root Cause (Part B — 6 Mid-File Dart Import Errors):** `generateStandaloneFlutterApp()` strips only `import 'package:flutter/material.dart';` and appends `cleanWidgetCode` after `void main()` and `class ...PreviewApp`. Six live components (`typing-text` with `dart:async`; `wave-animation`, `particle-motion`, `spring-fab`, `swipeable-card`, `neon-gauge` with `dart:math`) end up with `import` directives in the middle of the file, which fails Dart compilation (`Directives must appear before any declarations`).

### CRIT-05: 90 Single-Quoted Template Literal Bugs Break Styling Across 15 of 18 Visualizer Modules
- **Location:** `src/registry/visualizers/*.js` (15 files: `ai-interactions.js` [15], `three-d.js` [11], `media.js` [10], `experiments.js` [9], `forms.js` [8], `charts.js` [6], `lists.js` [6], `micro-interactions.js` [6], `overlays.js` [5], `gestures.js` [4], `backgrounds.js` [3], `navigation.js` [2], `shaders.js` [2], `transitions.js` [2], `text.js` [1])
- **Root Cause:** Inline `style.cssText = '...${accent}...'` uses single quotes (`'...'`) instead of template literal backticks (`` `...` ``).
- **Impact:** Literal strings `${accent}` are injected into CSS properties (`border`, `color`, `background`, `box-shadow`, `filter`), which browsers discard as invalid CSS declarations — silently breaking accent colors, borders, and theme previews on ~90 components.

---

## 6. Major Bugs

| ID | Location | Description & Impact |
|---|---|---|
| **BUG-A1** | `src/playground/navigation.js:189–194` | **Sidebar Search Focus Loss:** `document.activeElement?.id === 'component-search'` is checked *after* `sidebarEl.innerHTML = ...` replaces the DOM. Typing a single character drops focus from the search input. |
| **BUG-A2** | `styles/components.css`, `styles/motion-catalog.css`, `src/registry/components.js` | **3 Missing CSS `@keyframes` & Dead Custom Props:** `dnBorderPulse` (`glow-pulse-card`), `dnMarqueeScroll` (`kinetic-marquee`), and `dnRippleWave` (`ripple-pulse-button`) are referenced in JS but never defined in any CSS file — leaving two flagship live previews completely static. Additionally, `--glow-size` (`radial-glow-button`) and `--shimmer-speed` (`shimmer-effect`) are set in JS but ignored in CSS. |
| **BUG-A3** | `src/registry/visualizers/*.js` (all 18 files) | **Duration Control Completely Non-Functional on 442 Components:** `0 / 18` visualizer modules use the `duration` argument. Moving the `Duration (ms)` slider on any roadmap component has zero visual effect. |
| **BUG-A4** | `src/utils/code-generator.js:35–85` | **Live Snippet Sync Broken on 22 / 26 Live Components & Multi-Text Overwrite:** Property names in `controls` (`scaleHover`, `glowSize`, `cutSize`, `percent`, `speed`, etc.) do not match `flutterSnippet` parameters (`glowRadius`, `value`, `velocity`, etc.) or are absent from snippets. Also, `(${propName}|text|label|title)` overwrites all text fields when multiple text controls exist, and `$` sequences in values corrupt `.replace()`. |
| **BUG-A5** | `examples/flutter/lib/cards/swipeable_card.dart:56–61` & `src/registry/components.js` | **Flutter Listener Leak:** `_springController.addListener(() => setState(...))` is registered inside `_onPanEnd` on every single swipe release without ever removing previous listeners, causing unbounded `setState` multiplication. |
| **BUG-A6** | `examples/flutter/` & `src/registry/visualizer.js` | **Flutter SDK Version Mismatch (`withValues` vs `>=3.0.0`):** `pubspec.yaml` declares `flutter: ">=3.0.0"`, and 7 widgets use `.withOpacity(...)`, while 3 Flutter widgets (`spring_fab.dart`, `glow_pulse_card.dart`, `swipeable_card.dart`) and all 442 roadmap templates use `.withValues(alpha: ...)` (introduced in Flutter 3.27). Fails to compile on Flutter 3.0–3.26. |
| **BUG-A7** | `examples/flutter/lib/text/kinetic_marquee.dart` & `buttons/spring_fab.dart` | **Flutter Widget Logic Bugs:** `KineticMarquee` accepts `velocity` but hardcodes `Duration(seconds: 10)` and never reads `widget.velocity`. `SpringSpeedDialFAB` uses `reverseCurve: Curves.easeInBack`, whose value dips negative during close and flips child icons upside down via negative `Transform.scale`. |
| **BUG-A8** | `src/router.js:42–60` & `src/views/landing.js:104,213` | **Broken Anchor Routes:** `#components` queries `#featured-components`, but `landing.js` uses `id="featured-animations"`. Footer links to `#categories-showcase`, which `router.js` does not handle (falls through to `landing` without scrolling). |
| **BUG-A9** | `src/utils/accessibility.js:30,55` | **Broken Keyboard Accessibility:** `Space` in playground calls `e.preventDefault()` even when a `<button>` or `<a>` is focused (blocking standard keyboard activation) and toggles `isPlaying` which nothing listens to. `/` calls `e.preventDefault()` and tries to focus hidden `#component-search` when on `#landing` or `#docs`. |
| **BUG-A10** | `src/utils/highlighter.js:23–67` | **Syntax Highlighter Corruptions:** Single-line comment regex runs *before* string literals (breaking URLs like `'https://...'`); `'''...'''` runs after single-quote regex; `html.replace(token, tokenHtml)` interprets `$` replacement tokens inside Dart strings. |
| **BUG-A11** | `src/playground/preview.js:145–160` & `src/utils/command-palette.js:126` | **Stale State on Component Navigation:** Clicking "Inspect & Code" in Gallery mode omits `componentProps: { ...comp.defaultProps }` (bleeding previous component's props) and never updates `window.location.hash`. Selecting from Command Palette while in Gallery mode fails to switch `playgroundMode` back to `'inspector'`. |
| **BUG-A12** | `src/utils/audio.js:9`, `src/main.js:67`, `src/utils/favorites.js:11` | **Storage Error Crashes:** Unguarded `localStorage.getItem()` in `audio.js` and `main.js` throws `SecurityError` in strict privacy/sandboxed contexts, aborting app initialization. `getFavorites()` crashes if stored JSON parses to a non-array (`null`, `{}`). |
| **BUG-A13** | `src/views/docs.js:122`, `README.md`, `examples/flutter/README.md` | **Documentation & UI Copy Mismatches:** `docs.js` says "26 components each" right above 18 cards all hardcoded to `"10 widgets"`. `README.md` still advertises "160 components across 16 categories" and 4 test files. `examples/flutter/README.md` omits 6 existing Flutter widgets. |
| **BUG-A14** | `src/playground/code-panel.js:258,274` | **Button Feedback Broken Below 1250px:** `dartpadBtn.querySelector('span')` and `downloadBtn.querySelector('.btn-download-label')` update only the first (`.btn-label-long`) span, which is `display: none` under `1250px`. |

---

## 7. Missing Features & Incomplete Functionality

1. **Play/Pause & Animation Speed Controls:** `state.js` defines `isPlaying: true` and `animationSpeed: 1`, and `accessibility.js` toggles `isPlaying` on `Space`, but neither `preview.js` nor any component visualizer reads them.
2. **Real Flutter Implementations for Roadmap Catalog (or Honest Status Labeling):** 442 components are labeled `status: 'complete'` / `Live Demo` with placeholder Flutter code. Either real Flutter implementations need to be prioritized/implemented or roadmap items should be transparently distinguished (`prototype`/`preview-only`) rather than shipping stub Dart code as production-ready.
3. **Interactive Visualizers for Static Shader/Background Stubs:** Numerous visualizers (especially in `shaders.js`, `backgrounds.js`, `three-d.js`, `ai-interactions.js`) render static text boxes (`DISSOLVE BURN 🔥`, `WATER CAUSTICS 🌊`, `BLACK HOLE`) with no real animation other than a brief `scale(1.08)` on `restart()`.
4. **CI/CD Pipeline, Linting & Formatting:** Zero GitHub Actions workflows, no ESLint/Prettier config, no `examples/flutter/analysis_options.yaml`, no automated Dart compile/analyze check on generated snippets.
5. **Content Security Policy (CSP):** No CSP `<meta>` header or deployment security headers config.

---

## 8. Testing Coverage Gaps

### Executed Baseline Tests
- **Web (`npm test` / Vitest 2.1.9):** **8 test files, 37 / 37 passed** (11.02s).
- **Flutter (`flutter analyze` / `flutter test`):** **Not executed in sandbox** — `C:\flutter\bin\flutter.bat` blocked attempting to access/lock `C:\flutter\bin\cache\lockfile` outside the sandbox. Must be run outside the sandbox in Phase 4/5 once approved.

### Critical Coverage Gaps
| Area | Current Tests | Gaps |
|---|---|---|
| **UI Controllers** (`main.js`, `navigation.js`, `preview.js`, `controls.js`, `code-panel.js`, `landing.js`, `docs.js`) | **0 tests** | Entire UI layer is untested in Vitest (missed focus loss, subscriber leak, XSS, stale props, Gallery bugs) |
| **Utilities** (`accessibility.js`, `audio.js`, `clipboard.js`, `command-palette.js`, `mouse-glow.js`) | **0 tests** | No tests for keyboard shortcuts, command palette filtering/navigation, clipboard fallback, or storage errors |
| **State Store** (`tests/state.test.js`) | 3 trivial tests | Never asserted `prevState` passed to subscribers on `updateComponentProp()` |
| **Code Generator** (`tests/code-generator.test.js`) | 3 mock-only tests | Never tested against real 468 components (missed 15 invalid class names, 6 mid-file imports, 22 control mismatches) |
| **Highlighter** (`tests/highlighter.test.js`) | 5 happy-path tests | Never tested URLs inside strings, triple-quoted strings, or `$` interpolation tokens |
| **Registry** (`tests/registry.test.js`) | 8 tests | Verifies DOM nodes exist & lifecycle doesn't throw, but never checks broken `${accent}` CSS strings, missing CSS keyframes, or valid Dart syntax |
| **Dead Code Tested** (`tests/resizer.test.js`) | 4 tests | Tests `resizer.js` which is disconnected from `index.html` and hidden via CSS |
| **Flutter Widgets** (`examples/flutter/test/dartnova_test.dart`) | 8 widget tests | **18 / 26 Flutter widgets have zero tests**; no repeated-swipe regression test for `SwipeablePhysicsCard` |
| **Coverage Tooling** | None | `@vitest/coverage-v8` not installed; coverage % not measurable yet |

---

## 9. Performance Concerns

1. **Visual Gallery Mounts All 468 Visualizers Eagerly (`src/playground/preview.js:126–137`):** Switching to Gallery mode synchronously creates DOM trees and mounts live visualizers (including timers/event listeners) for all 468 cards at once with no pagination, virtualization, or `IntersectionObserver` lazy-mounting.
2. **Unbounded Store Subscriber & Detached DOM Leak (`src/main.js:48–56`, `src/state.js:22`):** Every component switch or property edit adds another permanent `setupControls` subscriber holding a reference to the destroyed `#controls-dock-mount` node.
3. **Background Animations Never Paused/Destroyed on View Switch:** The 6 featured live previews on `#landing` (including `typing-text` intervals) and the active preview in `#playground` (including `requestAnimationFrame` loops in `wave-animation` and `particle-motion`) continue running when hidden via `.view-hidden` (`display: none`).
4. **Full DOM Re-render of 468 Items on Every Search Keystroke:** Both `navigation.js` and `command-palette.js` rebuild and inject all matching items (up to 468 rows + listeners) via `innerHTML` on every `input` event without debouncing or result capping.
5. **Dead Code & Unused Dependencies:**
   - `prismjs` (`^1.29.0`) in `package.json` `dependencies` is completely unused.
   - `src/playground/resizer.js` is unused in live UI.
   - `styles/landing.css` contains ~700+ lines of dead CSS for removed landing page sections (`.hero-floating-card`, `.kinetic-ticker-wrapper`, `.component-card`, `.category-tile`, etc.).
   - `src/utils/mouse-glow.js` delegates `pointerover`/`pointermove` events looking for removed `.component-card` and `.category-tile` selectors.
6. **External Render-Blocking Font `@import`:** `styles/base.css` uses CSS `@import url('https://fonts.googleapis.com/...')`, which delays font discovery compared to `<link rel="preconnect">` + `<link rel="stylesheet">` in `index.html`.
7. **Bundle Size:** Even with `manualChunks`, `catalog-registry` is ~574 kB unminified (~104 kB gzip) loaded eagerly on landing page boot instead of dynamically imported per category/view.

---

## 10. Security Concerns

| Severity | Finding | Location | Remediation |
|---|---|---|---|
| **High** | **DOM XSS via Unescaped Property Controls & Live Component `innerHTML`** — User-entered text props inject raw HTML/attributes into `controls.js` and 8 live component renderers. | `src/playground/controls.js:77`, `src/registry/components.js` (8 lines) | Escape all interpolated prop strings via `escapeHtml()` or assign via `.textContent` / `.value`. |
| **High (Dev)** | **Known Upstream DevDependency Vulnerabilities** — Installed `tinypool@1.1.1` (Critical prototype pollution), `esbuild@0.21.5` (Moderate dev-server exposure), `@vitest/mocker@2.1.9` (Moderate path traversal). Confirmed via lockfile versions and prior `npm audit`. | `package.json` / `package-lock.json` (`vite@5.4.21`, `vitest@2.1.9`) | Upgrade `vite`, `vitest`, and `happy-dom` to patched releases and re-verify `npm audit` (requires network approval). |
| **Medium** | **Missing Content Security Policy (CSP)** — No CSP header or `<meta>` tag restricts script execution if XSS occurs. | `index.html` | Add a restrictive CSP meta tag (avoiding `'unsafe-inline'` scripts) and remove inline `style="..."` where feasible or restrict `script-src 'self'`. |
| **Low** | **Unused Production Dependency (`prismjs@1.30.0`)** — Unnecessary supply-chain surface in `dependencies`. | `package.json` | Remove `prismjs` (or actually replace custom regex highlighter with Prism). |
| **Low** | **Unsafe `localStorage` Deserialization & Uncaught `SecurityError`** — Non-array JSON in `dartnova_favorites` causes runtime TypeError; restricted storage environments crash boot. | `src/utils/favorites.js`, `src/utils/audio.js`, `src/main.js` | Validate `Array.isArray(...)` and wrap all `localStorage` calls in safe helper `try/catch`. |
| **Pass** | **Secrets & Outbound Links** — No hardcoded API keys, tokens, credentials, or `.env` files found; all external `target="_blank"` links include `rel="noopener noreferrer"`. | Repo-wide | Maintain via CI secret scanning. |

---

## 11. Recommended Improvements

1. **Fix Core Reactivity & Lifecycle Architecture First:** Fix `store.updateComponentProp()` to pass `prevState`, eliminate the `MutationObserver` subscriber leak by wiring `setupControls` cleanly with unsubscribe/in-place updates, and pause/destroy hidden view previews on route switches.
2. **Close All XSS & Security Gaps:** Replace `innerHTML` prop interpolation with `textContent`/`escapeHtml`, add safe `localStorage` wrappers, remove unused `prismjs`, add CSP, and upgrade vulnerable devDependencies.
3. **Repair Broken Dart Code Generation & Visualizers:**
   - Prefix/sanitize Dart identifiers starting with digits (`Nova3DFlipTile`, etc.).
   - Hoist all `import` directives to the top of `generateStandaloneFlutterApp()` output.
   - Align `controls` prop names with `flutterSnippet` parameters across all 26 live components.
   - Fix all 90 single-quoted `${accent}` template bugs across 15 visualizer files.
   - Define the 3 missing CSS `@keyframes` (`dnBorderPulse`, `dnMarqueeScroll`, `dnRippleWave`) and bind `--glow-size` / `--shimmer-speed`.
   - Wire `duration` into visualizers so the Duration slider actually changes animation timing.
4. **Clarify & Improve the 442 Roadmap Components' Flutter Parity:** Decide whether to (a) mark non-bespoke roadmap components transparently as *"Preview + Starter Template"* while upgrading priority components with bespoke Dart code, or (b) generate category-specific real Flutter animation templates (e.g., real `Transform` tilt, `CustomPainter` charts/waves, `SlideTransition` routes, `Dismissible` gestures) instead of one identical text-box stub.
5. **Fix Flutter Package (`examples/flutter/`):** Fix the `SwipeablePhysicsCard` listener leak, unify `withOpacity` vs `withValues` to match `pubspec.yaml` SDK constraints, wire `KineticMarquee.velocity`, clamp `SpringSpeedDialFAB` reverse scale, add `analysis_options.yaml`, and expand `dartnova_test.dart` to cover all 26 widgets.
6. **Optimize Performance & Clean Dead Code:** Lazy-mount Gallery cards via `IntersectionObserver` + pagination, debounce search, remove dead `resizer.js` (or restore `.playground-resizer` if desired) and dead CSS in `styles/landing.css`, and fix `mouse-glow.js` selectors.
7. **Establish Real Quality Gates & Documentation:** Add Vitest unit + integration + regression tests covering UI modules and Dart code validity, run `flutter analyze` & `flutter test`, add GitHub Actions CI, and synchronize `README.md`, `docs.js`, and `docs/*`.

---

## 12. Prioritized Implementation Roadmap

### Phase 2 — Architecture & Code Quality (`docs/ARCHITECTURE.md`)
- Fix `src/state.js` (`prevState` in `updateComponentProp`), eliminate `controls.js` subscriber/DOM leak, add safe storage helper, remove unused `prismjs` & dead CSS/JS (after confirming whether to keep or remove `resizer.js`), and document the architecture in `docs/ARCHITECTURE.md`.

### Phase 3 — Critical Bug Fixes, Security & Feature Validation
- **P0 Security:** Fix all 9 XSS sinks (`controls.js` + 8 `components.js` renderers) and add CSP to `index.html`.
- **P0 Dart Correctness:** Fix 15 invalid digit-prefixed Dart class names, hoist non-material imports in `generateStandaloneFlutterApp()`, fix `code-generator.js` control-to-snippet mapping & `$`-escaping, fix `highlighter.js` parsing order, and address roadmap Flutter template quality + `withValues`/`withOpacity` SDK alignment.
- **P0 Web UX & Visuals:** Fix sidebar search focus loss (`navigation.js`), fix all 90 single-quoted `${accent}` visualizer bugs, restore 3 missing CSS `@keyframes` + custom props, wire `duration` in visualizers, fix `#components` & `#categories-showcase` routing, fix `Space`/`/` accessibility shortcuts, fix Gallery card click / stale props / hash sync, fix Command Palette gallery exit, fix `<1250px` code action feedback, and fix `docs.js` / `README.md` counts.
- **P0 Flutter Package:** Fix `SwipeablePhysicsCard` listener leak, `KineticMarquee.velocity`, `SpringSpeedDialFAB` reverse scale, and `withValues` SDK consistency.

### Phase 4–6 — Unit, Integration & Regression Testing
- Expand Vitest suite from 37 tests to comprehensive unit + integration + regression tests covering `state.js`, `controls.js`, `navigation.js`, `preview.js`, `code-panel.js`, `command-palette.js`, `accessibility.js`, `code-generator.js` (across all 468 components), `highlighter.js`, `favorites.js`, and `router.js`.
- Expand `examples/flutter/test/dartnova_test.dart` to test all 26 widgets + run `flutter analyze` & `flutter test` (outside sandbox).
- Generate `docs/UNIT_TESTING_REPORT.md`, `docs/INTEGRATION_TESTING_REPORT.md`, and `docs/REGRESSION_TESTING_REPORT.md`.

### Phase 7–9 — Non-Functional, Performance, UI/UX & Security Validation
- Lazy-mount Gallery cards (`IntersectionObserver` / pagination), pause hidden view animations, optimize font loading, audit responsive viewports & WCAG accessibility, upgrade vulnerable devDependencies (`vite`/`vitest`), and produce `docs/NON_FUNCTIONAL_TESTING_REPORT.md`.

### Phase 10–13 — CI/CD, Final QA & Git Workflow
- Add GitHub Actions workflow (Vitest + Vite build + Flutter analyze/test), document in `docs/CI_CD.md`, run full Final QA verification, write `docs/BUG_REPORT.md`, `docs/CHANGELOG.md`, `docs/FINAL_QA_REPORT.md`, and commit only upon approval.
