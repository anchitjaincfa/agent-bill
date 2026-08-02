"use client";

import { cn } from "../ui/cn";
import type { PriorityValue } from "./types";

export interface PriorityPickerProps {
  values: readonly PriorityValue[];
  onChange: (values: PriorityValue[]) => void;
  className?: string;
}

function clampWeight(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function PriorityPicker({ values, onChange, className }: PriorityPickerProps) {
  const total = values.reduce((sum, item) => sum + clampWeight(item.weight), 0);
  return (
    <fieldset className={cn("space-y-5", className)}>
      <legend className="text-lg font-bold tracking-tight">Adjust illustrative priorities</legend>
      <p className="text-sm leading-6 text-slate-600">
        These controls change only the on-page fictional calculation. They do not collect personal information.
      </p>
      <div className="space-y-5">
        {values.map((item) => {
          const inputId = `priority-${item.id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
          return (
            <div key={item.id} className="space-y-2">
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor={inputId} className="font-semibold text-slate-900">{item.label}</label>
                <output htmlFor={inputId} className="text-sm font-bold tabular-nums text-slate-700">
                  {clampWeight(item.weight)}
                </output>
              </div>
              <input
                id={inputId}
                type="range"
                min={0}
                max={100}
                step={5}
                value={clampWeight(item.weight)}
                aria-describedby={`${inputId}-description`}
                onChange={(event) => {
                  const nextWeight = clampWeight(Number(event.currentTarget.value));
                  onChange(values.map((candidate) => (
                    candidate.id === item.id ? { ...candidate, weight: nextWeight } : { ...candidate }
                  )));
                }}
                className="h-2 w-full cursor-pointer accent-slate-950"
              />
              <p id={`${inputId}-description`} className="text-xs leading-5 text-slate-600">{item.description}</p>
            </div>
          );
        })}
      </div>
      <p aria-live="polite" className="rounded-lg bg-slate-100 px-3 py-2 text-xs leading-5 text-slate-700">
        Current raw weight total: <strong>{total}</strong>. Calculations normalize weights automatically.
      </p>
    </fieldset>
  );
}
