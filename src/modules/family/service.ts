import type { PrismaClient } from "@prisma/client";
import { DEFAULT_CURRICULUM } from "@/config/curriculum";
import { initializeChildKnowledgeProgress } from "@/modules/knowledge/service";
import { applyTokenDeltaInTx } from "@/modules/ledger/service";
import { hashPin, verifyPin } from "@/shared/auth/pin";
import { getPrisma } from "@/shared/db/prisma";
import { AppError, notFound, unauthorized } from "@/shared/http/errors";
import type { z } from "zod";
import type {
  adjustTokensSchema,
  createChildSchema,
  updateChildSchema,
} from "./schema";

/**
 * Ensures the Grade 1–6 Knowledge Subjects & Level Scale exist in DB,
 * and returns the active Family (creating a default family with PIN 1234 if empty).
 */
export async function ensureDefaultFamilyAndCurriculum(
  db: PrismaClient = getPrisma()
) {
  for (const subjectSeed of DEFAULT_CURRICULUM) {
    const subject = await db.knowledgeSubject.upsert({
      where: { slug: subjectSeed.slug },
      update: {
        name: subjectSeed.name,
        icon: subjectSeed.icon,
        colorToken: subjectSeed.colorToken,
        maxLevel: subjectSeed.maxLevel,
        sortOrder: subjectSeed.sortOrder,
      },
      create: {
        slug: subjectSeed.slug,
        name: subjectSeed.name,
        icon: subjectSeed.icon,
        colorToken: subjectSeed.colorToken,
        maxLevel: subjectSeed.maxLevel,
        sortOrder: subjectSeed.sortOrder,
      },
    });

    for (const lvl of subjectSeed.levels) {
      await db.knowledgeLevelDef.upsert({
        where: { subjectId_level: { subjectId: subject.id, level: lvl.level } },
        update: {
          gradeHint: lvl.gradeHint,
          title: lvl.title,
          description: lvl.description,
          xpRequired: lvl.xpRequired,
        },
        create: {
          subjectId: subject.id,
          level: lvl.level,
          gradeHint: lvl.gradeHint,
          title: lvl.title,
          description: lvl.description,
          xpRequired: lvl.xpRequired,
        },
      });
    }
  }

  let family = await db.family.findFirst({ orderBy: { createdAt: "asc" } });
  if (!family) {
    family = await db.family.create({
      data: {
        name: "My Family",
        parentPinHash: hashPin("1234"),
      },
    });
  }
  return family;
}

export async function getFamilyProfiles(db: PrismaClient = getPrisma()) {
  const family = await ensureDefaultFamilyAndCurriculum(db);
  const children = await db.child.findMany({
    where: { familyId: family.id },
    orderBy: [{ grade: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      avatarKey: true,
      grade: true,
      tokenBalance: true,
    },
  });

  return {
    family: {
      id: family.id,
      name: family.name,
    },
    children,
  };
}

export async function verifyFamilyParentPin(
  pin: string,
  familyId?: string,
  db: PrismaClient = getPrisma()
) {
  const family = familyId
    ? await db.family.findUnique({ where: { id: familyId } })
    : await ensureDefaultFamilyAndCurriculum(db);

  if (!family) {
    throw notFound("Family not found.");
  }

  if (!verifyPin(pin, family.parentPinHash)) {
    throw unauthorized("Incorrect Parent PIN. Please try again.");
  }

  return family;
}

export async function updateParentPin(
  familyId: string,
  currentPin: string,
  newPin: string,
  db: PrismaClient = getPrisma()
) {
  const family = await db.family.findUnique({ where: { id: familyId } });
  if (!family) throw notFound("Family not found.");

  if (!verifyPin(currentPin, family.parentPinHash)) {
    throw new AppError("Current PIN is incorrect.", 400, "INVALID_PIN");
  }

  await db.family.update({
    where: { id: familyId },
    data: { parentPinHash: hashPin(newPin) },
  });
}

export async function createChildProfile(
  familyId: string,
  input: z.infer<typeof createChildSchema>,
  db: PrismaClient = getPrisma()
) {
  return db.$transaction(async (tx) => {
    const child = await tx.child.create({
      data: {
        familyId,
        name: input.name,
        grade: input.grade,
        avatarKey: input.avatarKey,
        tokenBalance: 0,
      },
    });
    await initializeChildKnowledgeProgress(child.id, child.grade, tx);
    return child;
  });
}

export async function updateChildProfile(
  familyId: string,
  childId: string,
  input: z.infer<typeof updateChildSchema>,
  db: PrismaClient = getPrisma()
) {
  const existing = await db.child.findFirst({ where: { id: childId, familyId } });
  if (!existing) throw notFound("Child profile not found.");

  return db.child.update({
    where: { id: childId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.grade !== undefined ? { grade: input.grade } : {}),
      ...(input.avatarKey !== undefined ? { avatarKey: input.avatarKey } : {}),
    },
  });
}

export async function deleteChildProfile(
  familyId: string,
  childId: string,
  db: PrismaClient = getPrisma()
) {
  const existing = await db.child.findFirst({ where: { id: childId, familyId } });
  if (!existing) throw notFound("Child profile not found.");

  await db.child.delete({ where: { id: childId } });
}

export async function adjustChildTokens(
  familyId: string,
  input: z.infer<typeof adjustTokensSchema>,
  db: PrismaClient = getPrisma()
) {
  const child = await db.child.findFirst({
    where: { id: input.childId, familyId },
  });
  if (!child) throw notFound("Child profile not found.");

  return db.$transaction(async (tx) =>
    applyTokenDeltaInTx(tx, {
      childId: child.id,
      amount: input.amount,
      reasonType: "PARENT_ADJUSTMENT",
      note: input.note,
      allowNegativeBalance: input.amount < 0,
    })
  );
}
