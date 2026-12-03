import React from "react";
import { redirect } from "next/navigation";
import { ChildTasksClient } from "@/modules/activities/components/ChildTasksClient";
import { listActivities } from "@/modules/activities/service";
import { getSession } from "@/shared/auth/session";

export const dynamic = "force-dynamic";

export default async function ChildTasksPage() {
  const session = await getSession();
  if (!session || session.role !== "CHILD" || !session.childId) {
    redirect("/");
  }

  const activities = await listActivities({
    familyId: session.familyId,
    childId: session.childId,
  });

  return (
    <ChildTasksClient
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
    />
  );
}
