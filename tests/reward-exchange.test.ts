import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { adjustChildTokens, createChildProfile } from "@/modules/family/service";
import {
  approveRedemption,
  createReward,
  declineRedemption,
  requestRewardExchange,
} from "@/modules/rewards/service";
import { cleanupTestDb, createIsolatedTestDb } from "./helpers/test-db";

describe("Reward Exchange & Parent Approval Flow", () => {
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

  it("escrows tokens on request, approves cleanly, and refunds + restores stock on decline", async () => {
    const child = await createChildProfile(
      familyId,
      { name: "Kai", grade: 4, avatarKey: "panda" },
      db
    );
    await adjustChildTokens(
      familyId,
      { childId: child.id, amount: 100, note: "Initial test balance" },
      db
    );

    const movieReward = await createReward(
      familyId,
      {
        title: "Movie Night Pick",
        icon: "movie",
        tokenCost: 60,
        stock: 1,
        isActive: true,
      },
      db
    );

    // Child requests exchange -> balance drops 100 -> 40, stock drops 1 -> 0
    const req1 = await requestRewardExchange(familyId, child.id, movieReward.id, db);
    expect(req1.redemption.status).toBe("PENDING");
    expect(req1.newTokenBalance).toBe(40);

    const rewardAfterReq = await db.reward.findUniqueOrThrow({
      where: { id: movieReward.id },
    });
    expect(rewardAfterReq.stock).toBe(0);

    // Second request fails because out of stock
    await expect(
      requestRewardExchange(familyId, child.id, movieReward.id, db)
    ).rejects.toThrow(/out of stock/i);

    // Parent declines -> tokens refunded 40 -> 100, stock restored 0 -> 1
    const declined = await declineRedemption(
      familyId,
      req1.redemption.id,
      "Let's save for next week",
      db
    );
    expect(declined.redemption.status).toBe("REJECTED");
    expect(declined.newTokenBalance).toBe(100);

    const rewardAfterDecline = await db.reward.findUniqueOrThrow({
      where: { id: movieReward.id },
    });
    expect(rewardAfterDecline.stock).toBe(1);

    // Child requests again and Parent approves
    const req2 = await requestRewardExchange(familyId, child.id, movieReward.id, db);
    expect(req2.newTokenBalance).toBe(40);

    const approved = await approveRedemption(
      familyId,
      req2.redemption.id,
      "Enjoy your movie!",
      db
    );
    expect(approved.status).toBe("APPROVED");

    // Trying to redeem an expensive reward fails with insufficient tokens
    const bikeReward = await createReward(
      familyId,
      { title: "Big LEGO Set", icon: "gift", tokenCost: 200, isActive: true },
      db
    );
    await expect(
      requestRewardExchange(familyId, child.id, bikeReward.id, db)
    ).rejects.toThrow(/not enough tokens/i);
  });
});
