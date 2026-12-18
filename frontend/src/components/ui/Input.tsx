import React from "react";
import { cn } from "@/utils/format";

interface FieldWrapperProps {
  label?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  htmlFor?: string;
}

export function FieldWrapper({
  label,
  error,
  hint,
  children,
  htmlFor,
}: FieldWrapperProps) {
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-xs font-semibold uppercase tracking-wider text-espresso-muted"
        >
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-medium text-danger">{error}</p>
      ) : (
        hint && <p className="text-xs text-espresso-muted">{hint}</p>
      )}
    </div>
  );
}

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftAdornment?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, leftAdornment, id, ...props }, ref) => {
    return (
      <FieldWrapper label={label} error={error} hint={hint} htmlFor={id}>
        <div className="relative flex items-center">
          {leftAdornment && (
            <span className="pointer-events-none absolute left-3.5 text-espresso-muted">
              {leftAdornment}
            </span>
          )}
          <input
            ref={ref}
            id={id}
            className={cn(
              "h-11 w-full rounded-2xl border bg-pure-white px-4 text-sm text-espresso placeholder:text-espresso-muted/70 transition-colors focus:outline-none focus:ring-2 focus:ring-navy/20",
              error ? "border-danger" : "border-taupe/70 focus:border-navy",
              leftAdornment ? "pl-10" : "",
              className
            )}
            {...props}
          />
        </div>
      </FieldWrapper>
    );
  }
);
Input.displayName = "Input";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, id, children, ...props }, ref) => {
    return (
      <FieldWrapper label={label} error={error} hint={hint} htmlFor={id}>
        <select
          ref={ref}
          id={id}
          className={cn(
            "h-11 w-full rounded-2xl border bg-pure-white px-3.5 text-sm text-espresso transition-colors focus:outline-none focus:ring-2 focus:ring-navy/20",
            error ? "border-danger" : "border-taupe/70 focus:border-navy",
            className
          )}
          {...props}
        >
          {children}
        </select>
      </FieldWrapper>
    );
  }
);
Select.displayName = "Select";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    return (
      <FieldWrapper label={label} error={error} hint={hint} htmlFor={id}>
        <textarea
          ref={ref}
          id={id}
          className={cn(
            "w-full rounded-2xl border bg-pure-white p-3.5 text-sm text-espresso placeholder:text-espresso-muted/70 transition-colors focus:outline-none focus:ring-2 focus:ring-navy/20",
            error ? "border-danger" : "border-taupe/70 focus:border-navy",
            className
          )}
          {...props}
        />
      </FieldWrapper>
    );
  }
);
Textarea.displayName = "Textarea";
