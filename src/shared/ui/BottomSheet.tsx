"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="kido-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className="kido-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="kido-sheet-handle" />
        <div className="kido-sheet-header">
          <h2 style={{ fontSize: "1.12rem", fontWeight: 800 }}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="kido-btn kido-btn-soft kido-btn-sm"
            style={{ width: 36, padding: 0, borderRadius: "999px" }}
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
