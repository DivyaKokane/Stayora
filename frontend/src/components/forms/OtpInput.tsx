"use client";

import React, { useRef } from "react";
import { cn } from "@/utils/format";

interface OtpInputProps {
  value: string;
  onChange: (val: string) => void;
  length?: number;
  hasError?: boolean;
}

export function OtpInput({
  value,
  onChange,
  length = 6,
  hasError = false,
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] || "");

  const updateAt = (index: number, char: string) => {
    const clean = char.replace(/\D/g, "");
    if (!clean) {
      const next = digits.map((d, i) => (i === index ? "" : d)).join("");
      onChange(next);
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, length);
      onChange(pasted);
      const focusIdx = Math.min(pasted.length, length - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = clean;
    onChange(nextDigits.join(""));
    if (index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-3">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={length}
          value={digit}
          aria-label={`OTP digit ${index + 1}`}
          onChange={(e) => updateAt(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          className={cn(
            "h-12 w-11 sm:h-14 sm:w-12 rounded-2xl border bg-pure-white text-center text-lg font-bold text-espresso tabular-nums transition-all focus:outline-none focus:ring-2 focus:ring-navy/25",
            hasError
              ? "border-danger text-danger"
              : digit
                ? "border-navy"
                : "border-taupe/80"
          )}
        />
      ))}
    </div>
  );
}
