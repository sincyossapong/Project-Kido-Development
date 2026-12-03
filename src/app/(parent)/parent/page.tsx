import React from "react";
import { redirect } from "next/navigation";
import { listActivities } from "@/modules/activities/service";
import { ParentApprovalsClient } from "@/modules/rewards/components/ParentApprovalsClient";
import { listRedemptions } from "@/modules/rewards/service";
import { getSession } from "@/shared/auth/session";

export const dynamic = "force-dynamic";

export default async function ParentApprovalsPage() {
  const session = await getSession();
  if (!session || session.role !== "PARENT") {
    redirect("/");
  }

  const [pendingRedemptions, pendingActivities] = await Promise.all([
    listRedemptions({ familyId: session.familyId, status: "PENDING" }),
    listActivities({ familyId: session.familyId, status: "SUBMITTED" }),
  ]);

  return (
    <ParentApprovalsClient
      pendingRedemptions={pendingRedemptions.map((r) => ({
        id: r.id,
        rewardTitleSnapshot: r.rewardTitleSnapshot,
        rewardIconSnapshot: r.rewardIconSnapshot,
        tokenCostSnapshot: r.tokenCostSnapshot,
        status: r.status,
        requestedAt: r.requestedAt.toISOString(),
        child: r.child,
      }))}
      pendingActivities={pendingActivities.map((a) => ({
        id: a.id,
        type: a.type,
        title: a.title,
        description: a.description,
        tokenReward: a.tokenReward,
        xpReward: a.xpReward,
        submissionNote: a.submissionNote,
        submittedAt: a.submittedAt ? a.submittedAt.toISOString() : null,
        child: a.child,
        subject: a.subject
          ? {
              id: a.subject.id,
              name: a.subject.name,
              colorToken: a.subject.colorToken,
            }
          : null,
      }))}
    />
  );
}
