import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/utils/format";

export interface StepItem {
  id: string;
  title: string;
}

interface StepperProps {
  steps: StepItem[];
  currentIndex: number;
  onStepClick?: (index: number) => void;
}

export function Stepper({ steps, currentIndex, onStepClick }: StepperProps) {
  const progressPercent = Math.round(((currentIndex + 1) / steps.length) * 100);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-navy">
          Step {currentIndex + 1} of {steps.length}: {steps[currentIndex]?.title}
        </span>
        <span className="font-medium text-espresso-muted tabular-nums">
          {progressPercent}% complete
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-beige">
        <div
          className="h-full rounded-full bg-navy transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Step pills on medium+ screens */}
      <div className="hidden sm:grid gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, index) => {
          const done = index < currentIndex;
          const active = index === currentIndex;
          const clickable = Boolean(onStepClick && index <= currentIndex);
          return (
            <button
              key={step.id}
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStepClick?.(index)}
              className={cn(
                "flex items-center gap-2 rounded-2xl px-3 py-2 text-left text-xs transition-colors",
                active
                  ? "bg-pure-white border border-navy text-navy font-semibold shadow-soft"
                  : done
                    ? "bg-beige/60 text-espresso font-medium hover:bg-beige cursor-pointer"
                    : "bg-ivory text-espresso-muted/75 border border-beige/60"
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  done
                    ? "bg-success text-pure-white"
                    : active
                      ? "bg-navy text-pure-white"
                      : "bg-beige text-espresso-muted"
                )}
              >
                {done ? <Check className="h-3 w-3" /> : index + 1}
              </span>
              <span className="truncate">{step.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
