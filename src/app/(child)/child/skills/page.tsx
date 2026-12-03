import React from "react";
import { redirect } from "next/navigation";
import { ChildSkillsClient } from "@/modules/knowledge/components/ChildSkillsClient";
import { getChildKnowledgeRoadmaps } from "@/modules/knowledge/service";
import { getSession } from "@/shared/auth/session";

export const dynamic = "force-dynamic";

export default async function ChildSkillsPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "CHILD" || !session.childId) {
    redirect("/");
  }

  const [{ subject }, roadmaps] = await Promise.all([
    searchParams,
    getChildKnowledgeRoadmaps(session.childId),
  ]);

  return <ChildSkillsClient roadmaps={roadmaps} initialSlug={subject} />;
}
