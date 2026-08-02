"use client";

import { OfferCardBadge } from "../disclosure/OfferCardBadge";
import { Button } from "../ui/Button";
import { Card, CardBody, CardFooter, CardHeader } from "../ui/Card";
import type { FictionalOffer } from "./types";

export interface PolicyCardProps {
  offer: FictionalOffer;
  selected?: boolean;
  onCompare?: (offerId: string) => void;
  onInspect?: (offerId: string) => void;
}

function dollars(value: number): string {
  return `$${Math.max(0, Math.round(value)).toLocaleString("en-US")}`;
}

export function PolicyCard({
  offer,
  selected = false,
  onCompare,
  onInspect,
}: PolicyCardProps) {
  return (
    <article
      data-fictional-offer={offer.id}
      aria-label={`${offer.planName}, fictional demo offer`}
    >
      <Card elevated={selected} className={selected ? "border-slate-950 ring-2 ring-slate-950/10" : undefined}>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-600">
                {offer.fictionalCarrier} · fictional carrier
              </p>
              <h3 className="mt-1 text-xl font-bold tracking-tight">{offer.planName}</h3>
            </div>
            <OfferCardBadge fictionalCarrier={offer.fictionalCarrier} />
          </div>
        </CardHeader>
        <CardBody>
          <dl className="grid grid-cols-2 gap-4 border-y border-slate-200 py-4">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Monthly premium</dt>
              <dd className="mt-1 text-2xl font-bold">{dollars(offer.monthlyPremium)}</dd>
              <dd className="text-xs text-slate-500">fictional value</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Annual deductible</dt>
              <dd className="mt-1 text-2xl font-bold">{dollars(offer.annualDeductible)}</dd>
              <dd className="text-xs text-slate-500">fictional value</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm font-semibold text-slate-900">Illustrated features</p>
          <ul className="mt-2 space-y-2 text-sm leading-5 text-slate-700">
            {offer.features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span aria-hidden="true" className="text-emerald-700">✓</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </CardBody>
        {onCompare || onInspect ? (
          <CardFooter>
            {onCompare ? (
              <Button
                variant={selected ? "secondary" : "primary"}
                aria-pressed={selected}
                onClick={() => onCompare(offer.id)}
              >
                {selected ? "Remove from comparison" : "Add to comparison"}
              </Button>
            ) : null}
            {onInspect ? (
              <Button variant="quiet" onClick={() => onInspect(offer.id)}>
                Review fictional details
              </Button>
            ) : null}
          </CardFooter>
        ) : null}
      </Card>
    </article>
  );
}
