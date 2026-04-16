# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies. The primary user-facing app is Creepfinity, a React/Vite web app for configuring horror-themed live stream overlays and automation.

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

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Creepfinity

- **Artifact**: `artifacts/creepyzone-stream-tool`
- **Preview path**: `/`
- **Purpose**: Dark horror-themed Tikfinity Studio-style control room for live stream overlay templates, setup, event routing, actions/automation, sound alerts, chat commands, points, goals, redemption store, song requests, text-to-speech, and a protected admin panel.
- **Persistence**: Frontend-only localStorage profile for settings, templates, actions, users, commands, goals, rewards, event history, and song queue.
- **Overlay browser-source links**: `/overlay/<template-id>` renders a standalone transparent overlay view for copied OBS-style URLs.
- **Admin panel**: `/admin` uses a localStorage login gate with the owner credentials requested by the user.
- **Studio modules**: `/studio` provides the main live control desk, `/goals` manages progress goals, and `/store` manages viewer point redemptions.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
