import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PrismaClient } from "@prisma/client";
import {
  approveActivity,
  createActivities,
  returnActivityToChild,
  submitActivity,
} from "@/modules/activities/service";
import { createChildProfile } from "@/modules/family/service";
import { getChildKnowledgeRoadmaps } from "@/modules/knowledge/service";
import { cleanupTestDb, createIsolatedTestDb } from "./helpers/test-db";

describe("Activity Workflow (Exam / Homework / Challenge -> Tokens + Knowledge Level Up)", () => {
  let db: PrismaClient;
  let familyId: string;

  beforeAll(async () => {
    const ctx = await createIsolatedTestDb();
    db = ctx.db;
    familyId = ctx.family.id;
  });

  afterAll(async () => {
    await cleanupTestDb(db);
  });

  it("submits, approves atomically, credits token ledger, and levels up Math", async () => {
    const child = await createChildProfile(
      familyId,
      { name: "Emma", grade: 1, avatarKey: "fox" },
      db
    );
    const math = await db.knowledgeSubject.findUniqueOrThrow({
      where: { slug: "math" },
    });

    const [activity] = await createActivities(
      familyId,
      {
        childIds: [child.id],
        type: "EXAM",
        title: "Addition Mastery Exam",
        description: "20 problems",
        subjectId: math.id,
        tokenReward: 40,
        xpReward: 110, // crosses Level 2 threshold (100 XP)
      },
      db
    );

    const submitted = await submitActivity(
      familyId,
      child.id,
      activity.id,
      "All done!",
      db
    );
    expect(submitted.status).toBe("SUBMITTED");

    const approved = await approveActivity(familyId, activity.id, "20/20", db);
    expect(approved.activity.status).toBe("APPROVED");
    expect(approved.activity.scoreLabel).toBe("20/20");
    expect(approved.newTokenBalance).toBe(40);
    expect(approved.knowledgeUpdate?.leveledUp).toBe(true);
    expect(approved.knowledgeUpdate?.newLevel).toBe(2);

    const roadmaps = await getChildKnowledgeRoadmaps(child.id, db);
    const mathProgress = roadmaps.find((r) => r.subject.slug === "math")!;
    expect(mathProgress.progress.currentLevel).toBe(2);
    expect(mathProgress.progress.currentXp).toBe(110);

    const txs = await db.tokenTransaction.findMany({ where: { childId: child.id } });
    expect(txs).toHaveLength(1);
    expect(txs[0].amount).toBe(40);
    expect(txs[0].reasonType).toBe("ACTIVITY_REWARD");
  });

  it("allows parent to return a submitted homework back to ASSIGNED", async () => {
    const child = await createChildProfile(
      familyId,
      { name: "Sam", grade: 3, avatarKey: "owl" },
      db
    );
    const [hw] = await createActivities(
      familyId,
      {
        childIds: [child.id],
        type: "HOMEWORK",
        title: "Times Tables Practice",
        tokenReward: 15,
        xpReward: 35,
      },
      db
    );

    await submitActivity(familyId, child.id, hw.id, "Finished", db);
    const returned = await returnActivityToChild(familyId, hw.id, db);
    expect(returned.status).toBe("ASSIGNED");
  });
});
