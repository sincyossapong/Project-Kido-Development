import type { Prisma, PrismaClient } from "@prisma/client";
import { getPrisma } from "@/shared/db/prisma";
import { AppError, notFound } from "@/shared/http/errors";

export type TokenReasonType =
  | "ACTIVITY_REWARD"
  | "REWARD_PURCHASE"
  | "REWARD_REFUND"
  | "PARENT_ADJUSTMENT";

export interface ApplyTokenDeltaParams {
  childId: string;
  amount: number;
  reasonType: TokenReasonType;
  note: string;
  referenceId?: string;
  allowNegativeBalance?: boolean;
}

/**
 * Atomically updates a child's tokenBalance and inserts an immutable ledger record.
 * Always call inside a prisma.$transaction() to keep wallet and ledger strictly consistent.
 */
export async function applyTokenDeltaInTx(
  tx: Prisma.TransactionClient,
  params: ApplyTokenDeltaParams
) {
  const child = await tx.child.findUnique({ where: { id: params.childId } });
  if (!child) {
    throw notFound("Child profile not found.");
  }

  const nextBalance = child.tokenBalance + params.amount;
  if (!params.allowNegativeBalance && nextBalance < 0) {
    throw new AppError(
      `Not enough tokens. Balance is ${child.tokenBalance}, need ${Math.abs(params.amount)}.`,
      409,
      "INSUFFICIENT_TOKENS"
    );
  }

  const updatedChild = await tx.child.update({
    where: { id: child.id },
    data: { tokenBalance: Math.max(0, nextBalance) },
  });

  const transaction = await tx.tokenTransaction.create({
    data: {
      childId: child.id,
      amount: params.amount,
      balanceAfter: updatedChild.tokenBalance,
      reasonType: params.reasonType,
      referenceId: params.referenceId,
      note: params.note,
    },
  });

  return { child: updatedChild, transaction };
}

export async function listChildTransactions(
  childId: string,
  limit = 25,
  db: PrismaClient = getPrisma()
) {
  return db.tokenTransaction.findMany({
    where: { childId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function listFamilyTransactions(
  familyId: string,
  limit = 30,
  db: PrismaClient = getPrisma()
) {
  return db.tokenTransaction.findMany({
    where: { child: { familyId } },
    include: {
      child: {
        select: { id: true, name: true, avatarKey: true, grade: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
