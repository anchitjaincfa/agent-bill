"use client";

import { useId } from "react";
import { cn } from "../ui/cn";

export interface CompareAcknowledgementProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}
export function CompareAcknowledgement({
  checked, onChange, disabled = false, className,
}: CompareAcknowledgementProps) {
  const descriptionId = useId();
  return (
    <label
      data-testid="disclosure-compare-acknowledgement"
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-describedby={descriptionId}
        onChange={(event) => onChange(event.currentTarget.checked)}
        className="mt-0.5 size-5 shrink-0 accent-amber-900"
      />
      <span>
        <span className="block text-sm font-bold">I understand this comparison is fictional</span>
        <span id={descriptionId} className="mt-1 block text-sm leading-5">
          It is an educational illustration, not a quote, recommendation, coverage determination, or insurance advice.
        </span>
      </span>
    </label>
  );
}
