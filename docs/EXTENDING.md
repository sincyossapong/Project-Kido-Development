# Project Kido — Extending & Adapting the App

Project Kido is explicitly structured for frequent iteration. Follow these playbooks when adding new capabilities.

## 1. Expand a Subject Beyond Grade 6 (e.g., Math Level 7 → Level 20 Calculus)
1. Open `src/config/curriculum/math.ts`.
2. Update `maxLevel` (e.g., `20`) and append new level entries (`level: 7` through `level: 20` with `gradeHint`, `title`, `description`, and `xpRequired`).
3. Run `npm run db:seed` (the upsert logic safely adds new levels without touching existing child progress).
4. Zero changes are needed in `level-engine.ts` or the `/child/skills` UI.

## 2. Add a New Knowledge Subject (e.g., Thai, Coding, Music)
1. Create `src/config/curriculum/coding.ts` following `CurriculumSubjectSeed`.
2. Register it in `src/config/curriculum/index.ts`.
3. Add a matching CSS color token (`--subject-coding`, `--subject-coding-soft`) in `src/styles/tokens.css`.
4. Run `npm run db:seed`.

## 3. Add a New Activity Type (e.g., `DAILY_HABIT` or `READING_LOG`)
1. Open `src/config/activity-types.ts`.
2. Add the key to `ActivityTypeKey` and configure its label, default tokens, default XP, and color variables in `ACTIVITY_TYPES`.
3. Zod validation (`src/modules/activities/schema.ts`), filter pills, badges, and the Parent Task Creator automatically pick up the new type.

## 4. Add Thai (`th`) or Another Language
1. Duplicate `src/i18n/locales/en.ts` as `src/i18n/locales/th.ts` implementing the `Dictionary` type.
2. Register `th` in `src/i18n/index.ts` and enable `enableLocaleSwitcher: true` in `src/config/features.ts`.

## 5. Migrate from SQLite to PostgreSQL / Supabase
1. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
2. Point `DATABASE_URL` in `.env` to your PostgreSQL connection string.
3. Run `npx prisma migrate deploy` and `npm run db:seed`.

## 6. Upgrade Parent PIN to Full Multi-Device Login
Replace only `src/shared/auth/session.ts` and `src/shared/auth/guards.ts` with NextAuth or Supabase Auth while keeping `KidoSession` (`{ familyId, role, childId }`) unchanged—all domain modules and API routes continue working untouched.
