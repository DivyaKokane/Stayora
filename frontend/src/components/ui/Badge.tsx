import React from "react";
import { cn } from "@/utils/format";

export type BadgeVariant =
  | "default"
  | "beige"
  | "navy"
  | "terracotta"
  | "success"
  | "warning"
  | "danger";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-ivory text-espresso border border-taupe/60",
  beige: "bg-beige text-espresso border border-taupe/40",
  navy: "bg-navy text-pure-white",
  terracotta: "bg-terracotta/15 text-[#7d5643] border border-terracotta/30",
  success: "bg-[#ebf5ef] text-success border border-success/25",
  warning: "bg-[#fbf3e6] text-warning border border-warning/25",
  danger: "bg-[#fbeceb] text-danger border border-danger/25",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "default",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-tight",
        BADGE_CLASSES[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
