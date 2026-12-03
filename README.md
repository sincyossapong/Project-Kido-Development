# Project Kido (MVP)

A mobile-first family learning & reward web app for parents and **Grades 1–6** children.

## Deploy Free to Test on Mobile (Vercel + Free Neon Postgres)

1. Click **[Deploy on Vercel](https://vercel.com/new/import?s=https://github.com/sincyossapong/Project-Kido-Development)** (free Hobby account, sign in with GitHub).
2. In your new Vercel project, open **Storage → Create Database → Neon (Serverless Postgres — Free)** and connect it to the project (this sets `DATABASE_URL` automatically).
3. Add an environment variable `SESSION_SECRET` (any random 32+ character string) and click **Deploy / Redeploy**.
4. Vercel automatically pushes the PostgreSQL schema and seeds the demo family (**Parent PIN: `1234`**, **Mia — Grade 2**, **Leo — Grade 5**). Open the generated `https://*.vercel.app` link on your phone!

## Core MVP Features
- **Family Profile Switcher + 4-Digit Parent PIN**: Fast 1-tap access for kids on mobile devices; PIN-protected Parent Console (demo PIN: `1234`).
- **Activities (`Homework`, `Exam`, `Challenge`)**: Parents assign tasks with Token and Knowledge XP rewards; kids mark tasks finished and Parents approve (or quick-complete for younger kids).
- **Extensible Knowledge Level Scale**: Data-driven mastery progression across **Math**, **Science**, **English**, and **Life Skills** (Levels 1–6 for Grades 1–6 in MVP, architected to scale up to Level 20+ like Calculus without code rewrites).
- **Parent-Approved Reward Exchange**: Parents set up rewards in advance. Kids spend tokens to request an exchange (tokens held in escrow), and Parents approve to fulfill or decline to automatically refund tokens & stock.
- **Immutable Token Ledger**: Every earn, purchase, refund, and manual adjustment is recorded atomically.

## Local Quick Start

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Demo Parent PIN: **`1234`** (pre-seeded with **Mia — Grade 2** and **Leo — Grade 5**).

## Commands
- `npm run dev` — Start development server
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm run test` — Run automated Vitest suite
- `npm run build` — Generate Prisma client & build production bundle
- `npm run db:seed` — Seed Grade 1–6 curriculum & demo family

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) and [docs/EXTENDING.md](./docs/EXTENDING.md) for modification playbooks.
