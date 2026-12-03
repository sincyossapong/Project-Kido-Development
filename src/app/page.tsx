import React from "react";
import { getFamilyProfiles } from "@/modules/family/service";
import { ProfileSwitcherClient } from "@/modules/family/components/ProfileSwitcherClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { family, children } = await getFamilyProfiles();

  return (
    <ProfileSwitcherClient
      familyId={family.id}
      familyName={family.name}
      childrenProfiles={children}
    />
  );
}
