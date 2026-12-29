# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev              # Start docs site dev server (http://localhost:5173)
pnpm build            # Build the docs site to build/
pnpm --filter svelteplot prepack  # Build the library to packages/svelteplot/dist/
pnpm test             # Run all Vitest unit tests (jsdom)
pnpm test tests/dot.test.ts  # Run a single test file (path relative to packages/svelteplot, no `--`)
pnpm check            # svelte-check type validation
pnpm lint             # oxlint, Prettier check, ESLint and TypeScript check
pnpm format           # Auto-format with Prettier (eslint --fix covers package.json only)
pnpm lint:types       # TypeScript strict check (tsc --noEmit)
pnpm test:visual      # Visual regression tests via Puppeteer; run `pnpm build` first
pnpm vr:report        # Write the visual regression report; run `pnpm test:visual` first
                      # View it at /__vr/report.html while `pnpm dev` is running
```

## Repository layout

This is a pnpm monorepo. The library lives in `packages/svelteplot/`; the docs site is at the repo root (`src/routes/`, `src/theme/`). The docs site imports the library as `svelteplot`, which resolves to `packages/svelteplot/src/`, so library changes show up in `pnpm dev` without a build.

## Architecture

SveltePlot is a **grammar-of-graphics** data visualization library for Svelte 5, inspired by Observable Plot. The core idea: a `<Plot>` is built by composing **marks** (visual encodings) with **transforms** (data operations) and **scales** (mappings from data domain to visual range).

### Plot rendering pipeline

```
Raw data → Channel accessors → Transforms → Scale computation → SVG/Canvas output
```

There are two Plot components:

- **`packages/svelteplot/src/Plot.svelte`** — User-facing wrapper; auto-adds axes unless they are declared explicitly, plus grids, frame and legends when enabled in the options or defaults.
- **`packages/svelteplot/src/core/Plot.svelte`** — Low-level core; manages the SVG container, scale computation, mark registration, layout, and Svelte context.

Marks register themselves into the Plot context via `addMark()` during their component lifecycle. The core Plot collects all marks, computes scales across the full dataset, then renders each mark with resolved scale functions.

### Marks (`packages/svelteplot/src/marks/`)

Each mark is a Svelte component (e.g. `Dot.svelte`, `BarY.svelte`) that wraps `<Mark>` (the base component, `packages/svelteplot/src/Mark.svelte`). A mark:

1. Declares its channels (`x`, `y`, `fill`, `r`, etc.) and which scale each maps to.
2. Runs data through transforms in a `$derived` block (e.g. `sort(recordizeXY({data, ...props}))`).
3. Renders SVG elements or delegates to a Canvas helper (`marks/helpers/DotCanvas.svelte`, etc.).

Channel accessors (`ChannelAccessor<T>`) can be a constant, a field name string, or a `(d) => value` function. Pass `{value: 'field', scale: null}` to bypass scaling (`false` does not work).

### Transforms (`packages/svelteplot/src/transforms/`)

Pure functions that transform the `{data, ...channels}` object. They are composed in marks:

```ts
const args = $derived(
    sort(recordizeXY({ data, x, y, fill, ...rest }))
);
```

Key transforms: `sort`, `filter`, `stack`, `bin`, `group`, `jitter`, `normalize`, `map`, `window`, `bollinger`, `density`. Most have `X`/`Y` variants (e.g. `stackY`). Dodging is not an exported transform; `Mark.svelte` applies it through the `dodgeX`/`dodgeY` mark options.

### Types (`packages/svelteplot/src/types/`)

- `channel.ts` — `ChannelAccessor`, `ScaledChannelName`
- `mark.ts` — `BaseMarkProps`, `MarkType`
- `plot.ts` — `PlotOptions`, `PlotState`, `PlotContext`
- `scale.ts` — `ScaleOptions`, `ScaleName`, `ScaleType`
- `axes.ts` — Axis/grid option types

### Helpers (`packages/svelteplot/src/helpers/`)

- `scales.ts` — `computeScales()`, `normalizeScaleFn()`
- `resolve.ts` — Channel value resolution against data rows
- `autoTicks.ts` — Automatic tick generation
- `colors.ts`, `symbols.ts` — Visual encoding utilities

### Hooks (`packages/svelteplot/src/hooks/`)

- `usePlot.svelte.ts` — `usePlot()` returns read-only `PlotState` (width, height, scales, options); must be called within a `<Plot>` tree.
- `plotDefaults.ts` — `setPlotDefaults()` sets Svelte context defaults for all `<Plot>` descendants.

### Constants (`packages/svelteplot/src/constants.ts`)

`CHANNEL_SCALE` maps channel names to scale names (e.g. `fill → color`, `x → x`). `INDEX` is a Symbol key attached to each data record tracking its original array index.

### Tests

Unit tests live in `packages/svelteplot/tests/` and alongside source files as `.test.ts` / `.test.svelte.ts`, with fixture components in `.test.svelte`. Visual regression baselines are in `src/snapshots/`; output goes to `static/__vr/`.
