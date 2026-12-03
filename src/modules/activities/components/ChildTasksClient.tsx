"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, CheckCircle2, Clock, Coins, Sparkles } from "lucide-react";
import { ACTIVITY_TYPE_LIST } from "@/config/activity-types";
import { dict } from "@/i18n";
import type { ChildActivityDTO } from "@/modules/family/components/ChildDashboardClient";
import { apiFetch } from "@/shared/http/client";
import { ActivityTypeBadge } from "@/shared/ui/ActivityTypeBadge";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { EmptyState } from "@/shared/ui/EmptyState";
import { getSubjectColors } from "@/shared/ui/SubjectIcon";
import { Toast, type ToastState } from "@/shared/ui/Toast";

type StatusTab = "ASSIGNED" | "SUBMITTED" | "APPROVED";

export function ChildTasksClient({
  activities,
}: {
  activities: ChildActivityDTO[];
}) {
  const router = useRouter();
  const [statusTab, setStatusTab] = useState<StatusTab>("ASSIGNED");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [submitTarget, setSubmitTarget] = useState<ChildActivityDTO | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const counts = useMemo(
    () => ({
      ASSIGNED: activities.filter((a) => a.status === "ASSIGNED").length,
      SUBMITTED: activities.filter((a) => a.status === "SUBMITTED").length,
      APPROVED: activities.filter((a) => a.status === "APPROVED").length,
    }),
    [activities]
  );

  const visible = useMemo(() => {
    return activities.filter((a) => {
      if (a.status !== statusTab) return false;
      if (typeFilter !== "ALL" && a.type !== typeFilter) return false;
      return true;
    });
  }, [activities, statusTab, typeFilter]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!submitTarget) return;
    try {
      setBusy(true);
      await apiFetch(`/api/activities/${submitTarget.id}/submit`, {
        method: "POST",
        body: JSON.stringify({ submissionNote: note.trim() || null }),
      });
      setSubmitTarget(null);
      setNote("");
      setToast({
        type: "success",
        message: "Submitted! Parent will review and award your tokens.",
      });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not submit task",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Toast toast={toast} onClear={() => setToast(null)} />

      <header>
        <h1 style={{ fontSize: "1.4rem", fontWeight: 800 }}>{dict.tasks.title}</h1>
        <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", marginTop: 3 }}>
          Complete Homework, Exams, and Challenges to earn Tokens and Knowledge XP.
        </p>
      </header>

      {/* Status Segmented Tabs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 6,
          background: "var(--bg-surface-muted)",
          padding: 4,
          borderRadius: 15,
        }}
      >
        {(
          [
            { key: "ASSIGNED", label: `${dict.tasks.toDo} (${counts.ASSIGNED})` },
            { key: "SUBMITTED", label: `Waiting (${counts.SUBMITTED})` },
            { key: "APPROVED", label: `Done (${counts.APPROVED})` },
          ] as const
        ).map((tab) => {
          const active = statusTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusTab(tab.key)}
              style={{
                minHeight: 36,
                borderRadius: 12,
                border: "none",
                background: active ? "var(--bg-surface)" : "transparent",
                color: active ? "var(--text-primary)" : "var(--text-secondary)",
                fontFamily: "var(--font-display)",
                fontSize: "0.8rem",
                fontWeight: 800,
                boxShadow: active ? "var(--shadow-xs)" : "none",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Activity Type Filter Pills */}
      <div className="kido-pill-row">
        <button
          type="button"
          className={`kido-pill ${typeFilter === "ALL" ? "kido-pill-active" : ""}`}
          onClick={() => setTypeFilter("ALL")}
        >
          {dict.tasks.allTypes}
        </button>
        {ACTIVITY_TYPE_LIST.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`kido-pill ${typeFilter === t.key ? "kido-pill-active" : ""}`}
            onClick={() => setTypeFilter(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Activity List */}
      <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {visible.length === 0 ? (
          <EmptyState
            emoji={statusTab === "ASSIGNED" ? "🎯" : statusTab === "SUBMITTED" ? "⏳" : "🏆"}
            title={dict.tasks.emptyChild}
            description={
              statusTab === "ASSIGNED"
                ? "Try switching filters or check back when Mom or Dad adds a new mission."
                : statusTab === "SUBMITTED"
                ? "Tasks you mark finished will appear here while waiting for Parent approval."
                : "Approved tasks and earned rewards will be recorded here."
            }
          />
        ) : (
          visible.map((act) => (
            <article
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
                <h2 style={{ fontSize: "1rem", fontWeight: 800 }}>{act.title}</h2>
                {act.description ? (
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 4 }}>
                    {act.description}
                  </p>
                ) : null}
              </div>

              {act.submissionNote ? (
                <div
                  style={{
                    fontSize: "0.82rem",
                    padding: "8px 11px",
                    borderRadius: 10,
                    background: "var(--bg-surface-warm)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <strong>Your note:</strong> {act.submissionNote}
                </div>
              ) : null}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  flexWrap: "wrap",
                  paddingTop: 2,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600 }}>
                  {act.xpReward > 0 ? (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Sparkles size={13} color="var(--brand-primary)" /> +{act.xpReward} XP
                    </span>
                  ) : null}
                  {act.dueDate ? (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Calendar size={13} /> Due{" "}
                      {new Date(act.dueDate).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  ) : null}
                  {act.scoreLabel ? (
                    <span className="kido-badge" style={{ background: "var(--type-exam-soft)", color: "var(--type-exam)" }}>
                      Score: {act.scoreLabel}
                    </span>
                  ) : null}
                </div>

                {act.status === "ASSIGNED" ? (
                  <button
                    type="button"
                    id={`submit-activity-${act.id}`}
                    className="kido-btn kido-btn-primary kido-btn-sm"
                    onClick={() => {
                      setSubmitTarget(act);
                      setNote("");
                    }}
                  >
                    <CheckCircle2 size={15} />
                    {dict.tasks.markDone}
                  </button>
                ) : act.status === "SUBMITTED" ? (
                  <span
                    className="kido-badge"
                    style={{
                      background: "var(--status-warning-soft)",
                      color: "var(--token-gold-deep)",
                    }}
                  >
                    <Clock size={13} />
                    {dict.tasks.waitingApproval}
                  </span>
                ) : (
                  <span
                    className="kido-badge"
                    style={{
                      background: "var(--status-success-soft)",
                      color: "var(--status-success)",
                    }}
                  >
                    <CheckCircle2 size={13} />
                    {dict.tasks.completed}
                  </span>
                )}
              </div>
            </article>
          ))
        )}
      </section>

      <BottomSheet
        open={Boolean(submitTarget)}
        onClose={() => setSubmitTarget(null)}
        title="Finish Mission"
      >
        {submitTarget ? (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ padding: 14, borderRadius: 14, background: "var(--bg-surface-warm)" }}>
              <div style={{ fontWeight: 800, fontFamily: "var(--font-display)" }}>
                {submitTarget.title}
              </div>
              <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: 4 }}>
                When Parent approves: <strong>+{submitTarget.tokenReward} Tokens</strong>
                {submitTarget.xpReward > 0 ? ` and +${submitTarget.xpReward} XP` : ""}
              </div>
            </div>

            <div className="kido-field">
              <label className="kido-label" htmlFor="child-task-note">
                Tell Mom or Dad what you completed (optional)
              </label>
              <textarea
                id="child-task-note"
                className="kido-textarea"
                placeholder="e.g., Done! Checked all my answers."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <button
              type="submit"
              id="confirm-submit-activity-btn"
              className="kido-btn kido-btn-primary kido-btn-full"
              disabled={busy}
            >
              {busy ? "Sending..." : "Send for Parent Approval"}
            </button>
          </form>
        ) : null}
      </BottomSheet>
    </>
  );
}
