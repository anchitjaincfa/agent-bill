import type { HTMLAttributes } from "react";
import { cn } from "../ui/cn";

export function PrintWatermark({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      data-disclosure-channel="print-watermark"
      className={cn(
        "pointer-events-none fixed inset-0 z-[9999] hidden select-none items-center justify-center print:flex",
        className,
      )}
      {...props}
    >
      <p className="-rotate-12 border-8 border-slate-500/20 px-8 py-5 text-center text-4xl font-black uppercase tracking-widest text-slate-500/20">
        Fictional demo · Not a quote · Not insurance advice
      </p>
    </div>
  );
}
