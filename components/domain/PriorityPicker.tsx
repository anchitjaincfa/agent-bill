"use client";

import { cn } from "../ui/cn";
import type { PriorityValue, PriorityWeight } from "./types";

export interface PriorityPickerProps {
  values: readonly PriorityValue[];
  onChange: (values: PriorityValue[]) => void;
  className?: string;
}

const levels: ReadonlyArray<{ label: string; value: PriorityWeight }> = [
  { label: "Not", value: 0 },
  { label: "Somewhat", value: 1 },
  { label: "Very", value: 3 },
];

export function PriorityPicker({ values, onChange, className }: PriorityPickerProps) {
  const rawTotal = values.reduce((sum, item) => sum + item.weight, 0);

  return (
    <fieldset className={cn("space-y-5", className)}>
      <legend className="text-lg font-bold tracking-tight">Adjust illustrative priorities</legend>
      <p className="text-sm leading-6 text-slate-600">
        These choices alter only the on-page fictional calculation. They do not collect personal information.
      </p>
      <div className="space-y-5">
        {values.map((item) => {
          const groupName = `priority-${item.id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
          const normalized = rawTotal === 0 ? 0 : Math.round((item.weight / rawTotal) * 100);
          return (
            <fieldset key={item.id} className="rounded-xl border border-slate-200 p-4">
              <legend className="px-1 font-semibold text-slate-900">{item.label}</legend>
              <p id={`${groupName}-description`} className="mb-3 text-xs leading-5 text-slate-600">
                {item.description}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {levels.map((level) => {
                  const optionId = `${groupName}-${level.value}`;
                  return (
                    <label
                      key={level.value}
                      htmlFor={optionId}
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-2 py-2 text-center text-sm font-semibold",
                        item.weight === level.value
                          ? "border-slate-950 bg-slate-950 text-white"
                          : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
                      )}
                    >
                      <input
                        id={optionId}
                        type="radio"
                        name={groupName}
                        value={level.value}
                        checked={item.weight === level.value}
                        aria-describedby={`${groupName}-description`}
                        onChange={() => {
                          onChange(values.map((candidate) => (
                            candidate.id === item.id
                              ? { ...candidate, weight: level.value }
                              : { ...candidate }
                          )));
                        }}
                        className="sr-only"
                      />
                      {level.label}
                    </label>
                  );
                })}
              </div>
              <output
                aria-live="polite"
                className="mt-3 block text-xs font-semibold tabular-nums text-slate-600"
                data-normalized-priority={item.id}
              >
                Normalized share: {normalized}%
              </output>
            </fieldset>
          );
        })}
      </div>
      <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs leading-5 text-slate-700">
        Raw mapping: Not = 0, Somewhat = 1, Very = 3. The displayed shares are normalized across the current choices.
      </p>
    </fieldset>
  );
}
