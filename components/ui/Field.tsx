import { useId, type ReactNode } from "react";
import { cn } from "./cn";

export interface FieldProps {
  label: ReactNode;
  children: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  htmlFor?: string;
  required?: boolean;
  className?: string;
}

export function Field({ label, children, hint, error, htmlFor, required = false, className }: FieldProps) {
  const generatedId = useId();
  const hintId = hint ? `${generatedId}-hint` : undefined;
  const errorId = error ? `${generatedId}-error` : undefined;
  return (
    <div className={cn("space-y-2", className)} data-field-description={hintId} data-field-error={errorId}>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-900">
        {label}
        {required ? (
          <>
            <span aria-hidden="true" className="ml-1 text-red-700">*</span>
            <span className="sr-only"> (required)</span>
          </>
        ) : null}
      </label>
      {children}
      {hint ? <p id={hintId} className="text-sm leading-5 text-slate-600">{hint}</p> : null}
      {error ? <p id={errorId} role="alert" className="text-sm font-medium text-red-700">{error}</p> : null}
    </div>
  );
}

export const controlClassName =
  "min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-950 shadow-sm outline-none placeholder:text-slate-400 focus:border-slate-800 focus:ring-2 focus:ring-slate-800/20 disabled:cursor-not-allowed disabled:bg-slate-100";
