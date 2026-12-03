import React from "react";
import { redirect } from "next/navigation";
import { ParentFamilyClient } from "@/modules/family/components/ParentFamilyClient";
import { listSubjectsWithLevels } from "@/modules/knowledge/service";
import { getSession } from "@/shared/auth/session";
import { getPrisma } from "@/shared/db/prisma";

export const dynamic = "force-dynamic";

export default async function ParentFamilyPage() {
  const session = await getSession();
  if (!session || session.role !== "PARENT") {
    redirect("/");
  }

  const [childrenRows, subjects] = await Promise.all([
    getPrisma().child.findMany({
      where: { familyId: session.familyId },
      orderBy: [{ grade: "asc" }, { name: "asc" }],
      include: {
        progress: true,
      },
    }),
    listSubjectsWithLevels(),
  ]);

  const childrenList = childrenRows.map((c) => {
    const progressBySubject = new Map(c.progress.map((p) => [p.subjectId, p]));
    return {
      id: c.id,
      name: c.name,
      avatarKey: c.avatarKey,
      grade: c.grade,
      tokenBalance: c.tokenBalance,
      progress: subjects.map((s) => ({
        subjectId: s.id,
        subjectName: s.name,
        currentLevel: progressBySubject.get(s.id)?.currentLevel ?? 1,
        maxLevel: s.maxLevel,
      })),
    };
  });

  return (
    <ParentFamilyClient
      childrenList={childrenList}
      subjects={subjects.map((s) => ({
        id: s.id,
        name: s.name,
        levels: s.levels.map((l) => ({ level: l.level, title: l.title })),
      }))}
    />
  );
}
