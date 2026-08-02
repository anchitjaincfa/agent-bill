export interface RibbonProps {
  compact?: boolean;
}

export function Ribbon({ compact = false }: RibbonProps) {
  return (
    <div
      data-testid="disclosure-ribbon"
      role="note"
      className={
        compact
          ? "border-b border-amber-300 bg-amber-50 px-3 py-1.5 text-center text-xs font-semibold text-amber-950"
          : "border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-center text-sm font-semibold text-amber-950"
      }
    >
      Fictional demo — educational comparison only. Not a quote or insurance advice.
    </div>
  );
}
