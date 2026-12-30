# DartNova — System Architecture (`docs/ARCHITECTURE.md`)

**Last Updated:** December 30, 2026  
**Scope:** Web Showcase & Interactive Playground (root) + Flutter Reference Package (`examples/flutter/`)

---

## 1. Application Architecture Overview

**DartNova** (*"Motion for Flutter"*) is organized as a dual-target static repository with zero server-side runtime:

1. **Web Showcase & Interactive Playground (Vanilla ES Modules + Vite 5.4):**
   - A client-side Single-Page Application (SPA) rooted at [index.html](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/index.html) and bootstrapped by [src/main.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/main.js).
   - Renders three top-level views (`#view-landing`, `#view-playground`, `#view-docs`) driven by hash routing (`#landing`, `#playground[/:id]`, `#favorites`, `#docs`) for full static-hosting compatibility (GitHub Pages, Netlify, Vercel).
   - Pairs interactive HTML/CSS/Canvas/SVG browser previews with Flutter/Dart snippet generation, standalone app generation, `.dart` file downloads, and DartPad export.
2. **Flutter Reference Library ([examples/flutter/](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/examples/flutter/pubspec.yaml)):**
   - Pure Dart/Flutter widget library (`package:dartnova`, zero external runtime pub dependencies) exporting 26 standalone animated widgets via [lib/dartnova.dart](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/examples/flutter/lib/dartnova.dart).

```mermaid
flowchart TD
    HTML["index.html (SPA Shell)"] --> MAIN["src/main.js (Bootstrap & Layout)"]
    MAIN --> STORE["src/state.js (Reactive Store)"]
    MAIN --> ROUTER["src/router.js (Hash Router)"]
    MAIN --> LANDING["src/views/landing.js"]
    MAIN --> DOCS["src/views/docs.js"]
    MAIN --> NAV["src/playground/navigation.js"]
    MAIN --> PREVIEW["src/playground/preview.js"]
    MAIN --> CODE["src/playground/code-panel.js"]
    MAIN --> UTILS["src/utils/* (Command Palette, A11y, Audio, Glow)"]

    PREVIEW --> CONTROLS["src/playground/controls.js"]
    PREVIEW --> REGISTRY["src/registry/components.js (468 Components)"]
    NAV --> REGISTRY
    LANDING --> REGISTRY
    CODE --> REGISTRY
    CODE --> CODEGEN["src/utils/code-generator.js"]
    CODE --> HIGHLIGHT["src/utils/highlighter.js"]

    REGISTRY --> LIVE["26 Bespoke Live Components"]
    REGISTRY --> ROADMAP["src/registry/roadmap-components.js (442 Roadmap Specs)"]
    ROADMAP --> VIS["src/registry/visualizer.js -> visualizers/*.js (18 Categories)"]

    STORE <--> FAV["src/utils/favorites.js <-> localStorage"]
```

---

## 2. Main Modules & Responsibilities

| Module | File(s) | Responsibility |
|---|---|---|
| **Application Bootstrap** | [src/main.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/main.js) | Initializes views, playground regions, accent theme switcher, audio toggle, mobile drawer, mobile tab layout, keyboard accessibility, and router. |
| **State Store** | [src/state.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/state.js) | Centralized pub/sub `Store` holding view state, active component, filters, playground layout flags, and `componentProps`. Syncs with `favorites.js`. |
| **Client Router** | [src/router.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/router.js) | Parses `window.location.hash`, updates store state on `hashchange`, handles smooth in-page anchor scrolling (`#featured-animations`, `#categories-showcase`), and returns `{ navigate, destroy }`. |
| **Landing View** | [src/views/landing.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/views/landing.js) | Renders hero, quick search, 6 curated live featured preview cards, 18-category grid, workflow, and footer. Pauses/destroys featured previews whenever `currentView !== 'landing'`. |
| **Docs View** | [src/views/docs.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/views/docs.js) | Renders developer documentation, 18-category index, Flutter animation architecture guide, and highlighted code examples. |
| **Playground Sidebar** | [src/playground/navigation.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/playground/navigation.js) | Search, category filter, sort selector (`featured`, `alphabetical`, `difficulty`, `favorites`), favorites scope toggle, and 468-component navigation list. |
| **Preview Workspace** | [src/playground/preview.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/playground/preview.js) | Manages Inspector mode and Visual Gallery mode, viewport frames (`desktop`/`tablet`/`mobile`), canvas surfaces (`default`/`light`/`black`/`grid`), component mount/destroy error boundaries, and owns `setupControls()` lifecycle cleanup. Pauses active animations when `currentView !== 'playground'`. |
| **Controls Dock** | [src/playground/controls.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/playground/controls.js) | Renders component-specific property inputs (`slider`, `text`, `color`, `toggle`). Updates DOM values in-place on `componentProps` changes to preserve drag/focus stability and returns an `unsubscribe()` function. |
| **IDE Code Panel** | [src/playground/code-panel.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/playground/code-panel.js) | Renders `Widget Usage`, `Complete Implementation`, and `Parameters & API` views with line numbers, syntax highlighting, Copy, Download `.dart`, and Run in DartPad actions. |
| **Split Resizer (Inactive)** | [src/playground/resizer.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/playground/resizer.js) | Legacy vertical split resizer; currently inactive because `.playground-resizer` is omitted from `index.html` and hidden via CSS in favor of natural vertical scrolling. |
| **Component Registry** | [src/registry/components.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/registry/components.js), [categories.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/registry/categories.js), [roadmap-components.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/registry/roadmap-components.js), [visualizer.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/registry/visualizer.js) | Defines 19 category records (`all` + 18 formal categories) and 468 components (26 bespoke `LIVE_COMPONENTS` + 442 factory-built `ROADMAP_COMPONENTS` backed by 18 visualizer modules in `src/registry/visualizers/*.js`). |
| **Utilities** | `src/utils/*.js` | `code-generator.js` (dynamic snippet + standalone app + DartPad/download), `highlighter.js` (Dart syntax tokenizer), `favorites.js` (`localStorage` favorites), `clipboard.js`, `command-palette.js` (`⌘K` modal), `accessibility.js` (reduced motion & shortcuts), `audio.js` (Web Audio clicks), `mouse-glow.js` (rAF pointer spotlight), `security.js` (`escapeHtml`, `sanitizeSearchQuery`). |
| **Flutter Package** | [examples/flutter/lib/](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/examples/flutter/lib/dartnova.dart) | 26 standalone Flutter widgets (`avatars/`, `buttons/`, `cards/`, `effects/`, `text/`) plus widget tests in [test/dartnova_test.dart](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/examples/flutter/test/dartnova_test.dart). |

---

## 3. Data Flow

DartNova uses a **unidirectional data flow** centered on `store` (`src/state.js`):

```mermaid
sequenceDiagram
    participant User
    participant Controls as controls.js
    participant Store as state.js (Store)
    participant Preview as preview.js
    participant CodePanel as code-panel.js

    User->>Controls: Adjust slider / edit text / pick color
    Controls->>Store: updateComponentProp(propName, value)
    Store->>Store: Snapshot prevState (incl. prev componentProps) & merge next state
    Store-->>Preview: notify(state, prevState)
    Preview->>Preview: Detect componentProps-only diff -> remount canvas safely (preserve Controls DOM)
    Store-->>Controls: notify(state, prevState)
    Controls->>Controls: syncValues() in-place without destroying focused input
    Store-->>CodePanel: notify(state, prevState)
    CodePanel->>CodePanel: Regenerate dynamic Dart snippet & re-highlight
```

### Lifecycle & Cleanup Flow
- **View Switching (`#landing` ↔ `#playground` ↔ `#docs`):**
  - `router.js` dispatches `currentView` updates into `store`.
  - `main.js` toggles `.view-hidden` on `#view-landing`, `#view-playground`, and `#view-docs`, and toggles `.landing-mode` on `.site-header`.
  - `landing.js` destroys the 6 featured live preview instances when leaving `'landing'` and re-mounts them when returning.
  - `preview.js` destroys the active inspector component, any gallery instances, and unsubscribes `controls.js` whenever leaving `'playground'`, preventing background `requestAnimationFrame` loops, timers, and detached listeners.
- **Component Switching inside Playground:**
  - Selecting a component updates `selectedComponentId` and resets `componentProps` to `{ ...comp.defaultProps }`.
  - `preview.js` unsubscribes the previous `controls.js` listener (`cleanupControls()`), destroys the previous component instance (`cleanupActiveComponent()`), renders the new workspace, mounts the new component, and mounts a fresh `setupControls()` instance.

---

## 4. State Management (`src/state.js`)

The singleton `store` exposes four methods:
- `getState()` — returns the current immutable-by-convention state snapshot.
- `setState(partialState)` — snapshots `prevState` (including a shallow clone of `componentProps`), merges `partialState`, and calls `notify(prevState)`.
- `updateComponentProp(propName, value)` — snapshots `prevState` (including a shallow clone of `componentProps`), merges `{ [propName]: value }` into `componentProps`, and calls `notify(prevState)`.
- `subscribe(listener)` — registers `(state, prevState) => void` and returns an `unsubscribe` callback.

### State Schema

| Key | Type | Default | Description |
|---|---|---|---|
| `currentView` | `'landing' \| 'playground' \| 'docs'` | `'landing'` | Active SPA view |
| `selectedComponentId` | `string` | `'pop-button'` | Active component ID in Inspector |
| `searchQuery` | `string` | `''` | Current sidebar/gallery search filter |
| `selectedCategory` | `string` | `'all'` | Category ID filter |
| `filterStatus` | `'all' \| 'complete' \| 'planned'` | `'all'` | Component status filter |
| `sortBy` | `'featured' \| 'alphabetical' \| 'difficulty' \| 'favorites'` | `'featured'` | Sidebar list sort mode |
| `favoritesOnly` | `boolean` | `false` | Restrict playground to favorited IDs |
| `favorites` | `string[]` | `getFavorites()` | Reactive mirror of `localStorage` favorites |
| `codeTab` | `'usage' \| 'full' \| 'params'` | `'usage'` | Active IDE code tab |
| `codeViewerOpen` | `boolean` | `false` | Code panel visibility/mobile focus flag |
| `codeViewerLayout` | `'split' \| 'full'` | `'split'` | Legacy layout mode class toggle |
| `previewMode` | `'desktop' \| 'tablet' \| 'mobile'` | `'desktop'` | Viewport frame width mode |
| `canvasBg` | `'default' \| 'light' \| 'black' \| 'grid'` | `'default'` | Preview canvas background surface |
| `playgroundMode` | `'inspector' \| 'gallery'` | `'inspector'` | Single inspector vs. bento grid gallery |
| `isPlaying` | `boolean` | `true` | Playback toggle state (not yet wired to visualizers) |
| `animationSpeed` | `number` | `1` | Reserved speed multiplier |
| `sidebarOpen` | `boolean` | `false` | Mobile sidebar flag |
| `mobileTab` | `'preview' \| 'components' \| 'code'` | `'preview'` | Active mobile tab in playground |
| `componentProps` | `Record<string, any>` | `{}` | Active component's customized property overrides |

---

## 5. API, Persistence & External Interactions

**Backend & Database:** None. DartNova executes 100% client-side with no REST/GraphQL backend or database schema.

### Browser Persistence (`localStorage`)
| Key | Owner Module | Stored Format | Purpose |
|---|---|---|---|
| `dartnova_favorites` | [src/utils/favorites.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/utils/favorites.js) | JSON `string[]` | User-bookmarked component IDs |
| `dartnova_theme` | [src/main.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/main.js) | `'lime' \| 'cyan' \| 'purple' \| 'amber'` | Selected accent color theme |
| `dartnova_sound_enabled` | [src/utils/audio.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/utils/audio.js) | `'true' \| 'false'` | Web Audio click synthesizer preference (muted by default) |
| `dartnova_split_ratio` | [src/playground/resizer.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/playground/resizer.js) | Numeric string (`20`–`80`) | Legacy split ratio preference |

### External Browser Integrations
- **DartPad Export ([code-generator.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/utils/code-generator.js)):** Copies generated standalone Dart code to the clipboard and opens `https://dartpad.dev/?null_safety=true` with `noopener,noreferrer`.
- **File Download ([code-generator.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/src/utils/code-generator.js)):** Creates an ephemeral `Blob` URL for `<id>.dart`, triggers a client download, and immediately revokes the object URL.
- **Google Fonts ([styles/base.css](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/styles/base.css)):** Loads `Inter`, `JetBrains Mono`, and `Outfit` via CSS `@import` with system font fallbacks.
- **Outbound Links:** GitHub repository, `flutter.dev`, and `dart.dev` links all enforce `target="_blank" rel="noopener noreferrer"`.

---

## 6. Dependency Relationships

### Build & Chunk Architecture ([vite.config.js](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/vite.config.js))
- Vite compiles ES modules and stylesheets into `dist/` with `base: './'` for relative-path static deployment.
- Rollup `manualChunks` splits all `src/registry/*` modules into a dedicated `catalog-registry-[hash].js` chunk separate from the core app runtime (`index-[hash].js`).

### Package Dependencies
- **Web Production (`package.json` `dependencies`):**
  - `prismjs@^1.29.0` — **currently unused** (custom highlighter in `src/utils/highlighter.js` is used instead; candidate for removal or adoption).
- **Web Dev/Test (`package.json` `devDependencies`):**
  - `vite@^5.4.2`, `vitest@^2.0.5`, `happy-dom@^21.0.1` (note: upstream dev advisories tracked in [PROJECT_AUDIT.md](file:///c:/Users/madew/Desktop/Production%20Project/DartNova/docs/PROJECT_AUDIT.md)).
- **Flutter Package (`examples/flutter/pubspec.yaml`):**
  - Runtime: `flutter` SDK only (**0 third-party pub dependencies**).
  - Dev: `flutter_test`, `flutter_lints@^3.0.0`.

---

## 7. Error Handling Strategy

1. **Subscriber Isolation (`src/state.js`, `src/utils/favorites.js`):** Each subscriber invocation is wrapped in `try/catch` so an error in one UI subscriber logs to `console.error` without blocking downstream subscribers.
2. **Preview Component Error Boundary (`src/playground/preview.js`):** `mountComponentSafely()` wraps `comp.render()`, `restart()`, and `destroy()` in `try/catch`. A failing component renders an accessible `role="alert"` fallback inside `#preview-canvas-container` rather than crashing the playground workspace.
3. **Storage Resilience (`favorites.js`, `audio.js`, `main.js`, `resizer.js`):**
   - All `localStorage` reads/writes are wrapped in `try/catch` so strict browser privacy modes or sandboxed iframes degrade gracefully to defaults instead of throwing `SecurityError` during app boot.
   - `getFavorites()` validates `Array.isArray(parsed)` and filters to strings so corrupted storage payloads recover cleanly to `[]`.
4. **Routing Fallbacks (`src/router.js`, `src/registry/components.js`):**
   - Unknown routes fall back to `'landing'`.
   - Unknown component IDs passed to `getComponentById(id)` fall back to `COMPONENTS[0]` (`pop-button`).
5. **Clipboard Fallback (`src/utils/clipboard.js`):** Attempts `navigator.clipboard.writeText()` under secure contexts, falling back to a hidden readonly `<textarea>` + `document.execCommand('copy')`, returning a boolean status.
6. **Input Escaping (`src/utils/security.js`, `src/playground/controls.js`):** User-controlled strings interpolated into HTML are escaped via `escapeHtml()` to prevent DOM XSS. (Remaining raw `innerHTML` interpolations inside `src/registry/components.js` live renderers are scheduled for remediation in Phase 3.)
