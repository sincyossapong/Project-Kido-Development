import type { PrismaClient } from "@prisma/client";
import { applyTokenDeltaInTx } from "@/modules/ledger/service";
import { getPrisma } from "@/shared/db/prisma";
import { conflict, notFound } from "@/shared/http/errors";
import type { z } from "zod";
import type { createRewardSchema, updateRewardSchema } from "./schema";

export async function listRewards(
  familyId: string,
  options?: { onlyActive?: boolean },
  db: PrismaClient = getPrisma()
) {
  return db.reward.findMany({
    where: {
      familyId,
      ...(options?.onlyActive ? { isActive: true } : {}),
    },
    orderBy: [{ isActive: "desc" }, { tokenCost: "asc" }, { createdAt: "desc" }],
  });
}

export async function createReward(
  familyId: string,
  input: z.infer<typeof createRewardSchema>,
  db: PrismaClient = getPrisma()
) {
  return db.reward.create({
    data: {
      familyId,
      title: input.title,
      description: input.description || null,
      icon: input.icon,
      tokenCost: input.tokenCost,
      stock: input.stock ?? null,
      isActive: input.isActive,
    },
  });
}

export async function updateReward(
  familyId: string,
  rewardId: string,
  input: z.infer<typeof updateRewardSchema>,
  db: PrismaClient = getPrisma()
) {
  const existing = await db.reward.findFirst({ where: { id: rewardId, familyId } });
  if (!existing) throw notFound("Reward not found.");

  return db.reward.update({
    where: { id: rewardId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.icon !== undefined ? { icon: input.icon } : {}),
      ...(input.tokenCost !== undefined ? { tokenCost: input.tokenCost } : {}),
      ...(input.stock !== undefined ? { stock: input.stock } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
}

export async function deleteReward(
  familyId: string,
  rewardId: string,
  db: PrismaClient = getPrisma()
) {
  const existing = await db.reward.findFirst({ where: { id: rewardId, familyId } });
  if (!existing) throw notFound("Reward not found.");
  await db.reward.delete({ where: { id: rewardId } });
}

/**
 * Child requests a reward exchange.
 * Atomically verifies reward availability & token balance, deducts tokens (escrow),
 * decrements finite stock, creates a PENDING redemption, and writes a ledger record.
 * Parent must approve the exchange before it is marked fulfilled (or decline to auto-refund).
 */
export async function requestRewardExchange(
  familyId: string,
  childId: string,
  rewardId: string,
  db: PrismaClient = getPrisma()
) {
  return db.$transaction(async (tx) => {
    const reward = await tx.reward.findFirst({
      where: { id: rewardId, familyId },
    });
    if (!reward) throw notFound("Reward not found.");
    if (!reward.isActive) {
      throw conflict("This reward is currently paused.");
    }
    if (reward.stock !== null && reward.stock <= 0) {
      throw conflict("This reward is currently out of stock.");
    }

    const child = await tx.child.findFirst({
      where: { id: childId, familyId },
    });
    if (!child) throw notFound("Child profile not found.");

    const redemption = await tx.rewardRedemption.create({
      data: {
        familyId,
        childId,
        rewardId: reward.id,
        rewardTitleSnapshot: reward.title,
        rewardIconSnapshot: reward.icon,
        tokenCostSnapshot: reward.tokenCost,
        status: "PENDING",
      },
      include: {
        child: { select: { id: true, name: true, avatarKey: true, grade: true } },
      },
    });

    const ledgerResult = await applyTokenDeltaInTx(tx, {
      childId,
      amount: -reward.tokenCost,
      reasonType: "REWARD_PURCHASE",
      referenceId: redemption.id,
      note: `Reward exchange request: ${reward.title}`,
    });

    if (reward.stock !== null) {
      await tx.reward.update({
        where: { id: reward.id },
        data: { stock: reward.stock - 1 },
      });
    }

    return {
      redemption,
      newTokenBalance: ledgerResult.child.tokenBalance,
    };
  });
}

export async function listRedemptions(
  params: { familyId: string; childId?: string; status?: string },
  db: PrismaClient = getPrisma()
) {
  return db.rewardRedemption.findMany({
    where: {
      familyId: params.familyId,
      ...(params.childId ? { childId: params.childId } : {}),
      ...(params.status ? { status: params.status } : {}),
    },
    include: {
      child: { select: { id: true, name: true, avatarKey: true, grade: true } },
      reward: { select: { id: true, title: true, icon: true } },
    },
    orderBy: [{ requestedAt: "desc" }],
  });
}

/**
 * Parent approves a pending reward exchange (tokens were already escrowed on request).
 */
export async function approveRedemption(
  familyId: string,
  redemptionId: string,
  parentNote?: string | null,
  db: PrismaClient = getPrisma()
) {
  const redemption = await db.rewardRedemption.findFirst({
    where: { id: redemptionId, familyId },
  });
  if (!redemption) throw notFound("Reward exchange request not found.");
  if (redemption.status !== "PENDING") {
    throw conflict("This reward exchange has already been reviewed.");
  }

  return db.rewardRedemption.update({
    where: { id: redemption.id },
    data: {
      status: "APPROVED",
      parentNote: parentNote || null,
      reviewedAt: new Date(),
    },
    include: {
      child: { select: { id: true, name: true, avatarKey: true, grade: true } },
    },
  });
}

/**
 * Parent declines a pending reward exchange.
 * Atomically marks REJECTED, refunds escrowed tokens to child, restores finite stock,
 * and records a REWARD_REFUND ledger transaction.
 */
export async function declineRedemption(
  familyId: string,
  redemptionId: string,
  parentNote?: string | null,
  db: PrismaClient = getPrisma()
) {
  return db.$transaction(async (tx) => {
    const redemption = await tx.rewardRedemption.findFirst({
      where: { id: redemptionId, familyId },
    });
    if (!redemption) throw notFound("Reward exchange request not found.");
    if (redemption.status !== "PENDING") {
      throw conflict("This reward exchange has already been reviewed.");
    }

    const updated = await tx.rewardRedemption.update({
      where: { id: redemption.id },
      data: {
        status: "REJECTED",
        parentNote: parentNote || null,
        reviewedAt: new Date(),
      },
      include: {
        child: { select: { id: true, name: true, avatarKey: true, grade: true } },
      },
    });

    const ledgerResult = await applyTokenDeltaInTx(tx, {
      childId: redemption.childId,
      amount: redemption.tokenCostSnapshot,
      reasonType: "REWARD_REFUND",
      referenceId: redemption.id,
      note: `Refunded reward: ${redemption.rewardTitleSnapshot}`,
    });

    if (redemption.rewardId) {
      const reward = await tx.reward.findUnique({ where: { id: redemption.rewardId } });
      if (reward && reward.stock !== null) {
        await tx.reward.update({
          where: { id: reward.id },
          data: { stock: reward.stock + 1 },
        });
      }
    }

    return {
      redemption: updated,
      newTokenBalance: ledgerResult.child.tokenBalance,
    };
  });
}
