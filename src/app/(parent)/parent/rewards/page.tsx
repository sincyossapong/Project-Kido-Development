import React from "react";
import { redirect } from "next/navigation";
import { ParentRewardsClient } from "@/modules/rewards/components/ParentRewardsClient";
import { listRewards } from "@/modules/rewards/service";
import { getSession } from "@/shared/auth/session";

export const dynamic = "force-dynamic";

export default async function ParentRewardsPage() {
  const session = await getSession();
  if (!session || session.role !== "PARENT") {
    redirect("/");
  }

  const rewards = await listRewards(session.familyId);
  return <ParentRewardsClient rewards={rewards} />;
}
