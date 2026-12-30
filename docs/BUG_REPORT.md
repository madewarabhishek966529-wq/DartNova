# DartNova — Bug Report (`docs/BUG_REPORT.md`)

**Audit Date:** December 30, 2026  
**Baseline Commit:** `f20550a` (+ uncommitted Navigation & Menus fixes in working tree)

---

## Defect Summary

| Severity | Count | Status |
|---|:---:|---|
| **Critical** | 4 | Open |
| **High** | 7 | Open |
| **Medium** | 7 | Open |
| **Low** | 3 | Open |
| **Previously Fixed (Verified)** | 5 | Fixed in prior phases (`state.js` `prevState`, `controls.js` subscriber leak & XSS, `navigation.js` search focus loss, all 26 Navigation & Menus visualizers, `workspace-header` squish) |

---

## Critical Bugs

### BUG-C1: DOM XSS in 8 Live Component Previews
- **Severity:** Critical
- **Affected File:** `src/registry/components.js` (lines 33, 206, 1109, 1871, 2593, 3364, 3698, 3873)
- **Description:** Live previews for `pop-button`, `radial-glow-button`, `cursor-card`, `tooltip-avatars`, `animated-welcome-screen`, `swipeable-card`, `kinetic-marquee`, and `neon-gauge` interpolate editable prop values (`props.label`, `props.title`, `props.subtitle`, `props.username`, `props.role`, `props.message`, `props.percent`) directly into `.innerHTML`.
- **Root Cause:** Missing `escapeHtml()` sanitization (or `.textContent` assignment) before inserting prop text into HTML strings.
- **Recommended Solution:** Import `escapeHtml` from `../utils/security.js` and escape every interpolated prop value (or build text nodes via `textContent`).

### BUG-C2: Uncompilable Dart Output for 21 Components
- **Severity:** Critical
- **Affected Files:** `src/registry/visualizer.js:88`, `src/utils/code-generator.js:106–117`
- **Description:**
  1. 15 components whose display names start with digits (`3D Text Extrusion`, `3D Flip Tile`, `3D Cube Page Turn`, `8-Sector Pie Menu Wheel`, `35mm Film Strip Reel`, `6-Digit OTP Verification Box`, `5-Star Rating Burst`, etc.) generate illegal Dart identifiers like `class 3DFlipTile` and `class 3DFlipTilePreviewApp`.
  2. 6 live components (`typing-text`, `wave-animation`, `particle-motion`, `spring-fab`, `swipeable-card`, `neon-gauge`) produce mid-file `import 'dart:math';` / `import 'dart:async';` declarations below `void main()` in `generateStandaloneFlutterApp()`.
- **Root Cause:** Naive regex `name.replace(/[^a-zA-Z0-9]/g, '')` without leading-digit handling, and stripping only `package:flutter/material.dart` without hoisting other `import` lines.
- **Recommended Solution:** Create a shared `toValidDartIdentifier(name)` helper that prefixes leading-digit identifiers (e.g. `Nova3DFlipTile`), and extract/deduplicate all `import '...';` directives to the top of generated standalone files.

### BUG-C3: 442 Roadmap Components Generate Identical Placeholder Flutter Code
- **Severity:** Critical
- **Affected File:** `src/registry/visualizer.js:117–214`
- **Description:** 94.4% of the catalog (442 / 468 components) outputs the exact same 75-line `GestureDetector -> AnimatedBuilder -> Container(child: Text('${name}'))` widget while displaying `status: 'complete'` and `Live Demo`.
- **Root Cause:** Single hardcoded Dart string inside `createRoadmapComponent()`.
- **Recommended Solution:** Replace the single generic string with 18 category-specific genuine Flutter animation templates (real `Transform`, `CustomPainter`, `AnimatedPositioned`, `SlideTransition`, `Dismissible`, `ShaderMask`, etc.) and clearly badge `Bespoke` vs. `Template`.

### BUG-C4: 178 Static-Only Visualizer Stubs + 88 Single-Quoted `${accent}` Bugs Across 17 Categories
- **Severity:** Critical
- **Affected Files:** 17 files in `src/registry/visualizers/*.js` (all except `navigation.js`)
- **Description:**
  - **88 `style.cssText` declarations** use single quotes `'...${accent}...'` instead of backticks, causing browsers to discard borders, colors, and shadows across 14 files (`ai-interactions.js` [15], `three-d.js` [11], `media.js` [10], `experiments.js` [9], `forms.js` [8], `charts.js` [6], `lists.js` [6], `micro-interactions.js` [6], `overlays.js` [5], `gestures.js` [4], `backgrounds.js` [3], `shaders.js` [2], `transitions.js` [2], `text.js` [1]).
  - **178 component branches** render static labeled boxes with zero click/hover handlers and zero animations (`shaders.js` 24/26, `backgrounds.js` 21/26, `ai-interactions.js` 19/26, `charts.js` 19/26, `experiments.js` 17/26, `lists.js` 16/26, `media.js` 12/26, `three-d.js` 11/26, `text.js` 11/28, etc.).
  - **17 / 18 visualizer modules** completely ignore the `duration` parameter.
- **Root Cause:** Template quoting typos and incomplete placeholder visualizer implementations.
- **Recommended Solution:** Convert all 88 single-quoted strings to template literals, wire `duration` across all 18 visualizers, and upgrade static stubs to real interactive/animated previews (following the `navigation.js` pattern).

---

## High Bugs

### BUG-H1: 3 Missing CSS `@keyframes` & 2 Unbound CSS Custom Properties
- **Severity:** High
- **Affected Files:** `styles/components.css`, `styles/motion-catalog.css`, `src/registry/components.js` (`glow-pulse-card`, `kinetic-marquee`, `radial-glow-button`, `shimmer-effect`), `src/registry/visualizers/buttons.js` (`ripple-pulse-button`)
- **Description:** `dnBorderPulse`, `dnMarqueeScroll`, and `dnRippleWave` are referenced in inline `animation:` rules but never defined in any stylesheet, leaving those previews completely static. `--glow-size` and `--shimmer-speed` are set via JS `setProperty()` but hardcoded in `styles/components.css`.
- **Root Cause:** Missing `@keyframes` definitions and hardcoded CSS pixel/duration values.
- **Recommended Solution:** Define all 3 `@keyframes` and use `var(--glow-size, 140px)`, `var(--glow-color, ...)`, and `var(--shimmer-speed, 2.2s)` in CSS.

### BUG-H2: Flutter `SwipeablePhysicsCard` Unbounded Listener Leak
- **Severity:** High
- **Affected Files:** `examples/flutter/lib/cards/swipeable_card.dart:56–61`, `src/registry/components.js` (`swipeable-card`)
- **Description:** Every drag release calls `_springController.addListener(...)` without removing previous listeners, multiplying `setState()` calls per frame on repeated swipes.
- **Root Cause:** Listener attached in `_onPanEnd` instead of `initState`.
- **Recommended Solution:** Attach one `_onSpringTick` listener in `initState()` (and remove/dispose cleanly) in both the Dart package and embedded `components.js` source.

### BUG-H3: Flutter SDK API Conflict (`.withValues` vs `flutter: ">=3.0.0"`)
- **Severity:** High
- **Affected Files:** `examples/flutter/pubspec.yaml`, `spring_fab.dart`, `glow_pulse_card.dart`, `swipeable_card.dart`, `src/registry/visualizer.js`
- **Description:** 3 Flutter package widgets and 442 web templates use `Color.withValues(alpha: ...)` (Flutter 3.27+ only), while `pubspec.yaml` declares `flutter: ">=3.0.0"` and 7 other widgets use `.withOpacity(...)`.
- **Root Cause:** Mixed Flutter SDK conventions during incremental additions.
- **Recommended Solution:** Standardize on one target SDK version across `pubspec.yaml`, all 26 Flutter widgets, and generated snippets.

### BUG-H4: Keyboard Shortcuts Break Button Activation & Hidden Search Focus
- **Severity:** High
- **Affected File:** `src/utils/accessibility.js:30,55–59`
- **Description:** Pressing `Space` in Playground prevents default even when focused on `<button>` or `<a>` (breaking WCAG keyboard activation) and toggles unused `state.isPlaying`. Pressing `/` on `#landing` or `#docs` swallows the key while trying to focus hidden `#component-search`.
- **Root Cause:** Active-element guard omits `BUTTON`/`A`/`[role="button"]`, `isPlaying` has no consumers, and `/` ignores `currentView`.
- **Recommended Solution:** Skip `Space` interception when interactive elements have focus, wire `isPlaying` to pause/resume animations (or remove the dead shortcut), and route `/` to open Command Palette when `#component-search` is not visible.

### BUG-H5: 27 Control-to-Snippet Sync Mismatches & Multi-Text Regex Overwrite
- **Severity:** High
- **Affected Files:** `src/utils/code-generator.js:35–85`, `src/registry/components.js`
- **Description:** 27 controls across 22 of 26 live components fail to update `flutterSnippet` when modified (e.g., `glowSize` vs `glowRadius`, `percent` vs `value`, `speed` vs `velocity`, missing params). Text replacement regex `(${propName}|text|label|title)` overwrites sibling text fields and corrupts `$&`/`$$` sequences.
- **Root Cause:** Naming drift between JS `controls` and Dart `flutterSnippet`, plus overly broad regex and unescaped `$` replacement strings.
- **Recommended Solution:** Match exact prop names (or optional `dartProp` mapping), use function replacers `(_, p1, p2) => ...`, and align live snippets with their controls.

### BUG-H6: Visual Gallery Missing Empty State & Unpaginated 468-Card DOM
- **Severity:** High
- **Affected File:** `src/playground/preview.js:116–180`
- **Description:** Switching to Visual Gallery when 0 items match (e.g. `#favorites` with no saved favorites) shows an empty black grid with no explanation or reset button. When unfiltered, all 468 card shells (~4,700 DOM elements) are injected synchronously.
- **Root Cause:** Missing `filtered.length === 0` branch and missing pagination slice.
- **Recommended Solution:** Add a helpful empty state with a "Reset Filters / Explore All" button, and paginate Gallery cards (24–36 per page with "Load More").

### BUG-H7: Vulnerable `devDependencies` (`tinypool`, `esbuild`, `@vitest/mocker`)
- **Severity:** High (Dev Tooling)
- **Affected File:** `package.json` / `package-lock.json`
- **Description:** Installed `tinypool@1.1.1`, `esbuild@0.21.5`, and `@vitest/mocker@2.1.9` carry 6 known advisories (including critical prototype pollution in `tinypool`).
- **Root Cause:** Outdated `vite@5.4.21` and `vitest@2.1.9`.
- **Recommended Solution:** Upgrade `vite` and `vitest` to patched releases and verify `npm audit`.

---

## Medium Bugs

| ID | Affected File | Description | Root Cause | Recommended Solution |
|---|---|---|---|---|
| **BUG-M1** | `src/utils/highlighter.js:23–68` | URLs inside strings (`'https://...'`) are truncated as comments; `'''` multiline strings mis-parse; `$` tokens corrupt restored placeholders | Comment regex runs before strings; single-quote regex runs before triple-quote; string `.replace()` parses `$` patterns | Tokenize comments & strings in a single ordered pass and restore placeholders via `() => tokenHtml` |
| **BUG-M2** | `src/playground/preview.js:420` | Toggling Favorite in Inspector wipes & rebuilds the entire workspace, restarting active animations | `state.favorites !== prev?.favorites` triggers full `render()` in Inspector mode | Update `#workspace-fav-btn` class & label in-place in Inspector mode |
| **BUG-M3** | `src/views/landing.js:350` & `src/utils/command-palette.js` | Hero search has 0ms debounce (destroys & remounts 6 live visualizers per keystroke); `sanitizeSearchQuery()` is unused | Direct `input` -> `renderFeaturedCards()` without debounce or sanitization | Debounce search inputs (~250–300ms) and route queries through `sanitizeSearchQuery()` |
| **BUG-M4** | `src/playground/code-panel.js:258,274` | DartPad & Download feedback messages do not display below `1250px` viewport width | `querySelector('span')` updates only `.btn-label-long` which is hidden `<1250px` | Update all label spans (`.btn-label-long` & `.btn-label-short`) |
| **BUG-M5** | `src/utils/code-generator.js:155–163` | `openInDartPad()` always reports success even if clipboard write fails or browser blocks popup | Ignores boolean return of `copyToClipboard()` and `window.open()` return value | Return `{ copied, opened }` and show accurate user feedback |
| **BUG-M6** | `examples/flutter/lib/text/kinetic_marquee.dart` & `buttons/spring_fab.dart` | `KineticMarquee` never uses `widget.velocity`; `SpringSpeedDialFAB` applies negative scale during close (`Curves.easeInBack`) | Hardcoded `Duration(seconds: 10)` and unclamped `_expandAnimation.value` in `Transform.scale` | Compute duration from `widget.velocity` and clamp scale `>= 0.0` |
| **BUG-M7** | `src/registry/components.js:1738,1866` | `avatar-group` & `tooltip-avatars` depend on external Unsplash URLs that fail offline or under strict `img-src 'self'` CSP | Hardcoded `https://images.unsplash.com/...` CSS backgrounds | Replace with inline SVG / CSS gradient initials avatars |

---

## Low Bugs & Code Hygiene

| ID | Affected File | Description | Root Cause | Recommended Solution |
|---|---|---|---|---|
| **BUG-L1** | `package.json`, `src/playground/resizer.js` | Unused production dependency `prismjs@1.30.0` and dead `resizer.js` disconnected from `index.html` | Replaced by custom highlighter & vertical scrolling layout without cleanup | Remove `prismjs` and dead `resizer.js` (with user confirmation) |
| **BUG-L2** | `README.md`, `examples/flutter/README.md` | Stale catalog counts (`160 components across 16 categories`, 4 test files, 6 missing Flutter widgets) | Docs not updated after expanding to 468 components / 18 categories / 26 Flutter widgets | Sync both READMEs with current repository state |
| **BUG-L3** | Repo root / `.github/` / `examples/flutter/` | No CI/CD pipeline, ESLint/Prettier config, or Dart `analysis_options.yaml` | Tooling not initialized | Add GitHub Actions workflow + `analysis_options.yaml` |
