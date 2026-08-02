import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

export type CalloutTone = "info" | "caution" | "success" | "critical";
export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  tone?: CalloutTone;
  title?: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
}
const tones: Record<CalloutTone, string> = {
  info: "border-blue-200 bg-blue-50 text-blue-950",
  caution: "border-amber-300 bg-amber-50 text-amber-950",
  success: "border-emerald-200 bg-emerald-50 text-emerald-950",
  critical: "border-red-300 bg-red-50 text-red-950",
};
export function Callout({ tone = "info", title, icon, children, className, role, ...props }: CalloutProps) {
  return (
    <div
      role={role ?? (tone === "critical" ? "alert" : "note")}
      className={cn("flex gap-3 rounded-xl border p-4 text-sm leading-6", tones[tone], className)}
      {...props}
    >
      {icon ? <span aria-hidden="true" className="mt-0.5 shrink-0">{icon}</span> : null}
      <div className="min-w-0">{title ? <p className="font-bold">{title}</p> : null}<div>{children}</div></div>
    </div>
  );
}
