import React from "react";

export function EmptyState({
  emoji,
  title,
  description,
  action,
}: {
  emoji: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      className="kido-card"
      style={{
        textAlign: "center",
        padding: "32px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
      }}
    >
      <div style={{ fontSize: "2.2rem", lineHeight: 1 }}>{emoji}</div>
      <h3 style={{ fontSize: "1.02rem", fontWeight: 800 }}>{title}</h3>
      <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", maxWidth: 300 }}>
        {description}
      </p>
      {action ? <div style={{ marginTop: 6 }}>{action}</div> : null}
    </div>
  );
}
