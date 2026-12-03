"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Coins, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LIST,
  type ActivityTypeKey,
} from "@/config/activity-types";
import { getAvatar } from "@/config/avatars";
import { dict } from "@/i18n";
import { apiFetch } from "@/shared/http/client";
import { ActivityTypeBadge } from "@/shared/ui/ActivityTypeBadge";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { EmptyState } from "@/shared/ui/EmptyState";
import { getSubjectColors } from "@/shared/ui/SubjectIcon";
import { Toast, type ToastState } from "@/shared/ui/Toast";

export interface ParentTaskItemDTO {
  id: string;
  type: string;
  title: string;
  description: string | null;
  tokenReward: number;
  xpReward: number;
  status: string;
  dueDate: string | null;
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

export function ParentTasksClient({
  childrenList,
  subjects,
  activities,
}: {
  childrenList: Array<{ id: string; name: string; avatarKey: string; grade: number }>;
  subjects: Array<{ id: string; slug: string; name: string }>;
  activities: ParentTaskItemDTO[];
}) {
  const router = useRouter();
  const [childFilter, setChildFilter] = useState<string>("ALL");
  const [createOpen, setCreateOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Create form state
  const [selectedChildIds, setSelectedChildIds] = useState<string[]>(
    childrenList[0] ? [childrenList[0].id] : []
  );
  const [type, setType] = useState<ActivityTypeKey>("HOMEWORK");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id ?? "");
  const [tokenReward, setTokenReward] = useState<number>(
    ACTIVITY_TYPES.HOMEWORK.defaultTokens
  );
  const [xpReward, setXpReward] = useState<number>(ACTIVITY_TYPES.HOMEWORK.defaultXp);
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  const visible = useMemo(() => {
    return activities.filter(
      (a) => childFilter === "ALL" || a.child.id === childFilter
    );
  }, [activities, childFilter]);

  function handleTypeSelect(nextType: ActivityTypeKey) {
    setType(nextType);
    setTokenReward(ACTIVITY_TYPES[nextType].defaultTokens);
    setXpReward(ACTIVITY_TYPES[nextType].defaultXp);
  }

  function toggleChild(id: string) {
    setSelectedChildIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (selectedChildIds.length === 0) {
      setToast({ type: "error", message: "Please select at least one child." });
      return;
    }
    try {
      setSaving(true);
      await apiFetch("/api/activities", {
        method: "POST",
        body: JSON.stringify({
          childIds: selectedChildIds,
          type,
          title,
          description: description.trim() || null,
          subjectId: subjectId || null,
          tokenReward: Number(tokenReward),
          xpReward: subjectId ? Number(xpReward) : 0,
          dueDate: dueDate || null,
        }),
      });
      setCreateOpen(false);
      setTitle("");
      setDescription("");
      setDueDate("");
      setToast({ type: "success", message: "Task assigned!" });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not create task",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickApprove(act: ParentTaskItemDTO) {
    try {
      setBusyId(act.id);
      const res = await apiFetch<{
        knowledgeUpdate: { subjectName: string; leveledUp: boolean; newLevel: number } | null;
      }>(`/api/activities/${act.id}/approve`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      const levelMsg = res.knowledgeUpdate?.leveledUp
        ? ` 🎉 Leveled up to ${res.knowledgeUpdate.subjectName} Lv.${res.knowledgeUpdate.newLevel}!`
        : "";
      setToast({
        type: "success",
        message: `Completed! +${act.tokenReward} tokens awarded to ${act.child.name}.${levelMsg}`,
      });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not complete task",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    try {
      setBusyId(id);
      await apiFetch(`/api/activities/${id}`, { method: "DELETE" });
      setToast({ type: "success", message: "Task deleted." });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not delete task",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <Toast toast={toast} onClear={() => setToast(null)} />

      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 800 }}>{dict.tasks.parentTitle}</h1>
          <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: 2 }}>
            Assign Exams, Homework, and Challenges.
          </p>
        </div>
        <button
          type="button"
          id="open-create-task-btn"
          className="kido-btn kido-btn-parent kido-btn-sm"
          onClick={() => setCreateOpen(true)}
          disabled={childrenList.length === 0}
        >
          <Plus size={16} />
          {dict.tasks.createButton}
        </button>
      </header>

      {/* Filter by Child */}
      <div className="kido-pill-row">
        <button
          type="button"
          className={`kido-pill ${childFilter === "ALL" ? "kido-pill-active" : ""}`}
          onClick={() => setChildFilter("ALL")}
        >
          All Kids ({activities.length})
        </button>
        {childrenList.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`kido-pill ${childFilter === c.id ? "kido-pill-active" : ""}`}
            onClick={() => setChildFilter(c.id)}
          >
            {getAvatar(c.avatarKey).emoji} {c.name}
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {visible.length === 0 ? (
          <EmptyState
            emoji="📝"
            title="No tasks yet"
            description={dict.tasks.emptyParent}
          />
        ) : (
          visible.map((act) => {
            const avatar = getAvatar(act.child.avatarKey);
            const isBusy = busyId === act.id;
            return (
              <article
                key={act.id}
                className="kido-card"
                style={{ display: "flex", flexDirection: "column", gap: 10 }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <span>{avatar.emoji}</span>
                    <strong style={{ fontSize: "0.86rem" }}>{act.child.name}</strong>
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
                  <h2 style={{ fontSize: "0.97rem", fontWeight: 800 }}>{act.title}</h2>
                  {act.description ? (
                    <p style={{ fontSize: "0.83rem", color: "var(--text-secondary)", marginTop: 3 }}>
                      {act.description}
                    </p>
                  ) : null}
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.76rem", color: "var(--text-muted)" }}>
                    {act.xpReward > 0 ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                        <Sparkles size={12} color="var(--brand-primary)" /> +{act.xpReward} XP
                      </span>
                    ) : null}
                    <span
                      className="kido-badge"
                      style={{
                        background:
                          act.status === "APPROVED"
                            ? "var(--status-success-soft)"
                            : act.status === "SUBMITTED"
                            ? "var(--status-warning-soft)"
                            : "var(--bg-surface-muted)",
                        color:
                          act.status === "APPROVED"
                            ? "var(--status-success)"
                            : act.status === "SUBMITTED"
                            ? "var(--token-gold-deep)"
                            : "var(--text-secondary)",
                      }}
                    >
                      {act.status === "ASSIGNED"
                        ? "Assigned"
                        : act.status === "SUBMITTED"
                        ? "Submitted"
                        : "Approved"}
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {act.status !== "APPROVED" ? (
                      <button
                        type="button"
                        className="kido-btn kido-btn-primary kido-btn-sm"
                        disabled={isBusy}
                        onClick={() => handleQuickApprove(act)}
                      >
                        <Check size={14} /> Complete
                      </button>
                    ) : null}
                    <button
                      type="button"
                      aria-label="Delete task"
                      className="kido-btn kido-btn-soft kido-btn-sm"
                      style={{ width: 36, padding: 0 }}
                      disabled={isBusy}
                      onClick={() => handleDelete(act.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Create Task Sheet */}
      <BottomSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Assign New Task"
      >
        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="kido-field">
            <span className="kido-label">Assign to</span>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {childrenList.map((c) => {
                const selected = selectedChildIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`kido-pill ${selected ? "kido-pill-active" : ""}`}
                    onClick={() => toggleChild(c.id)}
                  >
                    {getAvatar(c.avatarKey).emoji} {c.name} (G{c.grade})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="kido-field">
            <span className="kido-label">Activity Type</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {ACTIVITY_TYPE_LIST.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => handleTypeSelect(t.key)}
                  className="kido-btn kido-btn-sm"
                  style={{
                    background: type === t.key ? t.colorVar : "var(--bg-surface-muted)",
                    color: type === t.key ? "#fff" : "var(--text-secondary)",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="kido-field">
            <label className="kido-label" htmlFor="task-title-input">
              Title
            </label>
            <input
              id="task-title-input"
              className="kido-input"
              required
              placeholder="e.g., Multiplication Tables Quiz (1–6)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="kido-field">
            <label className="kido-label" htmlFor="task-subject-select">
              Knowledge Subject (for Level Scale XP)
            </label>
            <select
              id="task-subject-select"
              className="kido-select"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
            >
              <option value="">None (Tokens only)</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div className="kido-field">
              <label className="kido-label" htmlFor="task-tokens-input">
                Token Reward
              </label>
              <input
                id="task-tokens-input"
                type="number"
                min={1}
                max={10000}
                required
                className="kido-input"
                value={tokenReward}
                onChange={(e) => setTokenReward(Number(e.target.value))}
              />
            </div>

            <div className="kido-field">
              <label className="kido-label" htmlFor="task-xp-input">
                Knowledge XP
              </label>
              <input
                id="task-xp-input"
                type="number"
                min={0}
                max={2000}
                disabled={!subjectId}
                className="kido-input"
                value={subjectId ? xpReward : 0}
                onChange={(e) => setXpReward(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="kido-field">
            <label className="kido-label" htmlFor="task-desc-input">
              Details (optional)
            </label>
            <textarea
              id="task-desc-input"
              className="kido-textarea"
              placeholder="Pages, instructions, or goal criteria..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="kido-field">
            <label className="kido-label" htmlFor="task-due-input">
              Due Date (optional)
            </label>
            <input
              id="task-due-input"
              type="date"
              className="kido-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <button
            type="submit"
            id="submit-create-task-btn"
            className="kido-btn kido-btn-parent kido-btn-full"
            disabled={saving}
          >
            {saving ? "Assigning..." : "Create & Assign Task"}
          </button>
        </form>
      </BottomSheet>
    </>
  );
}
