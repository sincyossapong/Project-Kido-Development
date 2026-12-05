import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveDatabaseUrl(): string | undefined {
  const configured =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL;

  if (configured) {
    return configured;
  }

  // Zero-config Vercel demo fallback: copy pre-seeded prisma/demo.db into writable /tmp
  const templateDb = path.join(process.cwd(), "prisma", "demo.db");
  const runtimeDb = path.join("/tmp", "kido-demo.db");
  if (fs.existsSync(templateDb)) {
    if (!fs.existsSync(runtimeDb)) {
      fs.copyFileSync(templateDb, runtimeDb);
    }
    return `file:${runtimeDb}`;
  }

  return undefined;
}

export function getPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    const url = resolveDatabaseUrl();
    globalForPrisma.prisma = new PrismaClient({
      ...(url ? { datasources: { db: { url } } } : {}),
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
  return globalForPrisma.prisma;
}

export const prisma = getPrisma();

/**
 * Helper for tests to swap or reset the cached Prisma client when DATABASE_URL changes.
 */
export async function resetPrismaClient(): Promise<void> {
  if (globalForPrisma.prisma) {
    await globalForPrisma.prisma.$disconnect();
    globalForPrisma.prisma = undefined;
  }
}
