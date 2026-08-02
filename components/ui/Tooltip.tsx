import { useId, type ReactNode } from "react";
import { cn } from "./cn";

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  className?: string;
  side?: "top" | "bottom";
}
export function Tooltip({ content, children, className, side = "top" }: TooltipProps) {
  const tooltipId = useId();
  return (
    <span className={cn("group relative inline-flex", className)}>
      <span aria-describedby={tooltipId} className="inline-flex">{children}</span>
      <span
        id={tooltipId}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute left-1/2 z-50 w-max max-w-64 -translate-x-1/2 rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs font-medium leading-5 text-white opacity-0 shadow-lg transition-opacity",
          "group-hover:opacity-100 group-focus-within:opacity-100",
          side === "top" ? "bottom-[calc(100%+0.5rem)]" : "top-[calc(100%+0.5rem)]",
        )}
      >{content}</span>
    </span>
  );
}
