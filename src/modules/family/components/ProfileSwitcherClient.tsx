"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Coins, Delete, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { getAvatar } from "@/config/avatars";
import { dict } from "@/i18n";
import { apiFetch } from "@/shared/http/client";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { Toast, type ToastState } from "@/shared/ui/Toast";

interface ChildProfileSummary {
  id: string;
  name: string;
  avatarKey: string;
  grade: number;
  tokenBalance: number;
}

export function ProfileSwitcherClient({
  familyId,
  familyName,
  childrenProfiles,
}: {
  familyId: string;
  familyName: string;
  childrenProfiles: ChildProfileSummary[];
}) {
  const router = useRouter();
  const [pinSheetOpen, setPinSheetOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  async function handleSelectChild(childId: string) {
    try {
      setLoadingId(childId);
      await apiFetch("/api/auth/select-child", {
        method: "POST",
        body: JSON.stringify({ childId }),
      });
      router.push("/child");
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not open profile",
      });
    } finally {
      setLoadingId(null);
    }
  }

  async function submitPin(code: string) {
    try {
      setLoadingId("parent");
      setPinError(null);
      await apiFetch("/api/auth/parent-unlock", {
        method: "POST",
        body: JSON.stringify({ familyId, pin: code }),
      });
      setPinSheetOpen(false);
      setPin("");
      router.push("/parent");
      router.refresh();
    } catch (err) {
      setPinError(err instanceof Error ? err.message : dict.switcher.invalidPin);
      setPin("");
    } finally {
      setLoadingId(null);
    }
  }

  function handleDigit(digit: string) {
    if (loadingId === "parent" || pin.length >= 4) return;
    setPinError(null);
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      void submitPin(next);
    }
  }

  function handleBackspace() {
    if (loadingId === "parent") return;
    setPin((prev) => prev.slice(0, -1));
  }

  return (
    <main className="kido-main-no-nav">
      <Toast toast={toast} onClear={() => setToast(null)} />

      {/* Brand Header */}
      <header style={{ paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 15,
              background: "var(--brand-primary)",
              display: "grid",
              placeItems: "center",
              color: "#fff",
              boxShadow: "0 6px 16px hsla(168, 66%, 34%, 0.28)",
            }}
          >
            <Sparkles size={22} />
          </div>
          <div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                fontSize: "1.12rem",
                letterSpacing: "-0.02em",
              }}
            >
              {dict.app.name}
            </div>
            <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
              {familyName} · Grades 1–6
            </div>
          </div>
        </div>

        <div style={{ marginTop: 8 }}>
          <h1 style={{ fontSize: "1.65rem", fontWeight: 800, lineHeight: 1.18 }}>
            {dict.switcher.heading}
          </h1>
          <p style={{ fontSize: "0.93rem", color: "var(--text-secondary)", marginTop: 6 }}>
            {dict.switcher.subtitle}
          </p>
        </div>
      </header>

      {/* Child Profile Cards */}
      <section aria-label="Child profiles" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {childrenProfiles.length === 0 ? (
          <div className="kido-card" style={{ textAlign: "center", padding: 28 }}>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
              {dict.switcher.noChildren}
            </p>
          </div>
        ) : (
          childrenProfiles.map((child) => {
            const avatar = getAvatar(child.avatarKey);
            const isLoading = loadingId === child.id;
            return (
              <button
                key={child.id}
                type="button"
                id={`profile-child-${child.id}`}
                onClick={() => handleSelectChild(child.id)}
                disabled={Boolean(loadingId)}
                className="kido-card kido-card-interactive"
                style={{
                  width: "100%",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "16px 16px",
                }}
              >
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 18,
                    background: avatar.bg,
                    display: "grid",
                    placeItems: "center",
                    fontSize: "1.9rem",
                    flexShrink: 0,
                  }}
                >
                  {avatar.emoji}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "1.12rem",
                        fontWeight: 800,
                      }}
                    >
                      {child.name}
                    </span>
                    <span
                      className="kido-badge"
                      style={{
                        background: "var(--brand-primary-soft)",
                        color: "var(--brand-primary-text)",
                      }}
                    >
                      {dict.app.gradeLabel(child.grade)}
                    </span>
                  </div>
                  <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="kido-token-pill">
                      <Coins size={14} />
                      {child.tokenBalance}
                    </span>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      {isLoading ? "Opening..." : "Tap to open dashboard"}
                    </span>
                  </div>
                </div>

                <ChevronRight size={20} color="var(--text-muted)" />
              </button>
            );
          })
        )}
      </section>

      {/* Parent Mode Entry */}
      <section style={{ marginTop: "auto", paddingTop: 12 }}>
        <div
          className="kido-card"
          style={{
            background: "var(--bg-surface-warm)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 13,
                background: "var(--parent-accent-soft)",
                color: "var(--parent-accent)",
                display: "grid",
                placeItems: "center",
              }}
            >
              <ShieldCheck size={20} />
            </div>
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.95rem" }}>
                Parent Console
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                Tasks, rewards & approvals
              </div>
            </div>
          </div>

          <button
            type="button"
            id="open-parent-mode-btn"
            className="kido-btn kido-btn-parent kido-btn-sm"
            onClick={() => {
              setPin("");
              setPinError(null);
              setPinSheetOpen(true);
            }}
          >
            <Lock size={14} />
            Unlock
          </button>
        </div>
      </section>

      {/* 4-Digit Parent PIN Bottom Sheet */}
      <BottomSheet
        open={pinSheetOpen}
        onClose={() => setPinSheetOpen(false)}
        title={dict.switcher.parentPinTitle}
      >
        <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", marginBottom: 18 }}>
          {dict.switcher.parentPinHint}
        </p>

        {/* PIN Dots */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 14,
            marginBottom: 14,
          }}
          aria-label="PIN entry progress"
        >
          {[0, 1, 2, 3].map((i) => {
            const filled = i < pin.length;
            return (
              <div
                key={i}
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: "999px",
                  background: filled ? "var(--parent-accent)" : "var(--bg-surface-muted)",
                  border: `2px solid ${filled ? "var(--parent-accent)" : "var(--border-strong)"}`,
                  transition: "all 0.14s ease",
                }}
              />
            );
          })}
        </div>

        {pinError ? (
          <p
            role="alert"
            style={{
              textAlign: "center",
              color: "var(--status-danger)",
              fontSize: "0.85rem",
              fontWeight: 700,
              marginBottom: 14,
            }}
          >
            {pinError}
          </p>
        ) : (
          <div style={{ height: 22, marginBottom: 12 }} />
        )}

        {/* Tactile Numeric Keypad */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 10,
            maxWidth: 290,
            margin: "0 auto",
          }}
        >
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <button
              key={d}
              type="button"
              id={`pin-key-${d}`}
              onClick={() => handleDigit(d)}
              className="kido-btn kido-btn-secondary"
              style={{ height: 56, fontSize: "1.25rem", borderRadius: 16 }}
            >
              {d}
            </button>
          ))}
          <div />
          <button
            type="button"
            id="pin-key-0"
            onClick={() => handleDigit("0")}
            className="kido-btn kido-btn-secondary"
            style={{ height: 56, fontSize: "1.25rem", borderRadius: 16 }}
          >
            0
          </button>
          <button
            type="button"
            id="pin-key-backspace"
            aria-label="Backspace"
            onClick={handleBackspace}
            className="kido-btn kido-btn-soft"
            style={{ height: 56, borderRadius: 16 }}
          >
            <Delete size={20} />
          </button>
        </div>
      </BottomSheet>
    </main>
  );
}
