import React from "react";
import { ACTIVITY_TYPES, type ActivityTypeKey } from "@/config/activity-types";
import { Award, BookCheck, Flame } from "lucide-react";

export function ActivityTypeBadge({ type }: { type: string }) {
  const cfg = ACTIVITY_TYPES[type as ActivityTypeKey] ?? {
    label: type,
    colorVar: "var(--brand-primary)",
    softBgVar: "var(--brand-primary-soft)",
  };

  const Icon =
    type === "EXAM" ? Award : type === "CHALLENGE" ? Flame : BookCheck;

  return (
    <span
      className="kido-badge"
      style={{
        background: cfg.softBgVar,
        color: cfg.colorVar,
      }}
    >
      <Icon size={13} />
      {cfg.label}
    </span>
  );
}
