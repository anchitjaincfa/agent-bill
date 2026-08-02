import { cn } from "@/components/ui";

export type BlueprintStatus =
  | "IN DEMO"
  | "NOT BUILT"
  | "REQUIRES LICENSED PARTNER";

export type StatusTokenSurface = "dark" | "light";

const tones: Record<
  BlueprintStatus,
  Record<StatusTokenSurface, string>
> = {
  "IN DEMO": {
    dark: "border-emerald-300/30 bg-emerald-300/10 text-emerald-200",
    light: "border-emerald-700/30 bg-emerald-50 text-emerald-800",
  },
  "NOT BUILT": {
    dark: "border-amber-300/30 bg-amber-300/10 text-amber-100",
    light: "border-amber-700/30 bg-amber-50 text-amber-900",
  },
  "REQUIRES LICENSED PARTNER": {
    dark: "border-violet-300/30 bg-violet-300/10 text-violet-100",
    light: "border-violet-700/30 bg-violet-50 text-violet-900",
  },
};

export interface StatusTokenProps {
  status: BlueprintStatus;
  surface?: StatusTokenSurface;
  className?: string;
}

export function StatusToken({
  status,
  surface = "dark",
  className,
}: StatusTokenProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-1 text-xs font-black tracking-[0.08em]",
        tones[status][surface],
        className,
      )}
    >
      {status}
    </span>
  );
}
