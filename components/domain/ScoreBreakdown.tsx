import { ScoreExplainer } from "../disclosure/ScoreExplainer";
import type { ScoreFactor } from "./types";

export interface ScoreBreakdownProps {
  factors: readonly ScoreFactor[];
  title?: string;
}

function bounded(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function ScoreBreakdown({
  factors,
  title = "Illustrative score breakdown",
}: ScoreBreakdownProps) {
  const totalWeight = factors.reduce((sum, factor) => sum + Math.max(0, factor.weight), 0);
  const weightedScore = factors.reduce((sum, factor) => {
    const max = Math.max(1, factor.maxScore);
    return sum + (bounded(factor.score, 0, max) / max) * Math.max(0, factor.weight);
  }, 0);
  const total = totalWeight === 0 ? 0 : Math.round((weightedScore / totalWeight) * 100);

  return (
    <section aria-labelledby="score-breakdown-title" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="score-breakdown-title" className="text-xl font-bold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm text-slate-600">Fictional inputs only</p>
        </div>
        <p className="text-right">
          <span className="block text-3xl font-black">{total}</span>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">out of 100</span>
        </p>
      </div>
      <ul className="space-y-4">
        {factors.map((factor) => {
          const max = Math.max(1, factor.maxScore);
          const percent = Math.round((bounded(factor.score, 0, max) / max) * 100);
          return (
            <li key={factor.id} className="space-y-1.5">
              <div className="flex justify-between gap-4 text-sm">
                <span className="font-semibold text-slate-900">{factor.label}</span>
                <span className="tabular-nums text-slate-600">{percent}% · weight {Math.max(0, factor.weight)}</span>
              </div>
              <div
                role="progressbar"
                aria-label={factor.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                className="h-2.5 overflow-hidden rounded-full bg-slate-200"
              >
                <div className="h-full rounded-full bg-slate-800" style={{ width: `${percent}%` }} />
              </div>
              <p className="text-xs leading-5 text-slate-600">{factor.explanation}</p>
            </li>
          );
        })}
      </ul>
      <ScoreExplainer>
        <p>
          Each displayed percentage is multiplied by its visible weight. The weighted values are added and normalized to 100.
        </p>
        <p>
          The result describes this fictional calculation only. It does not measure policy quality, coverage certainty, or future eligibility.
        </p>
      </ScoreExplainer>
    </section>
  );
}
