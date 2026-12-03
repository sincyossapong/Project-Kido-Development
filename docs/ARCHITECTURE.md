# Project Kido — Architecture Overview

Project Kido is built as a **Feature-Modular Monolith** using Next.js (App Router, TypeScript), Prisma ORM + SQLite (Postgres-ready), and Vanilla CSS Design Tokens.

## Layering & Dependency Rules

```text
src/app/        → Thin Next.js pages & REST API route handlers (no business rules here)
src/modules/    → Self-contained domain modules (schema.ts, service.ts, components/)
src/config/     → Declarative registries (activity types, curriculum levels, avatars, feature flags)
src/i18n/       → Typed UI copy dictionaries (en.ts now, th.ts ready)
src/shared/     → Cross-cutting infrastructure (auth/, db/, http/, ui/)
src/styles/     → Vanilla CSS tokens & mobile-first layout primitives
```

### Core Invariants
1. **Atomic Economy**: Every token credit, spend, or refund runs inside `prisma.$transaction()` via `applyTokenDeltaInTx()` in `src/modules/ledger/service.ts`, guaranteeing `Child.tokenBalance` and `TokenTransaction` never drift out of sync.
2. **Escrow-Based Reward Exchange**: When a child requests a reward exchange, tokens are deducted immediately and held in a `PENDING` `RewardRedemption`. Parent approval marks the exchange `APPROVED`; declining atomically refunds tokens and restores finite stock.
3. **Data-Driven Knowledge Scale**: Major knowledge areas and their level definitions live in `KnowledgeSubject` and `KnowledgeLevelDef` tables, calculated by the pure `calculateLevelProgress()` engine in `src/modules/knowledge/level-engine.ts`.
4. **Role Isolation**: Parent endpoints call `requireParentSession()`, and child endpoints call `requireChildSession()` using HMAC-SHA256 signed HTTP-only cookies.
