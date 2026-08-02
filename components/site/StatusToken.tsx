import { cn } from "@/components/ui";

export type BlueprintStatus =
  | "IN DEMO"
  | "NOT BUILT"
  | "REQUIRES LICENSED PARTNER";

const tones: Record<BlueprintStatus, string> = {
  "IN DEMO": "border-emerald-300/30 bg-emerald-300/10 text-emerald-200",
  "NOT BUILT": "border-amber-300/30 bg-amber-300/10 text-amber-100",
  "REQUIRES LICENSED PARTNER":
    "border-violet-300/30 bg-violet-300/10 text-violet-100",
};

export interface StatusTokenProps {
  status: BlueprintStatus;
  className?: string;
}

export function StatusToken({ status, className }: StatusTokenProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-1 text-[0.6875rem] font-black tracking-[0.08em]",
        tones[status],
        className,
      )}
    >
      {status}
    </span>
  );
}
