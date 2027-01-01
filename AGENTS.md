# Sequentyol Development Guide

> Tool-agnostic project guidance. Read by any AGENTS.md-compatible agent.

## Purpose

Development guidelines for the **Sequentyol** monorepo - a collection of interactive mathematical sequence visualizers.

---

## Development Principles

- **SRP & DRY:** Single Responsibility & Don't Repeat Yourself across all modules.
- **Strict TypeScript:** No `any`. Use discriminated unions and readonly properties.
- **Small Files:** Prefer modules under 200 LOC.
- **Functional Components:** Hooks-based React only.
- **Accessibility First:** All controls navigable by keyboard and screen readers.
- **Theme-Aware:** All visual components must reactively adjust to current theme context.

---

## Architecture

### Monorepo Structure

```
sequentyol/
├── apps/
│   ├── landing/        # sequentyol.com
│   ├── alyqon/         # alyqon.sequentyol.com
│   └── collatz/        # collatz.sequentyol.com
├── packages/
│   ├── ui/             # @sequentyol/ui - shared components
│   └── math/           # @sequentyol/math - shared utilities
```

### Tech Stack

- **Vite + React + TypeScript + Tailwind + Zustand**
- **Turborepo** for build orchestration
- **pnpm** for package management
- **Motion** for animation, through `MotionRoot`
- **force-graph** (Alyqon, used directly) and **react-force-graph-2d** (Collatz) for graph visualizations

### Shared Packages

- `@sequentyol/ui` - Theme system, components (Button, Input, Panel, Badge, SegmentedControl, SidebarTab, LongNumber, Header, Footer, ThemeSwitcher), `MotionRoot`, `useContainerSize` for sizing canvases/force-graphs to their container, `useFocusTrap`, `ShareButton`, query-string helpers, `registerOffline`
- `@sequentyol/math` - All number theory: Collatz sequences and records, aliquot sums and sequences, primes, caching. Pure functions, no DOM, covered by `*.test.ts`

Motion's features load after first paint, so use `m` from `motion/react-m` and start hidden only when `useMotionReady()` is true: `initial={ready ? { opacity: 0 } : false}`. Animate state changes only, without bounce.

Instrument Sans is the text font and Orbitron is for names and large numbers. Both are self-hosted in `packages/ui/src/fonts`.

The palette has one source of truth: the CSS custom properties in `packages/ui/src/styles/base.css`. Canvas code reads them through `useTheme().themeColors` (`readThemeColors()`); Tailwind tokens `theme-*` (e.g. `bg-theme-hover`) alias the same variables and `dark:` variants key off `data-theme="dark"` (each app's Tailwind config must pass on `darkMode`). Do not add a second palette in JS. Each app's `index.html` applies the stored theme before first paint; the choice is shared across subdomains via the `sequentyol_theme` cookie.

---

## App-Specific Notes

### Alyqon (Aliquot Sequences)

- Core math in `packages/math/src/aliquot*.ts`
- Detects: perfect, abundant, deficient, amicable, sociable numbers
- LocalStorage key: `alyqon:v1`. It stores start values only; the graph is recomputed on load (`src/state/persistence.ts`)
- Views: Graph (values up to 10^12), Climb (any size, one BigInt term at a time in `src/core/climb.worker.ts`), Friends (cycle search in `src/core/friends.worker.ts`)
- Trophy book key: `alyqon:trophies:v1`
- Links: `?n=276`, `?climb=276`, `?view=friends`
- `unrestoredHeads` in the store holds saved start values that are not in the graph yet. They are still written on save; any action that replaces the whole graph must reset it
- Above 8,000 nodes the graph uses a static radial layout instead of the simulation (`src/components/graph/radialLayout.ts`)
- The Tidy button places every number without overlaps or crossing lines (`src/components/graph/tidy/`) and pins it there. Numbers added later are tidied too, until the page is reloaded

### Collatz (3n+1 Problem)

- Core math in `packages/math/src/collatz.ts` and `src/core/reverse.ts`
- Views: Graph, Tree, Hailstone (also the race for up to 5 numbers), Rules, Coral
- The rule scan and the coral run in `src/workers/`
- Links (`src/state/links.ts`): `?n=27`, `?race=27,97`, `?rule=5,1`, `?tree=27`, `?coral=5000,8.5,16`. Landing links to `?n=` in both apps, so keep that one working
- LocalStorage key: `collatz:v1`

### Landing

- Hero, number pages (`/n/220`), the daily number and five pages in `src/pages/` (listed in `src/lib/pages.ts`). One single-page app; `src/lib/router.tsx` handles the paths
- `vite-prerender.ts` runs `src/prerender/` in the build and writes finished HTML for the home page, the five pages and every indexed number, plus both sitemaps. React hydrates it when the address matches `data-path` on `#root`
- Prerendered components must render the same on the server: read the theme, media queries and the address through hooks with a server value (`useTheme`, `useReducedMotion`, `useHydrated`). Keep updates out of `App` while it hydrates, because React then discards the HTML of a page whose code has not loaded
- `shell.html` is the page without content. The worker and the offline copy use it
- The home page sections below the daily number are in `src/stories/`. `public/coral.webp` is a mask drawn from the paths of 1 to 8,000, coloured in CSS; `stories/climb276.ts` holds precomputed sizes of the 276 climb
- `src/worker/` is bundled to `dist/_worker.js`. It runs on Cloudflare for `/n/*` only (`public/_routes.json`), sends the finished file of an indexed number and rewrites the head of `shell.html` for the others
- `/n/1` to `/n/1000` and the numbers in `LARGER_INDEXED` are indexable; the rest are `noindex` (`src/lib/siteLinks.ts`)
- The record step counts on the unsolved page come from factordb.com and carry the date they were read
- The daily number depends on the pool and seed in `src/daily/numberForDay.ts`. Changing either changes everyone's number
- LocalStorage key: `sequentyol:daily:v1`

---

## Theming

Three themes available: `light`, `natural`, `dark`

CSS variables defined in `packages/ui/src/styles/base.css`:
- `--color-bg`, `--color-text`, `--color-primary`, `--color-accent`
- `--color-border`, `--color-panel-bg`, `--color-muted`, `--color-hover`
- `--color-danger`; line colours `--color-collatz`, `--color-aliquot`, `--color-coral-tip`
- Semantic: `--color-perfect`, `--color-aspiring`, `--color-cycle`, `--color-terminal`

---

## Build & Run

```bash
# Install
pnpm install

# Dev (all apps)
pnpm dev

# Dev (specific app)
pnpm --filter @sequentyol/collatz dev

# Build all
pnpm build

# Build specific
pnpm --filter @sequentyol/alyqon build

# Check
pnpm lint && pnpm type-check && pnpm test
```

---

## Commit Standards

Use clear prefixes:
- `feat:` - New feature
- `fix:` - Bug fix
- `refactor:` - Code restructuring
- `style:` - Formatting, CSS
- `test:` - Adding tests
- `docs:` - Documentation

Keep commits atomic and descriptive.

---

## Performance Guidelines

- Memoize expensive calculations (divisor sums, sequence generation)
- Batch state updates for large ranges: publish a new graph once at the end, because every new graph object restarts the layout
- Use `useMemo` and `useCallback` appropriately
- Limit graph nodes for performance (configurable max)

---

## Graph Visualization

When working with `react-force-graph-2d`:
- Use `nodeCanvasObject` for custom node rendering
- Set `nodeCanvasObjectMode={() => 'replace'}` when using custom rendering
- Define `nodePointerAreaPaint` for proper click/drag detection
- Enable drag with `enableNodeDrag={true}` and both `onNodeDrag`/`onNodeDragEnd`

---

## Architecture diagram

`docs/architecture.json` is the Archify spec for the system overview
(the three apps, the Web Workers of Alyqon and Collatz, the landing's Pages
worker for `/n/*`, shared packages, browser storage, the Alyqon
load-and-compute path, the browser trust boundary, Cloudflare Pages and
GitHub), with file:line sources pinned to
a commit. If a change adds, removes, or rewires a top-level component,
external service, trust boundary, or the deploy shape, update the spec after
committing it: re-pin `meta.repository.revision` to that commit, fix the
affected nodes, edges, and sources, re-render with the `archify` skill
(`finalize ... --repo-root .`), and commit the spec. Internal refactors and
shifted line numbers don't need it. Rendered HTML goes in `.archify/`
(gitignored).

## Deployment

Cloudflare Pages with three separate projects:
- `sequentyol-landing` → `apps/landing/dist`
- `sequentyol-alyqon` → `apps/alyqon/dist`
- `sequentyol-collatz` → `apps/collatz/dist`

Alyqon and Collatz put a static frame (`src/shell.tsx`: name, explanation, links) in `index.html` during the build (`scripts/vite-shell.mjs`), and the app replaces it. It shares `components/Frame.tsx` with the app, so both keep the same layout.

Each build emits `sw.js` (`scripts/vite-offline.mjs`), which precaches the site for offline use. There is no catch-all redirect: unknown paths must return `404.html`, or missing assets get cached as HTML for a year.

See `DEPLOYMENT.md` for detailed instructions.
