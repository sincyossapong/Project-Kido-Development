"use client";

import React, { useEffect } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export interface ToastState {
  type: "success" | "error";
  message: string;
}

export function Toast({
  toast,
  onClear,
}: {
  toast: ToastState | null;
  onClear: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClear, 3400);
    return () => clearTimeout(timer);
  }, [toast, onClear]);

  if (!toast) return null;

  return (
    <div
      role="status"
      className={`kido-toast ${
        toast.type === "success" ? "kido-toast-success" : "kido-toast-error"
      }`}
    >
      {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
      <span>{toast.message}</span>
    </div>
  );
}
