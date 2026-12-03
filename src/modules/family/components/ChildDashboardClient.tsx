"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Coins,
  History,
  Sparkles,
} from "lucide-react";
import { dict } from "@/i18n";
import type { SubjectRoadmapItem } from "@/modules/knowledge/service";
import {
  TokenHistorySheet,
  type LedgerItemDTO,
} from "@/modules/ledger/components/TokenHistorySheet";
import { apiFetch } from "@/shared/http/client";
import { ActivityTypeBadge } from "@/shared/ui/ActivityTypeBadge";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { EmptyState } from "@/shared/ui/EmptyState";
import { SubjectIcon, getSubjectColors } from "@/shared/ui/SubjectIcon";
import { Toast, type ToastState } from "@/shared/ui/Toast";

export interface ChildActivityDTO {
  id: string;
  type: string;
  title: string;
  description: string | null;
  tokenReward: number;
  xpReward: number;
  status: string;
  dueDate: string | null;
  submissionNote: string | null;
  scoreLabel: string | null;
  subject: {
    id: string;
    slug: string;
    name: string;
    icon: string;
    colorToken: string;
  } | null;
}

export function ChildDashboardClient({
  child,
  roadmaps,
  activities,
  transactions,
  pendingRedemptionsCount,
}: {
  child: { id: string; name: string; grade: number; tokenBalance: number };
  roadmaps: SubjectRoadmapItem[];
  activities: ChildActivityDTO[];
  transactions: LedgerItemDTO[];
  pendingRedemptionsCount: number;
}) {
  const router = useRouter();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [submitTarget, setSubmitTarget] = useState<ChildActivityDTO | null>(null);
  const [submissionNote, setSubmissionNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const todoActivities = activities.filter((a) => a.status === "ASSIGNED");
  const waitingActivities = activities.filter((a) => a.status === "SUBMITTED");
  const completedCount = activities.filter((a) => a.status === "APPROVED").length;

  async function handleConfirmSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!submitTarget) return;
    try {
      setSubmitting(true);
      await apiFetch(`/api/activities/${submitTarget.id}/submit`, {
        method: "POST",
        body: JSON.stringify({ submissionNote: submissionNote.trim() || null }),
      });
      setSubmitTarget(null);
      setSubmissionNote("");
      setToast({
        type: "success",
        message: "Nice work! Sent to Mom & Dad for approval.",
      });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not submit task",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Toast toast={toast} onClear={() => setToast(null)} />

      {/* Hero Personal Status & Token Wallet */}
      <section
        className="kido-card"
        style={{
          background:
            "linear-gradient(135deg, hsl(168, 66%, 32%) 0%, hsl(172, 62%, 25%) 100%)",
          color: "#fff",
          border: "none",
          padding: 20,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <p style={{ fontSize: "0.84rem", opacity: 0.88, fontWeight: 600 }}>
              {dict.childHome.greeting(child.name)} · {dict.app.gradeLabel(child.grade)}
            </p>
            <h1
              className="tabular-nums"
              style={{
                color: "#fff",
                fontSize: "2.15rem",
                fontWeight: 800,
                marginTop: 4,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Coins size={26} color="#F7C948" />
              {child.tokenBalance}
            </h1>
            <p style={{ fontSize: "0.8rem", opacity: 0.85, marginTop: 2 }}>
              {dict.childHome.walletTitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="kido-btn kido-btn-sm"
            style={{
              background: "rgba(255, 255, 255, 0.16)",
              color: "#fff",
              borderColor: "rgba(255, 255, 255, 0.24)",
            }}
          >
            <History size={15} />
            {dict.childHome.viewHistory}
          </button>
        </div>

        {/* Compact Status Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 8,
            marginTop: 18,
            paddingTop: 14,
            borderTop: "1px solid rgba(255, 255, 255, 0.16)",
          }}
        >
          <div>
            <div className="tabular-nums" style={{ fontFamily: "var(--font-display)", fontSize: "1.12rem", fontWeight: 800 }}>
              {todoActivities.length}
            </div>
            <div style={{ fontSize: "0.73rem", opacity: 0.84 }}>To Do</div>
          </div>
          <div>
            <div className="tabular-nums" style={{ fontFamily: "var(--font-display)", fontSize: "1.12rem", fontWeight: 800 }}>
              {completedCount}
            </div>
            <div style={{ fontSize: "0.73rem", opacity: 0.84 }}>Completed</div>
          </div>
          <div>
            <div className="tabular-nums" style={{ fontFamily: "var(--font-display)", fontSize: "1.12rem", fontWeight: 800 }}>
              {pendingRedemptionsCount}
            </div>
            <div style={{ fontSize: "0.73rem", opacity: 0.84 }}>Shop Pending</div>
          </div>
        </div>
      </section>

      {waitingActivities.length > 0 ? (
        <Link
          href="/child/tasks"
          className="kido-card"
          style={{
            background: "var(--status-warning-soft)",
            borderColor: "hsl(40, 80%, 82%)",
            padding: "12px 14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <Clock size={17} color="var(--token-gold-deep)" />
            <span style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--token-gold-deep)" }}>
              {dict.childHome.waitingApprovalCount(waitingActivities.length)}
            </span>
          </div>
          <ChevronRight size={17} color="var(--token-gold-deep)" />
        </Link>
      ) : null}

      {/* Major Knowledge Level Overview */}
      <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="kido-section-head">
          <h2 className="kido-section-title">{dict.childHome.knowledgeTitle}</h2>
          <Link href="/child/skills" className="kido-section-link">
            {dict.childHome.seeRoadmap} <ChevronRight size={15} />
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
          {roadmaps.map((item) => {
            const colors = getSubjectColors(item.subject.colorToken);
            return (
              <Link
                key={item.subject.id}
                href={`/child/skills?subject=${item.subject.slug}`}
                className="kido-card kido-card-interactive"
                style={{
                  padding: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 11,
                      background: colors.soft,
                      color: colors.accent,
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <SubjectIcon icon={item.subject.icon} size={17} />
                  </div>
                  <span
                    className="kido-badge tabular-nums"
                    style={{ background: colors.soft, color: colors.accent }}
                  >
                    Lv. {item.progress.currentLevel}/{item.subject.maxLevel}
                  </span>
                </div>

                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.94rem" }}>
                    {item.subject.name}
                  </div>
                  <div
                    style={{
                      fontSize: "0.76rem",
                      color: "var(--text-secondary)",
                      marginTop: 2,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      minHeight: 34,
                    }}
                  >
                    {item.progress.currentDef.title}
                  </div>
                </div>

                <div>
                  <div className="kido-progress-track">
                    <div
                      className="kido-progress-fill"
                      style={{
                        width: `${item.progress.percentToNext}%`,
                        background: colors.accent,
                      }}
                    />
                  </div>
                  <div
                    className="tabular-nums"
                    style={{
                      fontSize: "0.71rem",
                      color: "var(--text-muted)",
                      marginTop: 5,
                      fontWeight: 600,
                    }}
                  >
                    {item.progress.isMaxLevel
                      ? "Grade 1–6 Complete!"
                      : `${item.progress.xpNeededForNext} XP to Lv. ${item.progress.nextDef?.level}`}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Up Next Tasks */}
      <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="kido-section-head">
          <h2 className="kido-section-title">{dict.childHome.upNextTitle}</h2>
          <Link href="/child/tasks" className="kido-section-link">
            See all <ChevronRight size={15} />
          </Link>
        </div>

        {todoActivities.length === 0 ? (
          <EmptyState
            emoji="🌟"
            title="All caught up!"
            description={dict.childHome.allCaughtUp}
          />
        ) : (
          todoActivities.slice(0, 3).map((act) => (
            <div
              key={act.id}
              className="kido-card"
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <ActivityTypeBadge type={act.type} />
                  {act.subject ? (
                    <span
                      className="kido-badge"
                      style={{
                        background: getSubjectColors(act.subject.colorToken).soft,
                        color: getSubjectColors(act.subject.colorToken).accent,
                      }}
                    >
                      {act.subject.name}
                    </span>
                  ) : null}
                </div>
                <span className="kido-token-pill">
                  <Coins size={13} /> +{act.tokenReward}
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: "0.98rem", fontWeight: 800 }}>{act.title}</h3>
                {act.description ? (
                  <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: 3 }}>
                    {act.description}
                  </p>
                ) : null}
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600 }}>
                  {act.xpReward > 0 ? (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Sparkles size={13} color="var(--brand-primary)" /> +{act.xpReward} XP
                    </span>
                  ) : (
                    "Bonus quest"
                  )}
                </span>
                <button
                  type="button"
                  className="kido-btn kido-btn-primary kido-btn-sm"
                  onClick={() => {
                    setSubmitTarget(act);
                    setSubmissionNote("");
                  }}
                >
                  <CheckCircle2 size={15} />
                  {dict.tasks.markDone}
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      <TokenHistorySheet
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        transactions={transactions}
      />

      <BottomSheet
        open={Boolean(submitTarget)}
        onClose={() => setSubmitTarget(null)}
        title="Mark Task Finished"
      >
        {submitTarget ? (
          <form onSubmit={handleConfirmSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                padding: 14,
                borderRadius: 14,
                background: "var(--bg-surface-warm)",
              }}
            >
              <div style={{ fontWeight: 800, fontFamily: "var(--font-display)" }}>
                {submitTarget.title}
              </div>
              <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: 4 }}>
                Reward after Parent approval: <strong>+{submitTarget.tokenReward} Tokens</strong>
                {submitTarget.xpReward > 0 ? ` & +${submitTarget.xpReward} XP` : ""}
              </div>
            </div>

            <div className="kido-field">
              <label className="kido-label" htmlFor="dashboard-submit-note">
                Optional note for Mom or Dad
              </label>
              <textarea
                id="dashboard-submit-note"
                className="kido-textarea"
                placeholder="e.g., Finished all 10 problems on page 14!"
                value={submissionNote}
                onChange={(e) => setSubmissionNote(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="kido-btn kido-btn-primary kido-btn-full"
              disabled={submitting}
            >
              {submitting ? "Sending..." : "Send for Parent Approval"}
            </button>
          </form>
        ) : null}
      </BottomSheet>
    </>
  );
}
