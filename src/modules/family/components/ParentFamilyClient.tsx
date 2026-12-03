"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Coins, GraduationCap, KeyRound, Plus, Sliders } from "lucide-react";
import { AVATARS, getAvatar } from "@/config/avatars";
import { dict } from "@/i18n";
import { apiFetch } from "@/shared/http/client";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Toast, type ToastState } from "@/shared/ui/Toast";

export interface ParentChildDetailDTO {
  id: string;
  name: string;
  avatarKey: string;
  grade: number;
  tokenBalance: number;
  progress: Array<{
    subjectId: string;
    subjectName: string;
    currentLevel: number;
    maxLevel: number;
  }>;
}

export interface SubjectWithLevelsDTO {
  id: string;
  name: string;
  levels: Array<{ level: number; title: string }>;
}

export function ParentFamilyClient({
  childrenList,
  subjects,
}: {
  childrenList: ParentChildDetailDTO[];
  subjects: SubjectWithLevelsDTO[];
}) {
  const router = useRouter();
  const [toast, setToast] = useState<ToastState | null>(null);

  // Add child sheet
  const [addChildOpen, setAddChildOpen] = useState(false);
  const [childName, setChildName] = useState("");
  const [childGrade, setChildGrade] = useState(1);
  const [childAvatar, setChildAvatar] = useState("fox");

  // Token bonus/adjust sheet
  const [tokenChild, setTokenChild] = useState<ParentChildDetailDTO | null>(null);
  const [tokenDelta, setTokenDelta] = useState(10);
  const [tokenNote, setTokenNote] = useState("");

  // Knowledge Level sheet
  const [levelChild, setLevelChild] = useState<ParentChildDetailDTO | null>(null);

  // PIN update sheet
  const [pinOpen, setPinOpen] = useState(false);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");

  const [saving, setSaving] = useState(false);

  async function handleAddChild(e: React.FormEvent) {
    e.preventDefault();
    try {
      setSaving(true);
      await apiFetch("/api/family/children", {
        method: "POST",
        body: JSON.stringify({
          name: childName,
          grade: Number(childGrade),
          avatarKey: childAvatar,
        }),
      });
      setAddChildOpen(false);
      setChildName("");
      setChildGrade(1);
      setToast({ type: "success", message: `${childName} added (Grade ${childGrade})!` });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not add child",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleTokenAdjust(e: React.FormEvent) {
    e.preventDefault();
    if (!tokenChild) return;
    try {
      setSaving(true);
      await apiFetch("/api/family/tokens", {
        method: "POST",
        body: JSON.stringify({
          childId: tokenChild.id,
          amount: Number(tokenDelta),
          note: tokenNote.trim() || "Parent token adjustment",
        }),
      });
      setTokenChild(null);
      setTokenNote("");
      setToast({
        type: "success",
        message: `Updated ${tokenChild.name}'s tokens (${tokenDelta > 0 ? `+${tokenDelta}` : tokenDelta}).`,
      });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not adjust tokens",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleSetSubjectLevel(
    childId: string,
    subjectId: string,
    targetLevel: number
  ) {
    try {
      setSaving(true);
      await apiFetch("/api/knowledge/progress", {
        method: "PUT",
        body: JSON.stringify({ childId, subjectId, targetLevel }),
      });
      setToast({ type: "success", message: `Knowledge level updated to Lv. ${targetLevel}.` });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not update level",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdatePin(e: React.FormEvent) {
    e.preventDefault();
    try {
      setSaving(true);
      await apiFetch("/api/family/pin", {
        method: "PATCH",
        body: JSON.stringify({ currentPin, newPin }),
      });
      setPinOpen(false);
      setCurrentPin("");
      setNewPin("");
      setToast({ type: "success", message: "Parent PIN updated!" });
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not update PIN",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Toast toast={toast} onClear={() => setToast(null)} />

      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 800 }}>{dict.parentFamily.title}</h1>
          <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: 2 }}>
            Manage children (Grades 1–6), knowledge levels, and PIN.
          </p>
        </div>
        <button
          type="button"
          id="open-add-child-btn"
          className="kido-btn kido-btn-parent kido-btn-sm"
          onClick={() => setAddChildOpen(true)}
        >
          <Plus size={16} />
          {dict.parentFamily.addChild}
        </button>
      </header>

      {/* Children Profiles */}
      <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h2 className="kido-section-title">{dict.parentFamily.childrenHeading}</h2>

        {childrenList.map((child) => {
          const avatar = getAvatar(child.avatarKey);
          return (
            <article
              key={child.id}
              className="kido-card"
              style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 15,
                      background: avatar.bg,
                      display: "grid",
                      placeItems: "center",
                      fontSize: "1.55rem",
                    }}
                  >
                    {avatar.emoji}
                  </div>
                  <div>
                    <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.02rem" }}>
                      {child.name}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", fontWeight: 600 }}>
                      {dict.app.gradeLabel(child.grade)}
                    </div>
                  </div>
                </div>
                <span className="kido-token-pill">
                  <Coins size={14} /> {child.tokenBalance}
                </span>
              </div>

              {/* Compact Knowledge Level Chips */}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {child.progress.map((p) => (
                  <span
                    key={p.subjectId}
                    className="kido-badge tabular-nums"
                    style={{
                      background: "var(--bg-surface-warm)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {p.subjectName}: Lv.{p.currentLevel}
                  </span>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <button
                  type="button"
                  className="kido-btn kido-btn-secondary kido-btn-sm"
                  onClick={() => setLevelChild(child)}
                >
                  <GraduationCap size={15} />
                  Set Levels
                </button>
                <button
                  type="button"
                  className="kido-btn kido-btn-soft kido-btn-sm"
                  onClick={() => {
                    setTokenChild(child);
                    setTokenDelta(10);
                    setTokenNote("");
                  }}
                >
                  <Sliders size={15} />
                  Bonus Tokens
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Parent PIN Security */}
      <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <h2 className="kido-section-title">{dict.parentFamily.securityHeading}</h2>
        <div
          className="kido-card"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "var(--parent-accent-soft)",
                color: "var(--parent-accent)",
                display: "grid",
                placeItems: "center",
              }}
            >
              <KeyRound size={18} />
            </div>
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.94rem" }}>
                4-Digit Parent PIN
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                Protects task approval, rewards & settings
              </div>
            </div>
          </div>
          <button
            type="button"
            className="kido-btn kido-btn-secondary kido-btn-sm"
            onClick={() => setPinOpen(true)}
          >
            {dict.parentFamily.changePin}
          </button>
        </div>
      </section>

      {/* Add Child Sheet */}
      <BottomSheet
        open={addChildOpen}
        onClose={() => setAddChildOpen(false)}
        title="Add Child (Grades 1–6)"
      >
        <form onSubmit={handleAddChild} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="kido-field">
            <span className="kido-label">Avatar</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 6 }}>
              {AVATARS.map((av) => (
                <button
                  key={av.key}
                  type="button"
                  onClick={() => setChildAvatar(av.key)}
                  style={{
                    height: 46,
                    borderRadius: 13,
                    background: av.bg,
                    border:
                      childAvatar === av.key
                        ? "2.5px solid var(--parent-accent)"
                        : "2px solid transparent",
                    fontSize: "1.4rem",
                  }}
                >
                  {av.emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="kido-field">
            <label className="kido-label" htmlFor="new-child-name">
              Child Name
            </label>
            <input
              id="new-child-name"
              className="kido-input"
              required
              placeholder="e.g., Noah"
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
            />
          </div>

          <div className="kido-field">
            <label className="kido-label" htmlFor="new-child-grade">
              School Grade (MVP: Grades 1–6)
            </label>
            <select
              id="new-child-grade"
              className="kido-select"
              value={childGrade}
              onChange={(e) => setChildGrade(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6].map((g) => (
                <option key={g} value={g}>
                  Grade {g}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="kido-btn kido-btn-parent kido-btn-full"
            disabled={saving}
          >
            {saving ? "Adding..." : "Create Child Profile"}
          </button>
        </form>
      </BottomSheet>

      {/* Set Knowledge Levels Sheet */}
      <BottomSheet
        open={Boolean(levelChild)}
        onClose={() => setLevelChild(null)}
        title={levelChild ? `${levelChild.name}'s Knowledge Levels` : "Knowledge Levels"}
      >
        {levelChild ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
              Calibrate starting levels for each major knowledge subject.
            </p>
            {subjects.map((subj) => {
              const current =
                levelChild.progress.find((p) => p.subjectId === subj.id)?.currentLevel ?? 1;
              return (
                <div key={subj.id} className="kido-field">
                  <label className="kido-label" htmlFor={`lvl-${subj.id}`}>
                    {subj.name}
                  </label>
                  <select
                    id={`lvl-${subj.id}`}
                    className="kido-select"
                    defaultValue={current}
                    disabled={saving}
                    onChange={(e) =>
                      handleSetSubjectLevel(
                        levelChild.id,
                        subj.id,
                        Number(e.target.value)
                      )
                    }
                  >
                    {subj.levels.map((l) => (
                      <option key={l.level} value={l.level}>
                        Lv. {l.level} — {l.title}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        ) : null}
      </BottomSheet>

      {/* Bonus / Adjust Tokens Sheet */}
      <BottomSheet
        open={Boolean(tokenChild)}
        onClose={() => setTokenChild(null)}
        title={tokenChild ? `Adjust ${tokenChild.name}'s Tokens` : "Adjust Tokens"}
      >
        {tokenChild ? (
          <form onSubmit={handleTokenAdjust} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="kido-field">
              <label className="kido-label" htmlFor="token-delta-input">
                Amount (+ to add bonus, - to deduct)
              </label>
              <input
                id="token-delta-input"
                type="number"
                required
                className="kido-input"
                value={tokenDelta}
                onChange={(e) => setTokenDelta(Number(e.target.value))}
              />
            </div>

            <div className="kido-field">
              <label className="kido-label" htmlFor="token-note-input">
                Reason
              </label>
              <input
                id="token-note-input"
                className="kido-input"
                required
                placeholder="e.g., Helped clean the table without being asked"
                value={tokenNote}
                onChange={(e) => setTokenNote(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="kido-btn kido-btn-parent kido-btn-full"
              disabled={saving}
            >
              {saving ? "Saving..." : "Apply Token Adjustment"}
            </button>
          </form>
        ) : null}
      </BottomSheet>

      {/* Update PIN Sheet */}
      <BottomSheet
        open={pinOpen}
        onClose={() => setPinOpen(false)}
        title="Update 4-Digit Parent PIN"
      >
        <form onSubmit={handleUpdatePin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="kido-field">
            <label className="kido-label" htmlFor="current-pin-input">
              Current 4-Digit PIN
            </label>
            <input
              id="current-pin-input"
              type="password"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              required
              className="kido-input"
              value={currentPin}
              onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ""))}
            />
          </div>

          <div className="kido-field">
            <label className="kido-label" htmlFor="new-pin-input">
              New 4-Digit PIN
            </label>
            <input
              id="new-pin-input"
              type="password"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              required
              className="kido-input"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
            />
          </div>

          <button
            type="submit"
            className="kido-btn kido-btn-parent kido-btn-full"
            disabled={saving}
          >
            {saving ? "Updating..." : "Save New PIN"}
          </button>
        </form>
      </BottomSheet>
    </>
  );
}
