import type { HTMLAttributes } from "react";
import { cn } from "../ui/cn";

export function OfferCardBadge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-testid="disclosure-offer-card-badge"
      className={cn(
        "inline-flex items-center rounded-full border border-violet-300 bg-violet-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-violet-950",
        className,
      )}
      {...props}
    >
      Fictional demo offer
    </span>
  );
}
