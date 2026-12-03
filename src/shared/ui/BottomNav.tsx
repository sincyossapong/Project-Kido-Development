"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckSquare,
  Gift,
  GraduationCap,
  Home,
  Inbox,
  ListChecks,
  ShoppingBag,
  Users,
} from "lucide-react";
import { dict } from "@/i18n";

interface BottomNavProps {
  mode: "child" | "parent";
  pendingApprovalsCount?: number;
}

export function BottomNav({ mode, pendingApprovalsCount = 0 }: BottomNavProps) {
  const pathname = usePathname();

  const items =
    mode === "child"
      ? [
          { href: "/child", label: dict.childNav.home, icon: Home, exact: true },
          { href: "/child/tasks", label: dict.childNav.tasks, icon: CheckSquare, exact: false },
          { href: "/child/skills", label: dict.childNav.skills, icon: GraduationCap, exact: false },
          { href: "/child/shop", label: dict.childNav.shop, icon: ShoppingBag, exact: false },
        ]
      : [
          {
            href: "/parent",
            label: dict.parentNav.approvals,
            icon: Inbox,
            exact: true,
            badge: pendingApprovalsCount,
          },
          { href: "/parent/tasks", label: dict.parentNav.tasks, icon: ListChecks, exact: false },
          { href: "/parent/rewards", label: dict.parentNav.rewards, icon: Gift, exact: false },
          { href: "/parent/family", label: dict.parentNav.family, icon: Users, exact: false },
        ];

  return (
    <nav className="kido-bottom-nav" aria-label="Main navigation">
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`kido-nav-item ${
              active
                ? mode === "child"
                  ? "kido-nav-item-active-child"
                  : "kido-nav-item-active-parent"
                : ""
            }`}
          >
            <Icon size={21} strokeWidth={active ? 2.4 : 2} />
            <span>{item.label}</span>
            {"badge" in item && typeof item.badge === "number" && item.badge > 0 ? (
              <span className="kido-nav-badge">{item.badge > 99 ? "99+" : item.badge}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
