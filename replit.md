# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health` (full path: `/api/health`)
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `src/schema/<modelname>.ts` — table definitions with `drizzle-zod` insert schemas (no models definitions exist right now)
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `artifacts/humanproof` (`@workspace/humanproof`)

HumanProof — AI job displacement platform. A dark cyberpunk-themed React+Vite single-page app with 6 tools.

**2026 Spec (fully implemented — WEF/McKinsey 2026 sources):**

- **Job Risk Score** (`CalculatorPage`): 5-dimension weighted formula (D1:25%, D2:18%, D3:27%, D4:18%, D5:12%), sigmoid boost, clamp 3-97, 60+ REPLACEMENT_2026_OVERRIDES, 250+ jobs, 70+ countries
- **Skill Risk Calculator** (`SkillRiskCalculator`): 200+ skills with industry-aware scoring, custom skill keyword engine (3-layer), trend direction arrows (↑/↓), industry-filtered AI tools, weighted portfolio, radar/bar charts
- **Human Irreplaceability Index** (`HumanIrreplacibilityIndex`): 30-question BARS quiz across 6 dimensions, reverse-scored questions (IDs 28-30), JOB_DIM_WEIGHTS for 30 job types, quiz progress localStorage with resume banner, industry benchmark radar
- **Upskilling Roadmap** (`UpskillingRoadmap`): 20 role-specific roadmaps (lawyer, accountant, teacher, doctor, designer, hr, sales, marketing, software_engineer, data_analyst, nurse, therapist, researcher, social_worker, project_manager, financial_analyst, architect, journalist + 2 more), course completion tracking, industry fallback skills, progress bar
- **Human Edge Journal** (`HumanEdgeJournal`): Entry editing, dirty-state confirm, 3 scores snapshotted at creation, tag autocomplete, pattern insight panel after 5+ entries
- **Progress/Drift Tracker** (`ScoreDriftTracker`): PlotScore inversion banner, time-weighted drift, plotScore = 100 - riskScore for job/skill types, 90-day staleness warning, source confidence rating

**ToolsPage features:**
- Lazy tab mounting (mountedTabs Set — tabs only mount when first visited)
- Per-tab drift dismiss (`dismissedDriftTabs` Set)
- Keyboard navigation (arrow keys, Home/End, ARIA tablist/tabpanel roles)
- `--nav-height: 70px` CSS variable for sticky tab bar positioning
- Digest trigger: 120s + JSON.parse boolean check (not string compare)
- Missing dependencies CTA panel (navigate to incomplete tools)
- 90-day staleness global banner

**Key Files:**
- `src/data/riskEngine.ts` — formula, REPLACEMENT_2026_OVERRIDES, country data, industry multipliers, getRiskLabelFull()
- `src/data/quizQuestions.ts` — 30 BARS questions with reverse_scored flag
- `src/data/courseDatabase.ts` — 20 role-specific 3-phase roadmaps
- `src/data/skillRiskDelta2026.ts` — 100+ skill baseline scores
- `src/data/sources2026.ts` — 10 2025-2026 research citations
- `src/utils/scoreStorage.ts` — time-weighted drift, DriftResult type, dataVersion
- `src/components/ScoreDriftTracker.tsx` — exports ScoreDriftBanner + PlotScoreInversionBanner

**Design**: Cyberpunk dark theme — `--cyan: #00F5FF`, `--emerald: #00FF9F`, `--violet: #7C3AFF`. Fonts: JetBrains Mono, Syne, Inter. Responsive breakpoints at 768px and 480px.

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.
