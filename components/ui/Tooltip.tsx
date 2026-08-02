import { cloneElement, useId, type ReactElement, type ReactNode } from "react";
import { cn } from "./cn";

interface TooltipTriggerProps {
  "aria-describedby"?: string;
}

export interface TooltipProps {
  content: ReactNode;
  children: ReactElement<TooltipTriggerProps>;
  className?: string;
  side?: "top" | "bottom";
}

export function Tooltip({ content, children, className, side = "top" }: TooltipProps) {
  const tooltipId = useId();
  const describedBy = [children.props["aria-describedby"], tooltipId].filter(Boolean).join(" ");

  return (
    <span className={cn("group relative inline-flex", className)}>
      {cloneElement(children, { "aria-describedby": describedBy })}
      <span
        id={tooltipId}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute left-1/2 z-50 w-max max-w-64 -translate-x-1/2 rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs font-medium leading-5 text-white opacity-0 shadow-lg transition-opacity",
          "group-hover:opacity-100 group-focus-within:opacity-100",
          side === "top" ? "bottom-[calc(100%+0.5rem)]" : "top-[calc(100%+0.5rem)]",
        )}
      >
        {content}
      </span>
    </span>
  );
}
