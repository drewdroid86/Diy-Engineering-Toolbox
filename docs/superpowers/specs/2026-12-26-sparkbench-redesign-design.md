# SparkBench Redesign — Design Specification

**Date:** 2026-12-26
**Status:** Approved (Phase 1 executing now)
**Repository:** `drewdroid86/Diy-Engineering-Toolbox`

---

## 1. Intent & Why

Transform **DIY Engineering Toolbox** from a dark, disconnected grid of 55 static calculators into **SparkBench** (*"Build Physical. Wire Smart."*): an inviting, offline-first **Full-Stack Maker Workbench** built for DIYers, electronics hobbyists, and robotics makers — readable both in sunny garages (**Daylight Shop**) and at late-night soldering benches (**Bench Dark**).

Before adding Phase 2 flagship modules (Robotics Builder + Part Sourcing, interactive Arduino/ESP32/Pico pinouts), **Phase 1** fixes every verified failure in the existing app, cleans dependencies and architecture, locks in the SparkBench brand system, and upgrades the core calculators with accurate math, shared preferences, Job Pad persistence, and 60fps animated interactive SVG visuals.

---

## 2. Verified Audit of Existing App Failures (Fixed in Phase 1)

| Area | Failure Found | Fix in Phase 1 |
| :--- | :--- | :--- |
| Navigation (`BottomNav.tsx` + `App.tsx`) | 4 of 6 bottom tabs (`Tools`, `Pinned`, `History`, `Search`) are unwired and always show `Home`. | Real 4-tab navigation (`Workbench`, `Tools`, `Job Pad`, `Settings`) + responsive `lg:` desktop sidebar rail. |
| Header Actions (`ToolDetail.tsx`) | `Share2` and `MoreVertical` buttons have no click handlers. | Working **Pin/Unpin**, **Share / Copy** (Web Share API + clipboard fallback), and **Ask Shop AI** contextual drawer. |
| Settings (`Settings.tsx`) | `pref_unit_system` and `pref_precision` are never read by calculators; Light mode is disabled (`Coming soon`); `Clear Pins`/`Clear History` call `window.confirm()` + `window.location.reload()`; no Gemini API key input. | Reactive `AppContext` wired to upgraded tools; live **Daylight Shop / Bench Dark** switch; **Pause/Play Motion**; **Dev & AI Lab** toggle; inline two-step confirmations; **Gemini**, **OpenRouter**, and **ExchangeRate** key inputs. |
| Discovery & Pinning (`ToolCard.tsx`, `Home.tsx`) | Pinning is hidden behind right-click (`onContextMenu`); `recent_tools` never shows in Grid mode; raw emojis and no descriptions on cards. | Crisp Lucide icons, 1-line descriptions, always-accessible 1-tap Pin button, keyword search (`"bookshelf"`, `"2x4"`, `"post hole"`), and Pinned + Recent sections on Workbench. |
| Performance & Resilience (`ToolDetail.tsx`) | Eagerly imports and bundles all 55 tools upfront; zero `ErrorBoundary`. | `React.lazy()` tool registry (`src/lib/toolRegistry.ts`) wrapped in `<ToolErrorBoundary>` + `<Suspense>`. |
| Gemini Assistant (`src/lib/gemini.ts`) | Only reads env vars at build time; caches singleton `GoogleGenAI` client so runtime key changes fail. | Dynamic key lookup (`localStorage` `api_key_gemini` → `VITE_GEMINI_API_KEY` → `process.env.GEMINI_API_KEY`) with no stale singleton. |
| Engineering Formulas | `OhmsLawTool` leaves power `P` stale/null when editing `R` and divides by zero; `UnitConverterTool` breaks `F↔K` conversion; `SlopeGradeTool` SVG clips when `rise > run`; `ResistorCodeTool` defaults to `0Ω`; `FlashlightTool` only toggles body bg with a `RefreshCcw` icon; civil/mech tools risk `NaN`/`Infinity`. | Pure, unit-tested `src/lib/formulas.ts` engine covering every calculator and edge case. |
| Live-data & Invoicing tools | `CurrencyReferenceTool` and `PromptCostTool` use `any` and don't verify `response.ok`; `InvoiceEstimatorTool` uses `window.alert`/`window.confirm`; `HashGeneratorTool` lacks `crypto.subtle` availability guard. | Strict TypeScript interfaces, `response.ok` checks, inline status banners/confirmations, and graceful `crypto.subtle` handling. |
| Hygiene (`package.json`, `index.html`, `capacitor.config.ts`) | Duplicate/stale `vite` & `@vitejs/plugin-react` in `dependencies`; unused `motion`, `express`, `dotenv`, `postcss`, `autoprefixer`; `index.html` titled `"My Google AI Studio App"`. | Cleaned `package.json` matching lockfile (`vite ^8.0.4`, `@vitejs/plugin-react ^6.0.1`), SparkBench title/favicon/theme-color, Capacitor `appName: 'SparkBench'`. |

---

## 3. Locked Brand Identity: **SparkBench**

- **Tagline:** *"Build Physical. Wire Smart."*
- **Archetype:** Tactile Heritage Maker Studio (warm drafting paper, workshop copper, PCB pine green).
- **Daylight Shop (`data-theme="light"`, default):**
  - Background `#F6F3EC` · Surface `#EFECE3` · Card `#FFFFFF` · Ink `#1A1917` · Muted `#635E56` · Border `#DDD6C7`
  - Primary Workshop Copper `#D95D24` (onPrimary `#FFFFFF`) · Secondary PCB Pine `#1F6E5C` (onSecondary `#FFFFFF`) · Accent `#B45309`
  - Status tokens: Good `#E6F4EF` / `#165E4D` · Warn `#FEF3E2` / `#9A4D09` · Bad `#FDECEC` / `#A62323`
- **Bench Dark (`data-theme="dark"`):**
  - Background `#161513` · Surface `#1D1B18` · Card `#23201C` · Ink `#F5F2EB` · Muted `#A8A092` · Border `#37322B`
  - Primary Heated Copper `#F27438` (onPrimary `#161513`) · Secondary Fresh PCB `#2EC4A0` (onSecondary `#0E2620`) · Accent `#F5B041`
  - Status tokens: Good `rgba(46,196,160,0.16)` / `#64DFC0` · Warn `rgba(245,176,65,0.16)` / `#F8C471` · Bad `rgba(239,68,68,0.18)` / `#FCA5A5`
- **Motion Standard:** Lightweight 60fps CSS/SVG keyframes (`dashFlow`, `spinWheel`, `sonarWave`, `ledGlow`, `sparkFlash`, `waveShift`, `servoSweep`) gated by a global **Pause/Play Motion** toggle (`.motion-paused`).
- **Legacy Compatibility:** Scoped `[data-theme="light"] .tool-stage` rules remap hardcoded dark Tailwind utilities used by untouched legacy tools so all 55 tools stay legible in Daylight Shop mode.

---

## 4. Phased Rollout

### Phase 1 — Fix What Failed + SparkBench Foundation *(Current)*
1. Clean `package.json`, `index.html`, `capacitor.config.ts`, install dependencies.
2. Pure tested engineering formulas engine (`src/lib/formulas.ts` + Vitest suite).
3. Dual-theme CSS, reactive `AppContext` (preferences, pins, recents, API keys, Job Pad, toasts), shared UI primitives, `ToolErrorBoundary`, dynamic Gemini client.
4. SparkBench shell (`Workbench`, `Tools`, `Job Pad`, `Settings`), lazy `toolRegistry`, crisp `toolIcons`, real `ToolDetail` actions, animated Steel Tape-Measure quick-bar on Home.
5. Upgrade 9 flagship tools with SparkBench UI & animated SVGs (`Ohm's Law`, `Unit Converter`, `Resistor Code + LED Solver`, `PWM + Servo`, `Shelf Sag`, `Concrete Volume`, `Slope Grade`, `Board Foot`, `Flashlight`) + targeted safety/precision fixes across 12 more audited tools (`Beam Load`, `Pipe Friction`, `Flow Rate`, `Gear Ratio`, `RC Charge`, `Torque`, `Spring Rate`, `Wire Gauge`, `Hash Generator`, `Currency Reference`, `Prompt Cost`, `Invoice Estimator`).
6. App integration tests (`src/App.test.tsx`), full `npm test -- --run`, `npm run build`, and `npm run lint`.

### Phase 2 — Robotics Builder, Sourcing & Microcontroller Lab *(Next)*
- Guided **Robotics Builder** (2WD Smart Rover, 2-DOF Robot Arm with IK torque gauge, Line/Patrol Bot) with offline **Have/Need BOM**, Markdown export, and deep-link sourcing (DigiKey, Pololu, Adafruit, SparkFun, Amazon).
- Interactive **Arduino Uno R4 / ESP32 / RPi Pico 2 Pinout Lab** with capability filtering (`PWM`, `ADC`, `I2C`, `SPI`, `UART`, `Boot/Strapping`) and GPIO regulator thermal budget.
- Interactive **"Can I Connect This?" Safety Checker** (with 1-tap `Show Safe Fix` voltage divider animation) and **LiPo / 18650 Battery Runtime Estimator** with scrolling heartbeat oscilloscope.

---

## 5. Non-Goals & Constraints
- Keep all 55 existing tool IDs valid for backward compatibility with saved `pinned_tools` / `recent_tools` keys.
- Preserve `src/backend/` untouched.
- Keep `vite.config.ts` (`base: './'`) and Capacitor Android workflow (`android-build.yml`) compatible.
- Zero `window.alert`, `window.confirm`, or `window.location.reload` in UI components.
- Zero paid/paywalled third-party APIs required for core offline DIY functionality.
