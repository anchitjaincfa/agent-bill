import type { HTMLAttributes } from "react";
import { cn } from "../ui/cn";

export interface RibbonProps extends HTMLAttributes<HTMLDivElement> {
  compact?: boolean;
}
export function Ribbon({ compact = false, className, ...props }: RibbonProps) {
  return (
    <div
      data-testid="disclosure-ribbon"
      role="note"
      className={cn(
        "border-b border-amber-300 bg-amber-50 text-center font-semibold text-amber-950",
        compact ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm",
        className,
      )}
      {...props}
    >
      Fictional demo — educational comparison only. Not a quote or insurance advice.
    </div>
  );
}
