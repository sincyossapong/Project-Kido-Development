import { execSync } from "child_process";

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL;

if (!dbUrl) {
  console.error(
    [
      "",
      "❌ Missing DATABASE_URL for cloud deployment.",
      "👉 In Vercel: open your project → Storage → Create Database → Neon (Free Postgres),",
      "   or add a free Neon / Supabase PostgreSQL connection string as DATABASE_URL.",
      "",
    ].join("\n")
  );
  process.exit(1);
}

const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

const env = { ...process.env, DATABASE_URL: dbUrl };

function run(cmd) {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, { stdio: "inherit", env });
}

if (isPostgres) {
  run("npx prisma generate --schema=prisma/schema.postgresql.prisma");
  run(
    "npx prisma db push --schema=prisma/schema.postgresql.prisma --accept-data-loss"
  );
  run("npx tsx prisma/seed.ts");
} else {
  run("npx prisma generate");
  run("npx prisma db push --accept-data-loss");
  run("npx tsx prisma/seed.ts");
}

run("npx next build");
