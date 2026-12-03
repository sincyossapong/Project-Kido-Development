import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeftRight, ShieldCheck } from "lucide-react";
import { getSession } from "@/shared/auth/session";
import { getPrisma } from "@/shared/db/prisma";
import { BottomNav } from "@/shared/ui/BottomNav";

export const dynamic = "force-dynamic";

export default async function ParentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== "PARENT") {
    redirect("/");
  }

  const db = getPrisma();
  const [family, pendingRedemptions, pendingActivities] = await Promise.all([
    db.family.findUnique({
      where: { id: session.familyId },
      select: { name: true },
    }),
    db.rewardRedemption.count({
      where: { familyId: session.familyId, status: "PENDING" },
    }),
    db.activity.count({
      where: { familyId: session.familyId, status: "SUBMITTED" },
    }),
  ]);

  if (!family) redirect("/");

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: "rgba(250, 247, 242, 0.94)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--border-subtle)",
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 11,
              background: "var(--parent-accent)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
            }}
          >
            <ShieldCheck size={19} />
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.96rem" }}>
              Parent Console
            </div>
            <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)", fontWeight: 600 }}>
              {family.name}
            </div>
          </div>
        </div>

        <Link
          href="/"
          className="kido-btn kido-btn-secondary kido-btn-sm"
          style={{ gap: 6 }}
        >
          <ArrowLeftRight size={14} />
          Switch
        </Link>
      </header>

      <main className="kido-main">{children}</main>
      <BottomNav
        mode="parent"
        pendingApprovalsCount={pendingRedemptions + pendingActivities}
      />
    </>
  );
}
