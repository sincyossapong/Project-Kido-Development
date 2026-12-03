import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { ensureDefaultFamilyAndCurriculum } from "@/modules/family/service";

const TEST_DB_PATH = path.resolve(process.cwd(), "prisma/test-vitest.db");
const TEST_DB_URL = `file:${TEST_DB_PATH}`;

export async function createIsolatedTestDb() {
  if (fs.existsSync(TEST_DB_PATH)) {
    fs.unlinkSync(TEST_DB_PATH);
  }
  execSync("npx prisma db push --skip-generate --accept-data-loss", {
    env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    stdio: "pipe",
  });

  const db = new PrismaClient({
    datasources: { db: { url: TEST_DB_URL } },
  });

  const family = await ensureDefaultFamilyAndCurriculum(db);
  return { db, family };
}

export async function cleanupTestDb(db: PrismaClient) {
  await db.$disconnect();
  if (fs.existsSync(TEST_DB_PATH)) {
    fs.unlinkSync(TEST_DB_PATH);
  }
}
