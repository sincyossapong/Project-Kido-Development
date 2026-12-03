"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Coins,
  Gift,
  RotateCcw,
  Sparkles,
  Undo2,
} from "lucide-react";
import { getAvatar, getRewardIcon } from "@/config/avatars";
import { dict } from "@/i18n";
import { apiFetch } from "@/shared/http/client";
import { ActivityTypeBadge } from "@/shared/ui/ActivityTypeBadge";
import { EmptyState } from "@/shared/ui/EmptyState";
import { getSubjectColors } from "@/shared/ui/SubjectIcon";
import { Toast, type ToastState } from "@/shared/ui/Toast";

export interface ParentPendingRedemptionDTO {
  id: string;
  rewardTitleSnapshot: string;
  rewardIconSnapshot: string;
  tokenCostSnapshot: number;
  status: string;
  requestedAt: string;
  child: {
    id: string;
    name: string;
    avatarKey: string;
    grade: number;
  };
}

export interface ParentPendingActivityDTO {
  id: string;
  type: string;
  title: string;
  description: string | null;
  tokenReward: number;
  xpReward: number;
  submissionNote: string | null;
  submittedAt: string | null;
  child: {
    id: string;
    name: string;
    avatarKey: string;
    grade: number;
  };
  subject: {
    id: string;
    name: string;
    colorToken: string;
  } | null;
}

export function ParentApprovalsClient({
  pendingRedemptions,
  pendingActivities,
}: {
  pendingRedemptions: ParentPendingRedemptionDTO[];
  pendingActivities: ParentPendingActivityDTO[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<ToastState | null>(null);

  const totalPending = pendingRedemptions.length + pendingActivities.length;

  async function handleApproveRedemption(id: string, title: string) {
    try {
      setBusyId(id);
      await apiFetch(`/api/rewards/redemptions/${id}/approve`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      setToast({ type: "success", message: `Approved reward: ${title}` });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not approve exchange",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeclineRedemption(id: string, cost: number) {
    try {
      setBusyId(id);
      await apiFetch(`/api/rewards/redemptions/${id}/decline`, {
        method: "POST",
        body: JSON.stringify({ parentNote: "Declined by parent" }),
      });
      setToast({
        type: "success",
        message: `Exchange declined. ${cost} tokens automatically refunded.`,
      });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not decline exchange",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleApproveActivity(act: ParentPendingActivityDTO) {
    try {
      setBusyId(act.id);
      const res = await apiFetch<{
        newTokenBalance: number;
        knowledgeUpdate: {
          subjectName: string;
          leveledUp: boolean;
          newLevel: number;
        } | null;
      }>(`/api/activities/${act.id}/approve`, {
        method: "POST",
        body: JSON.stringify({ scoreLabel: scores[act.id]?.trim() || null }),
      });

      const levelMsg = res.knowledgeUpdate?.leveledUp
        ? ` 🎉 ${act.child.name} leveled up to ${res.knowledgeUpdate.subjectName} Lv.${res.knowledgeUpdate.newLevel}!`
        : "";
      setToast({
        type: "success",
        message: `Approved! +${act.tokenReward} tokens awarded.${levelMsg}`,
      });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not approve task",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleReturnActivity(id: string) {
    try {
      setBusyId(id);
      await apiFetch(`/api/activities/${id}/return`, { method: "POST" });
      setToast({ type: "success", message: "Sent back to child's To Do list." });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not return task",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <Toast toast={toast} onClear={() => setToast(null)} />

      <header>
        <h1 style={{ fontSize: "1.4rem", fontWeight: 800 }}>{dict.approvals.title}</h1>
        <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", marginTop: 3 }}>
          {dict.approvals.subtitle}
        </p>
      </header>

      {/* Summary Strip */}
      <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div className="kido-card" style={{ padding: 14 }}>
          <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", fontWeight: 700 }}>
            Reward Exchanges
          </div>
          <div
            className="tabular-nums"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.55rem",
              fontWeight: 800,
              color:
                pendingRedemptions.length > 0
                  ? "var(--token-gold-deep)"
                  : "var(--text-primary)",
              marginTop: 2,
            }}
          >
            {pendingRedemptions.length}
          </div>
        </div>
        <div className="kido-card" style={{ padding: 14 }}>
          <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", fontWeight: 700 }}>
            Submitted Tasks
          </div>
          <div
            className="tabular-nums"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.55rem",
              fontWeight: 800,
              color:
                pendingActivities.length > 0
                  ? "var(--parent-accent)"
                  : "var(--text-primary)",
              marginTop: 2,
            }}
          >
            {pendingActivities.length}
          </div>
        </div>
      </section>

      {totalPending === 0 ? (
        <EmptyState
          emoji="✅"
          title={dict.approvals.allClearTitle}
          description={dict.approvals.allClearDesc}
        />
      ) : null}

      {/* Pending Reward Exchanges Queue */}
      {pendingRedemptions.length > 0 ? (
        <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 className="kido-section-title" style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <Gift size={18} color="var(--token-gold-deep)" />
            {dict.approvals.rewardQueueTitle} ({pendingRedemptions.length})
          </h2>

          {pendingRedemptions.map((req) => {
            const avatar = getAvatar(req.child.avatarKey);
            const icon = getRewardIcon(req.rewardIconSnapshot);
            const isBusy = busyId === req.id;

            return (
              <article
                key={req.id}
                className="kido-card"
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: "1.2rem" }}>{avatar.emoji}</span>
                    <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.92rem" }}>
                      {req.child.name}
                    </span>
                    <span
                      className="kido-badge"
                      style={{ background: "var(--bg-surface-muted)", color: "var(--text-secondary)" }}
                    >
                      Grade {req.child.grade}
                    </span>
                  </div>
                  <span className="kido-token-pill">
                    <Coins size={13} /> {req.tokenCostSnapshot}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: 12,
                    borderRadius: 14,
                    background: "var(--bg-surface-warm)",
                  }}
                >
                  <span style={{ fontSize: "1.6rem" }}>{icon.emoji}</span>
                  <div>
                    <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.98rem" }}>
                      {req.rewardTitleSnapshot}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                      Tokens are held in escrow · Approve to fulfill or Decline to refund
                    </div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <button
                    type="button"
                    id={`decline-redemption-${req.id}`}
                    className="kido-btn kido-btn-danger-soft kido-btn-sm"
                    disabled={isBusy}
                    onClick={() =>
                      handleDeclineRedemption(req.id, req.tokenCostSnapshot)
                    }
                  >
                    <RotateCcw size={14} />
                    {dict.approvals.declineRefund}
                  </button>
                  <button
                    type="button"
                    id={`approve-redemption-${req.id}`}
                    className="kido-btn kido-btn-parent kido-btn-sm"
                    disabled={isBusy}
                    onClick={() =>
                      handleApproveRedemption(req.id, req.rewardTitleSnapshot)
                    }
                  >
                    <Check size={15} />
                    {dict.approvals.approve}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : null}

      {/* Pending Submitted Tasks Queue */}
      {pendingActivities.length > 0 ? (
        <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 className="kido-section-title">
            {dict.approvals.taskQueueTitle} ({pendingActivities.length})
          </h2>

          {pendingActivities.map((act) => {
            const avatar = getAvatar(act.child.avatarKey);
            const isBusy = busyId === act.id;
            return (
              <article
                key={act.id}
                className="kido-card"
                style={{ display: "flex", flexDirection: "column", gap: 11 }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                    <span>{avatar.emoji}</span>
                    <strong style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem" }}>
                      {act.child.name}
                    </strong>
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
                  {act.submissionNote ? (
                    <p
                      style={{
                        fontSize: "0.84rem",
                        color: "var(--text-secondary)",
                        marginTop: 6,
                        padding: "8px 11px",
                        borderRadius: 10,
                        background: "var(--bg-surface-warm)",
                      }}
                    >
                      “{act.submissionNote}”
                    </p>
                  ) : null}
                </div>

                {act.type === "EXAM" ? (
                  <div className="kido-field">
                    <label className="kido-label" htmlFor={`score-${act.id}`}>
                      Optional Exam Score (e.g., 19/20 or 95%)
                    </label>
                    <input
                      id={`score-${act.id}`}
                      className="kido-input"
                      placeholder="e.g., 95%"
                      value={scores[act.id] ?? ""}
                      onChange={(e) =>
                        setScores((prev) => ({ ...prev, [act.id]: e.target.value }))
                      }
                    />
                  </div>
                ) : null}

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  <span>
                    {act.xpReward > 0 ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Sparkles size={13} color="var(--brand-primary)" /> Grants +{act.xpReward} XP
                      </span>
                    ) : (
                      "Token-only reward"
                    )}
                  </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 8 }}>
                  <button
                    type="button"
                    className="kido-btn kido-btn-soft kido-btn-sm"
                    disabled={isBusy}
                    onClick={() => handleReturnActivity(act.id)}
                  >
                    <Undo2 size={14} />
                    {dict.approvals.returnTask}
                  </button>
                  <button
                    type="button"
                    id={`approve-activity-${act.id}`}
                    className="kido-btn kido-btn-primary kido-btn-sm"
                    disabled={isBusy}
                    onClick={() => handleApproveActivity(act)}
                  >
                    <Check size={15} />
                    Approve & Award
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : null}
    </>
  );
}
