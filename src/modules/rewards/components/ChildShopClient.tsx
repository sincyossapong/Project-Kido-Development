"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Coins, RotateCcw, ShoppingBag } from "lucide-react";
import { getRewardIcon } from "@/config/avatars";
import { dict } from "@/i18n";
import { apiFetch } from "@/shared/http/client";
import { BottomSheet } from "@/shared/ui/BottomSheet";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Toast, type ToastState } from "@/shared/ui/Toast";

export interface ShopRewardDTO {
  id: string;
  title: string;
  description: string | null;
  icon: string;
  tokenCost: number;
  stock: number | null;
  isActive: boolean;
}

export interface RedemptionDTO {
  id: string;
  rewardTitleSnapshot: string;
  rewardIconSnapshot: string;
  tokenCostSnapshot: number;
  status: string;
  parentNote: string | null;
  requestedAt: string;
  reviewedAt: string | null;
}

export function ChildShopClient({
  tokenBalance,
  rewards,
  redemptions,
}: {
  tokenBalance: number;
  rewards: ShopRewardDTO[];
  redemptions: RedemptionDTO[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"CATALOG" | "REQUESTS">("CATALOG");
  const [confirmReward, setConfirmReward] = useState<ShopRewardDTO | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const pendingCount = redemptions.filter((r) => r.status === "PENDING").length;

  async function handleRequestExchange() {
    if (!confirmReward) return;
    try {
      setBusy(true);
      await apiFetch(`/api/rewards/${confirmReward.id}/redeem`, {
        method: "POST",
      });
      setConfirmReward(null);
      setToast({
        type: "success",
        message: "Exchange requested! Waiting for Mom or Dad to approve.",
      });
      setTab("REQUESTS");
      router.refresh();
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not request reward",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Toast toast={toast} onClear={() => setToast(null)} />

      <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 800 }}>{dict.shop.title}</h1>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: 3 }}>
            {dict.shop.subtitle}
          </p>
        </div>
        <span className="kido-token-pill" style={{ padding: "7px 12px", fontSize: "0.94rem" }}>
          <Coins size={15} /> {tokenBalance}
        </span>
      </header>

      {/* Catalog vs My Requests Toggle */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 6,
          background: "var(--bg-surface-muted)",
          padding: 4,
          borderRadius: 15,
        }}
      >
        <button
          type="button"
          onClick={() => setTab("CATALOG")}
          style={{
            minHeight: 38,
            borderRadius: 12,
            border: "none",
            background: tab === "CATALOG" ? "var(--bg-surface)" : "transparent",
            color: tab === "CATALOG" ? "var(--text-primary)" : "var(--text-secondary)",
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "0.84rem",
            boxShadow: tab === "CATALOG" ? "var(--shadow-xs)" : "none",
          }}
        >
          Rewards ({rewards.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("REQUESTS")}
          style={{
            minHeight: 38,
            borderRadius: 12,
            border: "none",
            background: tab === "REQUESTS" ? "var(--bg-surface)" : "transparent",
            color: tab === "REQUESTS" ? "var(--text-primary)" : "var(--text-secondary)",
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontSize: "0.84rem",
            boxShadow: tab === "REQUESTS" ? "var(--shadow-xs)" : "none",
          }}
        >
          My Requests {pendingCount > 0 ? `(${pendingCount})` : ""}
        </button>
      </div>

      {tab === "CATALOG" ? (
        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {rewards.length === 0 ? (
            <EmptyState
              emoji="🎁"
              title="No rewards yet"
              description={dict.shop.emptyRewards}
            />
          ) : (
            rewards.map((reward) => {
              const icon = getRewardIcon(reward.icon);
              const outOfStock = reward.stock !== null && reward.stock <= 0;
              const canAfford = tokenBalance >= reward.tokenCost && !outOfStock;
              const missing = Math.max(0, reward.tokenCost - tokenBalance);
              const pct = Math.min(100, Math.round((tokenBalance / reward.tokenCost) * 100));

              return (
                <article
                  key={reward.id}
                  className="kido-card"
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 16,
                        background: "var(--token-gold-soft)",
                        display: "grid",
                        placeItems: "center",
                        fontSize: "1.65rem",
                        flexShrink: 0,
                      }}
                    >
                      {icon.emoji}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                        <h2 style={{ fontSize: "1rem", fontWeight: 800 }}>{reward.title}</h2>
                        <span className="kido-token-pill">
                          <Coins size={13} /> {reward.tokenCost}
                        </span>
                      </div>
                      {reward.description ? (
                        <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: 3 }}>
                          {reward.description}
                        </p>
                      ) : null}
                      {reward.stock !== null ? (
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 4, fontWeight: 600 }}>
                          {outOfStock ? "Out of stock" : `${reward.stock} left`}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {!canAfford && !outOfStock ? (
                    <div>
                      <div className="kido-progress-track">
                        <div
                          className="kido-progress-fill"
                          style={{ width: `${pct}%`, background: "var(--token-gold)" }}
                        />
                      </div>
                      <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: 5, fontWeight: 600 }}>
                        {dict.shop.needMoreTokens(missing)} tokens to unlock
                      </div>
                    </div>
                  ) : null}

                  <button
                    type="button"
                    id={`redeem-reward-${reward.id}`}
                    className={`kido-btn kido-btn-full kido-btn-sm ${
                      canAfford ? "kido-btn-primary" : "kido-btn-soft"
                    }`}
                    disabled={!canAfford}
                    onClick={() => setConfirmReward(reward)}
                  >
                    <ShoppingBag size={15} />
                    {outOfStock
                      ? dict.shop.outOfStock
                      : canAfford
                      ? dict.shop.requestExchange
                      : dict.shop.needMoreTokens(missing)}
                  </button>
                </article>
              );
            })
          )}
        </section>
      ) : (
        <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {redemptions.length === 0 ? (
            <EmptyState
              emoji="🛍️"
              title="No exchange requests yet"
              description={dict.shop.emptyRequests}
            />
          ) : (
            redemptions.map((req) => {
              const icon = getRewardIcon(req.rewardIconSnapshot);
              return (
                <div
                  key={req.id}
                  className="kido-card"
                  style={{ display: "flex", alignItems: "center", gap: 12, padding: 14 }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      background: "var(--bg-surface-warm)",
                      display: "grid",
                      placeItems: "center",
                      fontSize: "1.35rem",
                      flexShrink: 0,
                    }}
                  >
                    {icon.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "0.94rem" }}>
                      {req.rewardTitleSnapshot}
                    </div>
                    <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: 2 }}>
                      {req.tokenCostSnapshot} Tokens ·{" "}
                      {new Date(req.requestedAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                    {req.parentNote ? (
                      <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginTop: 4 }}>
                        Parent note: {req.parentNote}
                      </div>
                    ) : null}
                  </div>

                  {req.status === "PENDING" ? (
                    <span
                      className="kido-badge"
                      style={{
                        background: "var(--status-warning-soft)",
                        color: "var(--token-gold-deep)",
                      }}
                    >
                      <Clock size={12} /> Pending
                    </span>
                  ) : req.status === "APPROVED" ? (
                    <span
                      className="kido-badge"
                      style={{
                        background: "var(--status-success-soft)",
                        color: "var(--status-success)",
                      }}
                    >
                      <CheckCircle2 size={12} /> Approved
                    </span>
                  ) : (
                    <span
                      className="kido-badge"
                      style={{
                        background: "var(--status-danger-soft)",
                        color: "var(--status-danger)",
                      }}
                    >
                      <RotateCcw size={12} /> Refunded
                    </span>
                  )}
                </div>
              );
            })
          )}
        </section>
      )}

      {/* Confirmation Sheet */}
      <BottomSheet
        open={Boolean(confirmReward)}
        onClose={() => setConfirmReward(null)}
        title="Confirm Reward Exchange"
      >
        {confirmReward ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                padding: 16,
                borderRadius: 16,
                background: "var(--bg-surface-warm)",
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div style={{ fontSize: "2rem" }}>{getRewardIcon(confirmReward.icon).emoji}</div>
              <div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.02rem" }}>
                  {confirmReward.title}
                </div>
                <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: 3 }}>
                  Cost: <strong>{confirmReward.tokenCost} Tokens</strong> · Remaining after request:{" "}
                  <strong>{tokenBalance - confirmReward.tokenCost} Tokens</strong>
                </div>
              </div>
            </div>

            <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
              Your tokens will be held until Mom or Dad approves the exchange. If they decline, all
              tokens are automatically refunded.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <button
                type="button"
                className="kido-btn kido-btn-secondary"
                onClick={() => setConfirmReward(null)}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-redeem-btn"
                className="kido-btn kido-btn-primary"
                onClick={handleRequestExchange}
                disabled={busy}
              >
                {busy ? "Requesting..." : "Exchange Now"}
              </button>
            </div>
          </div>
        ) : null}
      </BottomSheet>
    </>
  );
}
