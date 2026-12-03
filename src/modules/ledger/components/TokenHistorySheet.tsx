"use client";

import React from "react";
import { ArrowDownLeft, ArrowUpRight, RotateCcw } from "lucide-react";
import { BottomSheet } from "@/shared/ui/BottomSheet";

export interface LedgerItemDTO {
  id: string;
  amount: number;
  balanceAfter: number;
  reasonType: string;
  note: string;
  createdAt: string;
}

export function TokenHistorySheet({
  open,
  onClose,
  transactions,
}: {
  open: boolean;
  onClose: () => void;
  transactions: LedgerItemDTO[];
}) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Token History">
      {transactions.length === 0 ? (
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", padding: "12px 0" }}>
          No token transactions yet.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {transactions.map((tx) => {
            const isPositive = tx.amount > 0;
            const isRefund = tx.reasonType === "REWARD_REFUND";
            return (
              <div
                key={tx.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 14px",
                  borderRadius: 14,
                  background: "var(--bg-surface-warm)",
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 11,
                    background: isPositive
                      ? "var(--status-success-soft)"
                      : "var(--status-warning-soft)",
                    color: isPositive
                      ? "var(--status-success)"
                      : "var(--token-gold-deep)",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {isRefund ? (
                    <RotateCcw size={16} />
                  ) : isPositive ? (
                    <ArrowDownLeft size={16} />
                  ) : (
                    <ArrowUpRight size={16} />
                  )}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {tx.note}
                  </div>
                  <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                    {new Date(tx.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    · Balance: {tx.balanceAfter}
                  </div>
                </div>

                <div
                  className="tabular-nums"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 800,
                    fontSize: "0.94rem",
                    color: isPositive ? "var(--status-success)" : "var(--status-danger)",
                  }}
                >
                  {isPositive ? `+${tx.amount}` : tx.amount}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </BottomSheet>
  );
}
