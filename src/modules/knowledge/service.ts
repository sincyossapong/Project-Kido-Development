import type { Prisma, PrismaClient } from "@prisma/client";
import { getPrisma } from "@/shared/db/prisma";
import { notFound } from "@/shared/http/errors";
import { calculateLevelProgress, type ComputedLevelProgress, type LevelDefinitionLike } from "./level-engine";

export type DbLike = PrismaClient | Prisma.TransactionClient;

export interface SubjectRoadmapItem {
  subject: {
    id: string;
    slug: string;
    name: string;
    icon: string;
    colorToken: string;
    maxLevel: number;
  };
  progress: ComputedLevelProgress<
    LevelDefinitionLike & { id: string }
  >;
  levels: Array<{
    id: string;
    level: number;
    gradeHint: number;
    title: string;
    description: string;
    xpRequired: number;
    status: "unlocked" | "current" | "locked";
  }>;
}

export async function listSubjectsWithLevels(db: DbLike = getPrisma()) {
  return db.knowledgeSubject.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      levels: {
        orderBy: { level: "asc" },
      },
    },
  });
}

export async function initializeChildKnowledgeProgress(
  childId: string,
  grade: number,
  db: DbLike = getPrisma()
) {
  const subjects = await listSubjectsWithLevels(db);
  for (const subject of subjects) {
    // Initialize child at the level matching their school grade (clamped to available levels)
    const targetDef =
      subject.levels.find((l) => l.level === grade) ?? subject.levels[0];
    if (!targetDef) continue;

    await db.childKnowledgeProgress.upsert({
      where: {
        childId_subjectId: { childId, subjectId: subject.id },
      },
      update: {},
      create: {
        childId,
        subjectId: subject.id,
        currentLevel: targetDef.level,
        currentXp: targetDef.xpRequired,
      },
    });
  }
}

export async function getChildKnowledgeRoadmaps(
  childId: string,
  db: DbLike = getPrisma()
): Promise<SubjectRoadmapItem[]> {
  const [subjects, progressRows] = await Promise.all([
    listSubjectsWithLevels(db),
    db.childKnowledgeProgress.findMany({ where: { childId } }),
  ]);

  const progressMap = new Map(progressRows.map((p) => [p.subjectId, p]));

  return subjects.map((subject) => {
    const row = progressMap.get(subject.id);
    const currentXp = row?.currentXp ?? 0;
    const computed = calculateLevelProgress(currentXp, subject.levels);

    const levels = subject.levels.map((lvl) => {
      let status: "unlocked" | "current" | "locked" = "locked";
      if (lvl.level < computed.currentLevel) status = "unlocked";
      else if (lvl.level === computed.currentLevel) status = "current";
      return {
        id: lvl.id,
        level: lvl.level,
        gradeHint: lvl.gradeHint,
        title: lvl.title,
        description: lvl.description,
        xpRequired: lvl.xpRequired,
        status,
      };
    });

    return {
      subject: {
        id: subject.id,
        slug: subject.slug,
        name: subject.name,
        icon: subject.icon,
        colorToken: subject.colorToken,
        maxLevel: subject.maxLevel,
      },
      progress: computed,
      levels,
    };
  });
}

export async function awardKnowledgeXpInTx(
  tx: Prisma.TransactionClient,
  childId: string,
  subjectId: string,
  xpToAdd: number
): Promise<{
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  newXp: number;
}> {
  const subject = await tx.knowledgeSubject.findUnique({
    where: { id: subjectId },
    include: { levels: { orderBy: { level: "asc" } } },
  });
  if (!subject || subject.levels.length === 0) {
    throw notFound("Knowledge subject not found.");
  }

  const existing = await tx.childKnowledgeProgress.findUnique({
    where: { childId_subjectId: { childId, subjectId } },
  });

  const previousXp = existing?.currentXp ?? 0;
  const previousLevel = existing?.currentLevel ?? subject.levels[0].level;
  const newXp = Math.max(0, previousXp + Math.max(0, xpToAdd));
  const computed = calculateLevelProgress(newXp, subject.levels);

  await tx.childKnowledgeProgress.upsert({
    where: { childId_subjectId: { childId, subjectId } },
    update: {
      currentXp: newXp,
      currentLevel: computed.currentLevel,
    },
    create: {
      childId,
      subjectId,
      currentXp: newXp,
      currentLevel: computed.currentLevel,
    },
  });

  return {
    previousLevel,
    newLevel: computed.currentLevel,
    leveledUp: computed.currentLevel > previousLevel,
    newXp,
  };
}

export async function setChildSubjectLevel(
  familyId: string,
  childId: string,
  subjectId: string,
  targetLevel: number,
  db: PrismaClient = getPrisma()
) {
  const child = await db.child.findFirst({ where: { id: childId, familyId } });
  if (!child) throw notFound("Child profile not found.");

  const levelDef = await db.knowledgeLevelDef.findUnique({
    where: { subjectId_level: { subjectId, level: targetLevel } },
  });
  if (!levelDef) {
    throw notFound(`Level ${targetLevel} is not defined for this subject.`);
  }

  return db.childKnowledgeProgress.upsert({
    where: { childId_subjectId: { childId, subjectId } },
    update: {
      currentLevel: levelDef.level,
      currentXp: levelDef.xpRequired,
    },
    create: {
      childId,
      subjectId,
      currentLevel: levelDef.level,
      currentXp: levelDef.xpRequired,
    },
  });
}
