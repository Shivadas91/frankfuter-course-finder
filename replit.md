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

## Artifacts

### Frankfuter Overseas - Course Search (`/`)
- **Type**: React + Vite, frontend-only
- **Directory**: `artifacts/frankfuter-courses/`
- **Purpose**: Course search application for Frankfuter Overseas — helps Kerala students find Master/Bachelor programs in Germany & Austria
- **Features**:
  - Sticky navbar with logo, search bar, WhatsApp and Sign In buttons
  - Hero section with "Find your future in Germany & Austria" heading
  - Filter bar (Degree Level, Language, Tuition Fee, Country)
  - Course cards with Quick Facts (Intake, Duration, Fees), star shortlist, and Check Eligibility button
  - Right-side eligibility drawer with Name, Mobile, Qualification form
  - Instant search filtering
  - Footer with About Us, Contact links, and "Made for Students in Kerala" tagline
- **Branding**: Navy Blue (#003366) primary, Star-Gold (#FF9900) accent, light grey (#F9FAFB) background
- **Data**: 16 static courses from German and Austrian universities

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
