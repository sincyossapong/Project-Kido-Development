import React from "react";
import { redirect } from "next/navigation";
import { listActivities } from "@/modules/activities/service";
import { ChildDashboardClient } from "@/modules/family/components/ChildDashboardClient";
import { getChildKnowledgeRoadmaps } from "@/modules/knowledge/service";
import { listChildTransactions } from "@/modules/ledger/service";
import { listRedemptions } from "@/modules/rewards/service";
import { getSession } from "@/shared/auth/session";
import { getPrisma } from "@/shared/db/prisma";

export const dynamic = "force-dynamic";

export default async function ChildHomePage() {
  const session = await getSession();
  if (!session || session.role !== "CHILD" || !session.childId) {
    redirect("/");
  }

  const [child, roadmaps, activities, transactions, pendingRedemptions] =
    await Promise.all([
      getPrisma().child.findUnique({
        where: { id: session.childId },
        select: { id: true, name: true, grade: true, tokenBalance: true },
      }),
      getChildKnowledgeRoadmaps(session.childId),
      listActivities({ familyId: session.familyId, childId: session.childId }),
      listChildTransactions(session.childId, 20),
      listRedemptions({
        familyId: session.familyId,
        childId: session.childId,
        status: "PENDING",
      }),
    ]);

  if (!child) redirect("/");

  return (
    <ChildDashboardClient
      child={child}
      roadmaps={roadmaps}
      activities={activities.map((a) => ({
        id: a.id,
        type: a.type,
        title: a.title,
        description: a.description,
        tokenReward: a.tokenReward,
        xpReward: a.xpReward,
        status: a.status,
        dueDate: a.dueDate ? a.dueDate.toISOString() : null,
        submissionNote: a.submissionNote,
        scoreLabel: a.scoreLabel,
        subject: a.subject,
      }))}
      transactions={transactions.map((t) => ({
        id: t.id,
        amount: t.amount,
        balanceAfter: t.balanceAfter,
        reasonType: t.reasonType,
        note: t.note,
        createdAt: t.createdAt.toISOString(),
      }))}
      pendingRedemptionsCount={pendingRedemptions.length}
    />
  );
}
