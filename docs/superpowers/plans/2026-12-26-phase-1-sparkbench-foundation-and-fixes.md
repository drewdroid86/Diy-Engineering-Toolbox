# Phase 1: SparkBench Foundation & App Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix every verified failure in the existing app and ship the complete **SparkBench** foundation (dual Daylight Shop / Bench Dark theme, working 4-tab navigation, lazy-loaded tool registry, reactive preferences & Job Pad, unit-tested engineering math engine, and upgraded flagship tools with animated interactive SVG visuals).

**Architecture:** Extract pure engineering calculations into `src/lib/formulas.ts` (TDD with Vitest), centralize state/preferences/Job Pad/toasts in `src/context/AppContext.tsx` backed by existing `localStorage` keys, lazy-load all 55 tools through `src/lib/toolRegistry.ts` inside an ErrorBoundary, and style with CSS custom property themes (`data-theme="light" | "dark"`) plus shared UI primitives (`src/components/ui/ToolPrimitives.tsx`).

**Tech Stack:** React 18, TypeScript 6, Vite 8, Tailwind CSS 4, Framer Motion, Lucide React, `@google/genai`, Capacitor 8, Vitest + Testing Library (jsdom).

**Spec:** `docs/superpowers/specs/2026-12-26-sparkbench-redesign-design.md`

## Global Constraints
- Locked brand: **SparkBench** (*"Build Physical. Wire Smart."*)
  - Daylight Shop (`light` default): `#F6F3EC` bg, `#EFECE3` surface, `#FFFFFF` card, `#1A1917` ink, `#635E56` muted, `#DDD6C7` border, `#D95D24` primary copper, `#1F6E5C` secondary PCB pine, `#B45309` accent.
  - Bench Dark (`dark`): `#161513` bg, `#1D1B18` surface, `#23201C` card, `#F5F2EB` ink, `#A8A092` muted, `#37322B` border, `#F27438` primary copper, `#2EC4A0` secondary PCB green, `#F5B041` accent.
- Preserve Capacitor Android compatibility (`vite.config.ts` `base: './'`, `capacitor.config.ts` `appId: 'com.engineering.toolbox'`, `appName: 'SparkBench'`, `npm run build` exits 0).
- Preserve all 55 existing tool IDs and existing `localStorage` keys (`pinned_tools`, `recent_tools`, `pref_unit_system`, `pref_precision`, `api_key_openrouter`, `api_key_exchangerate`). Never break `src/backend/`.
- No `window.alert`, `window.confirm`, or `window.location.reload` in UI components.
- Commit locally cleanly; do NOT push to remote.

## Review Focus
1. **Zero / negative / empty / `NaN` numeric inputs** in Ohm's Law, Beam Load, Pipe Friction, Flow Rate, Slope, Shelf Sag, Gear Ratio, RC Charge, PWM, and Spring Rate must return `null` or clean error messages — never `NaN`, `Infinity`, or `-Infinity`.
2. **Temperature round-trip conversions (`C ↔ F ↔ K`)** must be exact (`32°F = 273.15K`, `212°F = 373.15K`, `300K ≈ 80.33°F`).
3. **Fraction parsing (`parseInchFraction`)** must handle `"3 5/16"`, `"3 5/16\""`, `"5/8"`, `"2.5"`, `"0"` and reject `"3 1/0"` or `"abc"` with `null`.
4. **Ohm's Law multi-edit** must track the last two edited variables (`V`, `I`, `R`) so users can edit any pair freely without clicking Reset, and always calculate `P` whenever a valid pair is solved.
5. **PWM clamping & invalid frequency** must clamp duty cycle to `[0, 100]` and return `null` for `freqHz <= 0`.

---

### Task 1: Dependency Cleanup, Metadata Hygiene & `npm install`
**Files:** `package.json`, `index.html`, `capacitor.config.ts`
- [ ] Update `package.json` (`name: "sparkbench"`, `version: "2.0.0"`, remove duplicate `vite`/`@vitejs/plugin-react` from `dependencies` and unused `motion`, `express`, `dotenv`, `@types/express`, `@tailwindcss/postcss`, `autoprefixer`, `postcss`).
- [ ] Update `index.html` title, `theme-color`, and inline SVG SparkBench favicon.
- [ ] Update `capacitor.config.ts` `appName` to `'SparkBench'`.
- [ ] Run `npm install` and baseline `npm run build`.
- [ ] Commit `chore: clean duplicate dependencies and update SparkBench metadata`.

### Task 2: Pure Engineering Math Engine (`src/lib/formulas.ts`) + Vitest TDD
**Files:** Create `src/lib/formulas.ts`, `src/lib/formulas.test.ts`
**Interfaces produced:** `formatNumber`, `solveOhmsLaw`, `convertUnit`, `parseInchFraction`, `formatNearestFraction`, `calcSlope`, `calcShelfSag`, `calcBeamLoad`, `calcPipeFriction`, `calcFlowRate`, `calcConcrete`, `calcBoardFoot`, `calcPwm`, `findNearestE24`, `ohmsToBands4`, `decodeResistorBands`, `calcLedResistor`, `calcGearRatio`, `calcRCCharge`, `calcSpringRate`.
- [ ] Step 1: Write failing tests in `src/lib/formulas.test.ts` covering all functions plus the 5 Review Focus edge cases.
- [ ] Step 2: Run `npm test -- --run src/lib/formulas.test.ts` and verify failure.
- [ ] Step 3: Implement `src/lib/formulas.ts`.
- [ ] Step 4: Run `npm test -- --run src/lib/formulas.test.ts` and verify 100% pass.
- [ ] Step 5: Commit `feat: add tested engineering formulas engine fixing math and edge-case bugs`.

### Task 3: SparkBench Dual Theme CSS, Reactive `AppContext`, UI Primitives & Gemini Key Fix
**Files:** Modify `src/index.css`, `src/lib/gemini.ts`, `src/components/GeminiAssistant.tsx`; Create `src/context/AppContext.tsx`, `src/components/ui/ToolPrimitives.tsx`, `src/components/SparkBenchLogo.tsx`
- [ ] Add Daylight Shop / Bench Dark tokens, Tailwind v4 `@theme` aliases, 60fps SVG keyframes, `.motion-paused`, and scoped `[data-theme="light"] .tool-stage` adapter in `src/index.css`.
- [ ] Implement `AppProvider` / `useApp` in `src/context/AppContext.tsx` (theme, unitSystem, precision, reduceMotion, showDevLab, pins, recents, API keys including `api_key_gemini`, Job Pad CRUD, toast notifications, ID migration).
- [ ] Implement `SparkBenchLogo` and `ToolPrimitives` (`ResultBanner`, `FieldInput`, `SegmentedControl`, `StatusBadge`, `SaveToJobPadButton`, `ToolErrorBoundary`).
- [ ] Fix `src/lib/gemini.ts` dynamic key lookup (no stale singleton) and `GeminiAssistant.tsx` contextual prompts + missing-key guidance.
- [ ] Commit `feat: add SparkBench dual theme system, reactive AppContext, UI primitives, and live Gemini config`.

### Task 4: SparkBench Shell, 4-Tab Nav, Lazy Tool Registry & Real ToolDetail Actions
**Files:** Modify `src/types.ts`, `src/data.ts`, `src/components/BottomNav.tsx`, `src/components/SearchBar.tsx`, `src/components/CategoryPills.tsx`, `src/components/ToolCard.tsx`, `src/views/Home.tsx`, `src/views/Settings.tsx`, `src/views/ToolDetail.tsx`, `src/App.tsx`; Create `src/lib/toolIcons.ts`, `src/lib/toolRegistry.ts`, `src/views/ToolsBrowse.tsx`, `src/views/JobPadView.tsx`
- [ ] Add `keywords`, `isDevLab`, `TabId` in `src/types.ts` and enrich `src/data.ts` (preserving all 55 IDs).
- [ ] Create `src/lib/toolIcons.ts` and `React.lazy()` map in `src/lib/toolRegistry.ts`.
- [ ] Build responsive 4-tab mobile bottom bar / desktop sidebar in `BottomNav.tsx`.
- [ ] Build upgraded `ToolCard` (1-tap Pin, Lucide icon, description), `SearchBar`, `CategoryPills`.
- [ ] Build `Home.tsx` (SparkBench Workbench + live animated Steel Tape-Measure Quick-Bar + Active Job Pad + 4 Craft Launchers + Pinned & Recent + Dev/AI shelf toggle).
- [ ] Build `ToolsBrowse.tsx`, `JobPadView.tsx` (checklist, custom note, Copy Markdown, Recent History), upgraded `Settings.tsx` (all prefs reactive, inline confirmations, Gemini/OpenRouter/ExchangeRate keys), and `ToolDetail.tsx` (lazy `<Suspense>` + `<ToolErrorBoundary>`, working Pin/Share/Ask Shop AI header buttons).
- [ ] Wire `src/App.tsx` with `AppProvider`, tab switching, `ToolDetail` modal, and global toast banner.
- [ ] Commit `feat: build SparkBench shell, 4-tab navigation, lazy tool registry, Job Pad, and real header actions`.

### Task 5: Fix & Upgrade Flagship & Audited Tools with Animated Interactive SVGs
- [ ] Upgrade 9 flagship tools (`OhmsLawTool`, `UnitConverterTool`, `ResistorCodeTool`, `PwmCalculatorTool`, `ShelfSagTool`, `ConcreteCalcTool`, `SlopeGradeTool`, `BoardFootTool`, `FlashlightTool`) with SparkBench UI, `formulas.ts`, global `unitSystem`/`precision`, Save to Job Pad, and animated SVG visuals.
- [ ] Patch 12 audited tools (`BeamLoadTool`, `PipeFrictionTool`, `FlowRateTool`, `GearRatioTool` + animated meshing gears, `CapacitorCalcTool`, `TorqueCalculatorTool`, `SpringRateTool`, `WireGaugeTool`, `HashGeneratorTool`, `CurrencyReferenceTool`, `PromptCostTool`, `InvoiceEstimatorTool`).
- [ ] Commit `feat: fix broken calculators and upgrade flagship DIY and electronics tools with animated SVG visuals`.

### Task 6: App Integration Tests & Full Verification
**Files:** Create `src/App.test.tsx`
- [ ] Write integration tests covering Daylight Shop default, 4-tab navigation, theme switch, keyword search (`"bookshelf"` → `Shelf Sag`), 1-tap Pin + reactive clear in Settings, and `ToolDetail` + Save to Job Pad flow.
- [ ] Run `npm test -- --run`, `npm run build`, and `npm run lint`; confirm lazy chunks in `dist/assets/`.
- [ ] Commit `test: add App integration tests and polish lint/type checks`.
