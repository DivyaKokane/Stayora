"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useStayoraStore } from "@/lib/stayora-store";
import { cn } from "@/utils/format";

export function ToastContainer() {
  const { toasts, dismissToast } = useStayoraStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 sm:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "flex items-center gap-3 rounded-2xl px-4 py-3 shadow-floating border text-sm font-medium bg-pure-white text-espresso",
            toast.variant === "success" && "border-success/30",
            toast.variant === "info" && "border-navy/25",
            toast.variant === "warning" && "border-warning/35",
            toast.variant === "error" && "border-danger/35"
          )}
        >
          {toast.variant === "success" && (
            <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
          )}
          {toast.variant === "info" && (
            <Info className="h-4 w-4 text-navy shrink-0" />
          )}
          {(toast.variant === "warning" || toast.variant === "error") && (
            <AlertCircle
              className={cn(
                "h-4 w-4 shrink-0",
                toast.variant === "error" ? "text-danger" : "text-warning"
              )}
            />
          )}
          <span className="flex-1">{toast.title}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="rounded-full p-1 text-espresso-muted hover:bg-beige/60 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
