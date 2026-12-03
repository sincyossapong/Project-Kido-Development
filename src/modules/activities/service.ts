import type { PrismaClient } from "@prisma/client";
import { awardKnowledgeXpInTx } from "@/modules/knowledge/service";
import { applyTokenDeltaInTx } from "@/modules/ledger/service";
import { getPrisma } from "@/shared/db/prisma";
import { AppError, conflict, notFound } from "@/shared/http/errors";
import type { z } from "zod";
import type { createActivitySchema } from "./schema";

export async function listActivities(
  params: {
    familyId: string;
    childId?: string;
    type?: string;
    status?: string;
  },
  db: PrismaClient = getPrisma()
) {
  return db.activity.findMany({
    where: {
      familyId: params.familyId,
      ...(params.childId ? { childId: params.childId } : {}),
      ...(params.type ? { type: params.type } : {}),
      ...(params.status ? { status: params.status } : {}),
    },
    include: {
      child: {
        select: { id: true, name: true, avatarKey: true, grade: true },
      },
      subject: {
        select: { id: true, slug: true, name: true, icon: true, colorToken: true },
      },
    },
    orderBy: [{ status: "desc" }, { createdAt: "desc" }],
  });
}

export async function createActivities(
  familyId: string,
  input: z.infer<typeof createActivitySchema>,
  db: PrismaClient = getPrisma()
) {
  const children = await db.child.findMany({
    where: { familyId, id: { in: input.childIds } },
    select: { id: true },
  });
  if (children.length === 0) {
    throw notFound("Selected child profile was not found.");
  }

  let subjectId: string | null = null;
  if (input.subjectId) {
    const subject = await db.knowledgeSubject.findUnique({
      where: { id: input.subjectId },
      select: { id: true },
    });
    if (!subject) throw notFound("Selected knowledge subject was not found.");
    subjectId = subject.id;
  }

  const parsedDueDate =
    input.dueDate && input.dueDate.trim() !== "" ? new Date(input.dueDate) : null;
  if (parsedDueDate && Number.isNaN(parsedDueDate.getTime())) {
    throw new AppError("Invalid due date format.", 400, "INVALID_DATE");
  }

  return db.$transaction(async (tx) => {
    const created = [];
    for (const child of children) {
      const activity = await tx.activity.create({
        data: {
          familyId,
          childId: child.id,
          type: input.type,
          title: input.title,
          description: input.description || null,
          subjectId,
          tokenReward: input.tokenReward,
          xpReward: subjectId ? input.xpReward : 0,
          dueDate: parsedDueDate,
          status: "ASSIGNED",
        },
        include: {
          child: { select: { id: true, name: true, avatarKey: true, grade: true } },
          subject: { select: { id: true, slug: true, name: true, icon: true, colorToken: true } },
        },
      });
      created.push(activity);
    }
    return created;
  });
}

export async function submitActivity(
  familyId: string,
  childId: string,
  activityId: string,
  submissionNote?: string | null,
  db: PrismaClient = getPrisma()
) {
  const activity = await db.activity.findFirst({
    where: { id: activityId, familyId, childId },
  });
  if (!activity) throw notFound("Activity not found.");

  if (activity.status === "APPROVED") {
    throw conflict("This activity is already approved.");
  }
  if (activity.status === "SUBMITTED") {
    throw conflict("This activity is already waiting for parent approval.");
  }

  return db.activity.update({
    where: { id: activity.id },
    data: {
      status: "SUBMITTED",
      submissionNote: submissionNote || null,
      submittedAt: new Date(),
    },
    include: {
      subject: { select: { id: true, slug: true, name: true, icon: true, colorToken: true } },
    },
  });
}

/**
 * Parent approves an activity (either from SUBMITTED or directly from ASSIGNED).
 * Atomically marks APPROVED, awards tokens + ledger entry, and grants Knowledge XP + Level check.
 */
export async function approveActivity(
  familyId: string,
  activityId: string,
  scoreLabel?: string | null,
  db: PrismaClient = getPrisma()
) {
  return db.$transaction(async (tx) => {
    const activity = await tx.activity.findFirst({
      where: { id: activityId, familyId },
      include: { subject: true },
    });
    if (!activity) throw notFound("Activity not found.");

    if (activity.status === "APPROVED") {
      throw conflict("This activity has already been approved.");
    }

    const updatedActivity = await tx.activity.update({
      where: { id: activity.id },
      data: {
        status: "APPROVED",
        scoreLabel: scoreLabel || activity.scoreLabel || null,
        approvedAt: new Date(),
        submittedAt: activity.submittedAt ?? new Date(),
      },
      include: {
        child: { select: { id: true, name: true, avatarKey: true, grade: true } },
        subject: { select: { id: true, slug: true, name: true, icon: true, colorToken: true } },
      },
    });

    const ledgerResult = await applyTokenDeltaInTx(tx, {
      childId: activity.childId,
      amount: activity.tokenReward,
      reasonType: "ACTIVITY_REWARD",
      referenceId: activity.id,
      note: `${activity.type}: ${activity.title}`,
    });

    let knowledgeUpdate: {
      subjectName: string;
      previousLevel: number;
      newLevel: number;
      leveledUp: boolean;
      newXp: number;
      xpAdded: number;
    } | null = null;

    if (activity.subjectId && activity.xpReward > 0) {
      const xpResult = await awardKnowledgeXpInTx(
        tx,
        activity.childId,
        activity.subjectId,
        activity.xpReward
      );
      knowledgeUpdate = {
        subjectName: activity.subject?.name ?? "Knowledge",
        ...xpResult,
        xpAdded: activity.xpReward,
      };
    }

    return {
      activity: updatedActivity,
      newTokenBalance: ledgerResult.child.tokenBalance,
      knowledgeUpdate,
    };
  });
}

export async function returnActivityToChild(
  familyId: string,
  activityId: string,
  db: PrismaClient = getPrisma()
) {
  const activity = await db.activity.findFirst({
    where: { id: activityId, familyId },
  });
  if (!activity) throw notFound("Activity not found.");
  if (activity.status !== "SUBMITTED") {
    throw conflict("Only submitted activities can be sent back.");
  }

  return db.activity.update({
    where: { id: activity.id },
    data: {
      status: "ASSIGNED",
      submittedAt: null,
    },
  });
}

export async function deleteActivity(
  familyId: string,
  activityId: string,
  db: PrismaClient = getPrisma()
) {
  const activity = await db.activity.findFirst({
    where: { id: activityId, familyId },
  });
  if (!activity) throw notFound("Activity not found.");
  await db.activity.delete({ where: { id: activity.id } });
}
