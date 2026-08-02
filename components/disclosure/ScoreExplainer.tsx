import type { ReactNode } from "react";
import { cn } from "../ui/cn";

export interface ScoreExplainerProps {
  children?: ReactNode;
  className?: string;
}
export function ScoreExplainer({ children, className }: ScoreExplainerProps) {
  return (
    <details
      data-testid="disclosure-score-explainer"
      className={cn("group rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800", className)}
    >
      <summary className="cursor-pointer px-4 py-3 font-semibold text-slate-950 marker:text-slate-500">
        How this illustrative score is calculated
      </summary>
      <div className="space-y-2 border-t border-slate-200 px-4 py-3 leading-6">
        {children ?? (
          <>
            <p>
              Scores use only the fictional values and priorities shown on this page. Changing a priority can change the displayed order.
            </p>
            <p>
              A score is not a quote, quality judgment, coverage determination, recommendation, or prediction of eligibility.
            </p>
          </>
        )}
      </div>
    </details>
  );
}
