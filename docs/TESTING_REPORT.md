# DartNova — Testing & QA Coverage Report (`docs/TESTING_REPORT.md`)

**Audit Date:** December 30, 2026  
**Test Frameworks:**
- **Web:** Vitest `2.1.9` + `happy-dom@21.0.1` (`npm test`)
- **Flutter:** `flutter_test` (`examples/flutter/test/dartnova_test.dart`)

---

## 1. Executed Test Baseline

### Web Automated Suite (`npm test`) — Executed December 30, 2026
- **Result:** **PASS — 10 test files, 48 / 48 tests passed** (`6.20s` total)

| Test File | Tests | Status | Scope Covered |
|---|:---:|:---:|---|
| `tests/code-generator.test.js` | 3 | PASS | Mock color format, mock snippet update, mock standalone app |
| `tests/controls-lifecycle.test.js` | 6 | PASS | Listener leak guard, live input DOM identity, controls XSS escape, Reset sync, removed UI badges/modes, sidebar search focus |
| `tests/favorites.test.js` | 4 | PASS | Empty init, toggle/persist, subscriber notify/unsubscribe, corrupt `localStorage` recovery |
| `tests/highlighter.test.js` | 5 | PASS | Empty/null input, HTML escape, keywords, Flutter types, strings/numbers |
| `tests/navigation-visualizers.test.js` | 4 | PASS | All 26 Navigation & Menus components: DOM render, zero `${accent}`, custom `duration`/`accentColor`, interactive tab/click state changes |
| `tests/registry.test.js` | 8 | PASS | 468 component count, 18 categories x 26 items, schema fields, `getComponentById`, `getComponentsByCategory`, lifecycle smoke test on all 468 |
| `tests/resizer.test.js` | 4 | PASS | Legacy dead `resizer.js` (default ratio, restore, dblclick reset, keyboard arrows) |
| `tests/router.test.js` | 6 | PASS | `#playground`, `#playground/:id`, `#favorites`, `#favorites -> #playground` reset, `#docs`, invalid fallback + `destroy()` |
| `tests/security.test.js` | 5 | PASS | `escapeHtml` XSS payloads, null/number inputs, Dart generics, `sanitizeSearchQuery` length cap, `highlightDart` `<script>` escape |
| `tests/state.test.js` | 3 | PASS | Initial state, `setState` subscribe, `updateComponentProp` `prevState` snapshot |

### Flutter Automated Suite (`examples/flutter/test/dartnova_test.dart`)
- **Result:** **NOT EXECUTED (Blocked in Sandbox)**
- **Reason:** `C:\flutter\bin\flutter.bat` requires write access to `C:\flutter\bin\cache\lockfile` outside the sandbox. Must be run outside the sandbox once approved.
- **Static Inspection:** Contains **8 `testWidgets` cases** covering 8 of 26 Flutter widgets (`NovaPopButton`, `TypingText`, `CornerButton`, `SpringSpeedDialFAB`, `FluidTabBar`, `GlowPulseCard`, `KineticMarquee`, `ProceduralNeonGauge`).

---

## 2. Critical Test Coverage Gaps

| Area / Module | Severity | Gap Description | Recommended Automated Tests |
|---|:---:|---|---|
| **Live Component XSS (`components.js`)** | **Critical** | 0 tests pass XSS payloads into `comp.render()` for the 8 text-interpolating live components | Add XSS render test across all 26 live components asserting 0 injected `<img`/`<script`/`onerror` nodes |
| **Real Dart Code Generation (`code-generator.js`)** | **Critical** | `tests/code-generator.test.js` only uses 2 hand-crafted mocks — never tests the real 468 components (missed 15 digit-start classes, 6 mid-file imports, 27 control sync mismatches) | Loop all 468 real components asserting valid Dart class identifiers, top-only `import` directives, and dynamic control-to-snippet sync |
| **Other 17 Visualizer Categories (`src/registry/visualizers/*.js`)** | **Critical** | `registry.test.js` only asserts `children.length > 0` and no thrown error — missed **88 broken `${accent}` CSS strings** and **178 static-only stubs** | Extend visualizer contract tests across all 18 categories checking zero literal `${accent}`, valid CSS keyframes, `duration` binding, and interactivity |
| **Flutter Reference Widgets (`examples/flutter/`)** | **High** | **18 / 26 widgets have 0 tests** (including `SwipeablePhysicsCard`, which has a listener leak on repeated drags); `flutter analyze` not yet run | Expand `dartnova_test.dart` to cover all 26 widgets + multi-drag leak test + run `flutter analyze` & `flutter test` |
| **Untested Core Web Utilities (6 modules)** | **High** | Zero automated tests for `accessibility.js`, `audio.js`, `clipboard.js`, `command-palette.js`, `mouse-glow.js`, and `code-panel.js` | Add unit & integration tests covering shortcuts (`Space` on buttons, `/`, `R`, `Esc`), Command Palette search/selection/cap, clipboard fallback, `code-panel.js` tabs/copy/download/DartPad |
| **Highlighter Edge Cases (`highlighter.js`)** | **Medium** | Never tests URLs in strings (`'https://...'`), triple-quoted strings, or `$` interpolation tokens (`'$&'`, `'$value'`) | Add negative/edge-case tests in `tests/highlighter.test.js` |
| **Visual Gallery & Pagination (`preview.js`)** | **Medium** | No tests for Gallery mode empty state, pagination, card click -> inspector prop reset, or Favorite toggle stability | Add integration tests in `tests/controls-lifecycle.test.js` (or `tests/playground-integration.test.js`) |
| **Responsive Viewport Verification (360–1440px)** | **Medium** | Live rendered browser check blocked in sandbox (Chrome CDP unavailable in AppContainer) | Run live headless Chrome / Playwright check across `360px`, `390px`, `768px`, `1024px`, `1440px` outside sandbox in Final Validation |
| **Code Coverage Metrics** | **Low** | `@vitest/coverage-v8` not installed; statement/branch coverage % cannot currently be measured | Add coverage reporting in CI once devDependencies are upgraded |
