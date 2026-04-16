# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies. The primary user-facing app is CreepyZone Stream Tool, a React/Vite web app for configuring horror-themed live stream overlays and automation.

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

## CreepyZone Stream Tool

- **Artifact**: `artifacts/creepyzone-stream-tool`
- **Preview path**: `/`
- **Purpose**: Dark CreepyZone-themed control room for live stream overlay templates, setup, actions/events, sound alerts, chat commands, points, song requests, and text-to-speech.
- **Persistence**: Frontend-only localStorage profile for settings, templates, actions, users, event history, and song queue.
- **Overlay browser-source links**: `/overlay/<template-id>` renders a standalone transparent overlay view for copied OBS-style URLs.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
