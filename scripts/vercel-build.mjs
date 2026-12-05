import { execSync } from "child_process";
import fs from "fs";
import path from "path";

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL;

const isPostgres =
  Boolean(dbUrl) &&
  (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://"));

function run(cmd, env) {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, { stdio: "inherit", env });
}

if (isPostgres) {
  console.log("🚀 Cloud PostgreSQL detected — building in persistent Postgres mode.");
  const env = { ...process.env, DATABASE_URL: dbUrl };
  run("npx prisma generate --schema=prisma/schema.postgresql.prisma", env);
  run(
    "npx prisma db push --schema=prisma/schema.postgresql.prisma --accept-data-loss",
    env
  );
  run("npx tsx prisma/seed.ts", env);
  run("npx next build", env);
} else {
  console.log(
    "✨ No Postgres DATABASE_URL set — building in Zero-Config Free Demo Mode (pre-seeded SQLite)."
  );
  const demoDbPath = path.resolve(process.cwd(), "prisma", "demo.db");
  if (fs.existsSync(demoDbPath)) {
    fs.unlinkSync(demoDbPath);
  }
  const demoUrl = `file:${demoDbPath}`;
  const env = { ...process.env, DATABASE_URL: demoUrl };
  run("npx prisma generate", env);
  run("npx prisma db push --accept-data-loss", env);
  run("npx tsx prisma/seed.ts", env);
  run("npx next build", env);
}
