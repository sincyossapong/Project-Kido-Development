import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeftRight, Coins } from "lucide-react";
import { getAvatar } from "@/config/avatars";
import { dict } from "@/i18n";
import { getSession } from "@/shared/auth/session";
import { getPrisma } from "@/shared/db/prisma";
import { BottomNav } from "@/shared/ui/BottomNav";

export const dynamic = "force-dynamic";

export default async function ChildLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== "CHILD" || !session.childId) {
    redirect("/");
  }

  const child = await getPrisma().child.findUnique({
    where: { id: session.childId },
    select: { id: true, name: true, grade: true, avatarKey: true, tokenBalance: true },
  });

  if (!child) {
    redirect("/");
  }

  const avatar = getAvatar(child.avatarKey);

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: "rgba(250, 247, 242, 0.92)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--border-subtle)",
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: avatar.bg,
              display: "grid",
              placeItems: "center",
              fontSize: "1.25rem",
              flexShrink: 0,
            }}
          >
            {avatar.emoji}
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: "0.98rem",
                lineHeight: 1.15,
              }}
            >
              {child.name}
            </div>
            <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)", fontWeight: 600 }}>
              {dict.app.gradeLabel(child.grade)}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="kido-token-pill" id="header-token-balance">
            <Coins size={14} />
            {child.tokenBalance}
          </span>
          <Link
            href="/"
            aria-label="Switch profile"
            className="kido-btn kido-btn-secondary kido-btn-sm"
            style={{ padding: "0 10px" }}
          >
            <ArrowLeftRight size={14} />
          </Link>
        </div>
      </header>

      <main className="kido-main">{children}</main>
      <BottomNav mode="child" />
    </>
  );
}
