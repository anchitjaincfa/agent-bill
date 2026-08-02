"use client";

import { useId, type ReactNode } from "react";
import { cn } from "./cn";

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}
export interface RadioGroupProps {
  legend: ReactNode;
  name: string;
  value: string;
  options: RadioOption[];
  onChange: (value: string) => void;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  className?: string;
}

export function RadioGroup({
  legend, name, value, options, onChange, hint, error, required = false, className,
}: RadioGroupProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <fieldset className={cn("space-y-3", className)} aria-describedby={describedBy} aria-invalid={error ? true : undefined}>
      <legend className="text-sm font-semibold text-slate-900">
        {legend}{required ? <span className="sr-only"> (required)</span> : null}
      </legend>
      {hint ? <p id={hintId} className="text-sm leading-5 text-slate-600">{hint}</p> : null}
      <div className="grid gap-2">
        {options.map((option) => {
          const optionId = `${id}-${option.value.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
          const descriptionId = option.description ? `${optionId}-description` : undefined;
          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={cn(
                "flex min-h-12 cursor-pointer gap-3 rounded-xl border p-3 transition-colors",
                value === option.value ? "border-slate-900 bg-slate-50" : "border-slate-200 bg-white hover:border-slate-400",
                option.disabled && "cursor-not-allowed opacity-60",
              )}
            >
              <input
                id={optionId}
                type="radio"
                name={name}
                value={option.value}
                checked={value === option.value}
                disabled={option.disabled}
                required={required}
                aria-describedby={descriptionId}
                onChange={(event) => onChange(event.currentTarget.value)}
                className="mt-0.5 size-5 shrink-0 accent-slate-950"
              />
              <span className="space-y-1">
                <span className="block font-medium text-slate-950">{option.label}</span>
                {option.description ? (
                  <span id={descriptionId} className="block text-sm leading-5 text-slate-600">{option.description}</span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
      {error ? <p id={errorId} role="alert" className="text-sm font-medium text-red-700">{error}</p> : null}
    </fieldset>
  );
}
