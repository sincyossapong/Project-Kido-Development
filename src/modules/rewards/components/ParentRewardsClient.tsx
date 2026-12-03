"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Coins, Pause, Play, Plus, Trash2 } from "lucide-react";
import { REWARD_ICONS, getRewardIcon } from "@/config/avatars";
import { dict } from "@/i18n";
import type { ShopRewardDTO } from "@/modules/rewards/components/ChildShopClient";
import { apiFetch } from "@/shared/http/client";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Toast, type ToastState } from "@/shared/ui/Toast";

export function ParentRewardsClient({
  rewards,
}: {
  rewards: ShopRewardDTO[];
}) {
  const router = useRouter();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<ShopRewardDTO | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("gift");
  const [tokenCost, setTokenCost] = useState(40);
  const [stockStr, setStockStr] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  function openCreate() {
    setEditing(null);
    setTitle("");
    setDescription("");
    setIcon("gift");
    setTokenCost(40);
    setStockStr("");
    setSheetOpen(true);
  }

  function openEdit(reward: ShopRewardDTO) {
    setEditing(reward);
    setTitle(reward.title);
    setDescription(reward.description ?? "");
    setIcon(reward.icon);
    setTokenCost(reward.tokenCost);
    setStockStr(reward.stock === null ? "" : String(reward.stock));
    setSheetOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const stock = stockStr.trim() === "" ? null : Math.max(0, Number(stockStr));
    try {
      setSaving(true);
      if (editing) {
        await apiFetch(`/api/rewards/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            title,
            description: description.trim() || null,
            icon,
            tokenCost: Number(tokenCost),
            stock,
          }),
        });
        setToast({ type: "success", message: "Reward updated." });
      } else {
        await apiFetch("/api/rewards", {
          method: "POST",
          body: JSON.stringify({
            title,
            description: description.trim() || null,
            icon,
            tokenCost: Number(tokenCost),
            stock,
            isActive: true,
          }),
        });
        setToast({ type: "success", message: "Reward added to the shop!" });
      }
      setSheetOpen(false);
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not save reward",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(reward: ShopRewardDTO) {
    try {
      setBusyId(reward.id);
      await apiFetch(`/api/rewards/${reward.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !reward.isActive }),
      });
      setToast({
        type: "success",
        message: reward.isActive ? "Reward paused." : "Reward activated.",
      });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not update reward",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    try {
      setBusyId(id);
      await apiFetch(`/api/rewards/${id}`, { method: "DELETE" });
      setToast({ type: "success", message: "Reward deleted." });
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not delete reward",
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
          <h1 style={{ fontSize: "1.4rem", fontWeight: 800 }}>{dict.parentRewards.title}</h1>
          <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: 2 }}>
            {dict.parentRewards.subtitle}
          </p>
        </div>
        <button
          type="button"
          id="open-create-reward-btn"
          className="kido-btn kido-btn-parent kido-btn-sm"
          onClick={openCreate}
        >
          <Plus size={16} />
          {dict.parentRewards.createButton}
        </button>
      </header>

      <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {rewards.length === 0 ? (
          <EmptyState
            emoji="🎁"
            title="No rewards set up yet"
            description="Add treats, outings, or playtime rewards in advance so kids can save tokens for them."
          />
        ) : (
          rewards.map((reward) => {
            const iconOpt = getRewardIcon(reward.icon);
            const isBusy = busyId === reward.id;
            return (
              <article
                key={reward.id}
                className="kido-card"
                style={{
                  opacity: reward.isActive ? 1 : 0.65,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 15,
                      background: "var(--token-gold-soft)",
                      display: "grid",
                      placeItems: "center",
                      fontSize: "1.55rem",
                      flexShrink: 0,
                    }}
                  >
                    {iconOpt.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <h2 style={{ fontSize: "0.98rem", fontWeight: 800 }}>{reward.title}</h2>
                      <span className="kido-token-pill">
                        <Coins size={13} /> {reward.tokenCost}
                      </span>
                    </div>
                    {reward.description ? (
                      <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: 3 }}>
                        {reward.description}
                      </p>
                    ) : null}
                    <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                      <span
                        className="kido-badge"
                        style={{
                          background: reward.isActive
                            ? "var(--status-success-soft)"
                            : "var(--bg-surface-muted)",
                          color: reward.isActive
                            ? "var(--status-success)"
                            : "var(--text-secondary)",
                        }}
                      >
                        {reward.isActive ? dict.parentRewards.active : dict.parentRewards.paused}
                      </span>
                      <span
                        className="kido-badge"
                        style={{
                          background: "var(--bg-surface-muted)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        Stock:{" "}
                        {reward.stock === null
                          ? dict.parentRewards.unlimited
                          : reward.stock}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="kido-btn kido-btn-secondary kido-btn-sm"
                    onClick={() => openEdit(reward)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="kido-btn kido-btn-soft kido-btn-sm"
                    disabled={isBusy}
                    onClick={() => handleToggleActive(reward)}
                  >
                    {reward.isActive ? <Pause size={14} /> : <Play size={14} />}
                    {reward.isActive ? "Pause" : "Activate"}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete reward"
                    className="kido-btn kido-btn-danger-soft kido-btn-sm"
                    style={{ width: 36, padding: 0 }}
                    disabled={isBusy}
                    onClick={() => handleDelete(reward.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editing ? "Edit Reward" : "Setup New Reward"}
      >
        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="kido-field">
            <span className="kido-label">Icon</span>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
              {REWARD_ICONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setIcon(opt.key)}
                  className="kido-btn kido-btn-sm"
                  style={{
                    height: 48,
                    background:
                      icon === opt.key ? "var(--token-gold-soft)" : "var(--bg-surface-muted)",
                    borderColor:
                      icon === opt.key ? "var(--token-gold)" : "transparent",
                    fontSize: "1.25rem",
                  }}
                >
                  {opt.emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="kido-field">
            <label className="kido-label" htmlFor="reward-title-input">
              Reward Name
            </label>
            <input
              id="reward-title-input"
              className="kido-input"
              required
              placeholder="e.g., Pick Family Movie Night"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div className="kido-field">
              <label className="kido-label" htmlFor="reward-cost-input">
                Token Cost
              </label>
              <input
                id="reward-cost-input"
                type="number"
                min={1}
                max={100000}
                required
                className="kido-input"
                value={tokenCost}
                onChange={(e) => setTokenCost(Number(e.target.value))}
              />
            </div>

            <div className="kido-field">
              <label className="kido-label" htmlFor="reward-stock-input">
                Stock (blank = ∞)
              </label>
              <input
                id="reward-stock-input"
                type="number"
                min={0}
                max={999}
                className="kido-input"
                placeholder="Unlimited"
                value={stockStr}
                onChange={(e) => setStockStr(e.target.value)}
              />
            </div>
          </div>

          <div className="kido-field">
            <label className="kido-label" htmlFor="reward-desc-input">
              Description (optional)
            </label>
            <textarea
              id="reward-desc-input"
              className="kido-textarea"
              placeholder="Any rules or details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button
            type="submit"
            id="submit-save-reward-btn"
            className="kido-btn kido-btn-parent kido-btn-full"
            disabled={saving}
          >
            {saving ? "Saving..." : editing ? "Save Changes" : "Add Reward to Shop"}
          </button>
        </form>
      </BottomSheet>
    </>
  );
}
