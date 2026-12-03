import React from "react";
import { redirect } from "next/navigation";
import { ParentTasksClient } from "@/modules/activities/components/ParentTasksClient";
import { listActivities } from "@/modules/activities/service";
import { listSubjectsWithLevels } from "@/modules/knowledge/service";
import { getSession } from "@/shared/auth/session";
import { getPrisma } from "@/shared/db/prisma";

export const dynamic = "force-dynamic";

export default async function ParentTasksPage() {
  const session = await getSession();
  if (!session || session.role !== "PARENT") {
    redirect("/");
  }

  const [childrenList, subjects, activities] = await Promise.all([
    getPrisma().child.findMany({
      where: { familyId: session.familyId },
      orderBy: [{ grade: "asc" }, { name: "asc" }],
      select: { id: true, name: true, avatarKey: true, grade: true },
    }),
    listSubjectsWithLevels(),
    listActivities({ familyId: session.familyId }),
  ]);

  return (
    <ParentTasksClient
      childrenList={childrenList}
      subjects={subjects.map((s) => ({ id: s.id, slug: s.slug, name: s.name }))}
      activities={activities.map((a) => ({
        id: a.id,
        type: a.type,
        title: a.title,
        description: a.description,
        tokenReward: a.tokenReward,
        xpReward: a.xpReward,
        status: a.status,
        dueDate: a.dueDate ? a.dueDate.toISOString() : null,
        child: a.child,
        subject: a.subject
          ? { id: a.subject.id, name: a.subject.name, colorToken: a.subject.colorToken }
          : null,
      }))}
    />
  );
}
