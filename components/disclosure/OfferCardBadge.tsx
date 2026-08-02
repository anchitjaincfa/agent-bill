export interface OfferCardBadgeProps {
  fictionalCarrier: string;
}

export function OfferCardBadge({ fictionalCarrier }: OfferCardBadgeProps) {
  return (
    <span
      data-testid="disclosure-offer-card-badge"
      className="inline-flex max-w-full break-inside-avoid flex-col items-start rounded-lg border border-violet-300 bg-violet-50 px-2.5 py-1 text-violet-950 print:border-black print:bg-white print:text-black"
    >
      <span className="text-xs font-black uppercase tracking-wide">
        DEMO - NOT A QUOTE
      </span>
      <span className="mt-0.5 text-xs font-semibold">
        {fictionalCarrier} · fictional carrier
      </span>
    </span>
  );
}
