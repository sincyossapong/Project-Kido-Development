"use client";

import React, { useState } from "react";
import { Check, Lock, Sparkles, Star } from "lucide-react";
import { dict } from "@/i18n";
import type { SubjectRoadmapItem } from "@/modules/knowledge/service";
import { SubjectIcon, getSubjectColors } from "@/shared/ui/SubjectIcon";

export function ChildSkillsClient({
  roadmaps,
  initialSlug,
}: {
  roadmaps: SubjectRoadmapItem[];
  initialSlug?: string;
}) {
  const defaultSlug =
    roadmaps.find((r) => r.subject.slug === initialSlug)?.subject.slug ??
    roadmaps[0]?.subject.slug ??
    "math";

  const [selectedSlug, setSelectedSlug] = useState(defaultSlug);
  const active =
    roadmaps.find((r) => r.subject.slug === selectedSlug) ?? roadmaps[0];

  if (!active) return null;

  const colors = getSubjectColors(active.subject.colorToken);

  return (
    <>
      <header>
        <h1 style={{ fontSize: "1.4rem", fontWeight: 800 }}>{dict.skills.title}</h1>
        <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", marginTop: 3 }}>
          {dict.skills.subtitle}
        </p>
      </header>

      {/* Subject Selector Pills */}
      <div className="kido-pill-row" role="tablist" aria-label="Knowledge subjects">
        {roadmaps.map((item) => {
          const isSelected = item.subject.slug === active.subject.slug;
          const itemColors = getSubjectColors(item.subject.colorToken);
          return (
            <button
              key={item.subject.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className="kido-pill"
              onClick={() => setSelectedSlug(item.subject.slug)}
              style={
                isSelected
                  ? {
                      background: itemColors.accent,
                      borderColor: itemColors.accent,
                      color: "#fff",
                    }
                  : undefined
              }
            >
              <SubjectIcon icon={item.subject.icon} size={15} />
              {item.subject.name}
              <span style={{ opacity: 0.85, fontSize: "0.75rem" }}>
                Lv.{item.progress.currentLevel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Subject Mastery Hero Card */}
      <section
        className="kido-card"
        style={{
          background: colors.soft,
          borderColor: "transparent",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: colors.accent,
                color: "#fff",
                display: "grid",
                placeItems: "center",
              }}
            >
              <SubjectIcon icon={active.subject.icon} size={22} />
            </div>
            <div>
              <div style={{ fontSize: "0.76rem", fontWeight: 700, color: colors.accent }}>
                {active.subject.name} · Level {active.progress.currentLevel} of {active.subject.maxLevel}
              </div>
              <h2 style={{ fontSize: "1.12rem", fontWeight: 800 }}>
                {active.progress.currentDef.title}
              </h2>
            </div>
          </div>

          <span
            className="kido-badge tabular-nums"
            style={{ background: "#fff", color: colors.accent }}
          >
            <Sparkles size={13} />
            {active.progress.currentXp} XP
          </span>
        </div>

        <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
          {active.progress.currentDef.description}
        </p>

        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "0.78rem",
              fontWeight: 700,
              color: colors.accent,
              marginBottom: 6,
            }}
          >
            <span>
              {active.progress.isMaxLevel
                ? dict.skills.maxReached
                : `Next: Lv. ${active.progress.nextDef?.level} — ${active.progress.nextDef?.title}`}
            </span>
            <span className="tabular-nums">{active.progress.percentToNext}%</span>
          </div>
          <div className="kido-progress-track" style={{ background: "rgba(255,255,255,0.75)", height: 11 }}>
            <div
              className="kido-progress-fill"
              style={{
                width: `${active.progress.percentToNext}%`,
                background: colors.accent,
              }}
            />
          </div>
          {!active.progress.isMaxLevel && active.progress.nextDef ? (
            <div
              className="tabular-nums"
              style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: 6 }}
            >
              {active.progress.xpNeededForNext} more XP to unlock Level {active.progress.nextDef.level}
            </div>
          ) : null}
        </div>
      </section>

      {/* Full Level Scale Ladder (Grade 1 -> Grade 6) */}
      <section aria-label="Level scale ladder" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {active.levels.map((lvl) => {
          const isCurrent = lvl.status === "current";
          const isUnlocked = lvl.status === "unlocked";
          return (
            <div
              key={lvl.id}
              className="kido-card"
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                padding: 14,
                opacity: lvl.status === "locked" ? 0.72 : 1,
                borderColor: isCurrent ? colors.accent : "var(--border-subtle)",
                boxShadow: isCurrent ? "var(--shadow-md)" : "var(--shadow-xs)",
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 13,
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  background: isCurrent
                    ? colors.accent
                    : isUnlocked
                    ? "var(--status-success-soft)"
                    : "var(--bg-surface-muted)",
                  color: isCurrent
                    ? "#fff"
                    : isUnlocked
                    ? "var(--status-success)"
                    : "var(--text-muted)",
                }}
              >
                {isUnlocked ? (
                  <Check size={19} strokeWidth={2.6} />
                ) : isCurrent ? (
                  <Star size={18} fill="#fff" />
                ) : (
                  <Lock size={16} />
                )}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 800,
                      fontSize: "0.95rem",
                    }}
                  >
                    Level {lvl.level}: {lvl.title}
                  </span>
                  <span
                    className="kido-badge tabular-nums"
                    style={{
                      background: isCurrent ? colors.soft : "var(--bg-surface-muted)",
                      color: isCurrent ? colors.accent : "var(--text-secondary)",
                    }}
                  >
                    Grade {lvl.gradeHint} · {lvl.xpRequired} XP
                  </span>
                </div>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: 4 }}>
                  {lvl.description}
                </p>
              </div>
            </div>
          );
        })}

        {/* Future Extensibility Indicator */}
        <div
          style={{
            padding: "12px 14px",
            borderRadius: 14,
            border: "1px dashed var(--border-strong)",
            background: "var(--bg-surface-warm)",
            fontSize: "0.8rem",
            color: "var(--text-secondary)",
          }}
        >
          <strong>Future Scale Ready:</strong> {dict.skills.futureTeaser}
        </div>
      </section>
    </>
  );
}
