import React from "react";
import { redirect } from "next/navigation";
import { ChildShopClient } from "@/modules/rewards/components/ChildShopClient";
import { listRedemptions, listRewards } from "@/modules/rewards/service";
import { getSession } from "@/shared/auth/session";
import { getPrisma } from "@/shared/db/prisma";

export const dynamic = "force-dynamic";

export default async function ChildShopPage() {
  const session = await getSession();
  if (!session || session.role !== "CHILD" || !session.childId) {
    redirect("/");
  }

  const [child, rewards, redemptions] = await Promise.all([
    getPrisma().child.findUnique({
      where: { id: session.childId },
      select: { tokenBalance: true },
    }),
    listRewards(session.familyId, { onlyActive: true }),
    listRedemptions({ familyId: session.familyId, childId: session.childId }),
  ]);

  if (!child) redirect("/");

  return (
    <ChildShopClient
      tokenBalance={child.tokenBalance}
      rewards={rewards}
      redemptions={redemptions.map((r) => ({
        id: r.id,
        rewardTitleSnapshot: r.rewardTitleSnapshot,
        rewardIconSnapshot: r.rewardIconSnapshot,
        tokenCostSnapshot: r.tokenCostSnapshot,
        status: r.status,
        parentNote: r.parentNote,
        requestedAt: r.requestedAt.toISOString(),
        reviewedAt: r.reviewedAt ? r.reviewedAt.toISOString() : null,
      }))}
    />
  );
}
