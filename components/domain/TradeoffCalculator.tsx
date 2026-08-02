"use client";

import { useMemo, useState } from "react";
import { ScoreExplainer } from "../disclosure/ScoreExplainer";
import { Callout } from "../ui/Callout";
import { Card, CardBody, CardHeader } from "../ui/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableHead,
  TableHeaderCell,
} from "../ui/Table";
import { PriorityPicker } from "./PriorityPicker";
import type { FictionalOffer, PriorityValue } from "./types";

export interface TradeoffWeights {
  monthlyCost: number;
  deductible: number;
  coverageBreadth: number;
}
export interface TradeoffCalculatorProps {
  offers: readonly FictionalOffer[];
  initialWeights?: Partial<TradeoffWeights>;
}

const defaults: TradeoffWeights = {
  monthlyCost: 40,
  deductible: 30,
  coverageBreadth: 30,
};

function normalize(value: number, min: number, max: number): number {
  if (max === min) return 50;
  return ((value - min) / (max - min)) * 100;
}
function dollars(value: number): string {
  return `$${Math.max(0, Math.round(value)).toLocaleString("en-US")}`;
}

export function TradeoffCalculator({ offers, initialWeights }: TradeoffCalculatorProps) {
  const [weights, setWeights] = useState<TradeoffWeights>({ ...defaults, ...initialWeights });

  const rows = useMemo(() => {
    if (offers.length === 0) return [];
    const premiums = offers.map((offer) => offer.monthlyPremium);
    const deductibles = offers.map((offer) => offer.annualDeductible);
    const minPremium = Math.min(...premiums);
    const maxPremium = Math.max(...premiums);
    const minDeductible = Math.min(...deductibles);
    const maxDeductible = Math.max(...deductibles);
    const totalWeight = Math.max(0, weights.monthlyCost) + Math.max(0, weights.deductible) + Math.max(0, weights.coverageBreadth);

    return offers
      .map((offer) => {
        const costValue = 100 - normalize(offer.monthlyPremium, minPremium, maxPremium);
        const deductibleValue = 100 - normalize(offer.annualDeductible, minDeductible, maxDeductible);
        const coverageValue = Math.min(100, Math.max(0, offer.coverageScore));
        const points =
          costValue * Math.max(0, weights.monthlyCost) +
          deductibleValue * Math.max(0, weights.deductible) +
          coverageValue * Math.max(0, weights.coverageBreadth);
        return { offer, score: totalWeight === 0 ? 0 : Math.round(points / totalWeight) };
      })
      .sort((a, b) => b.score - a.score || a.offer.id.localeCompare(b.offer.id));
  }, [offers, weights]);

  const pickerValues: PriorityValue[] = [
    { id: "monthlyCost", label: "Lower fictional monthly cost", description: "Gives more weight to lower displayed premium values.", weight: weights.monthlyCost },
    { id: "deductible", label: "Lower fictional deductible", description: "Gives more weight to lower displayed deductible values.", weight: weights.deductible },
    { id: "coverageBreadth", label: "Illustrated coverage breadth", description: "Gives more weight to the supplied fictional coverage score.", weight: weights.coverageBreadth },
  ];

  return (
    <section aria-labelledby="tradeoff-calculator-title" className="space-y-5">
      <Card>
        <CardHeader>
          <h2 id="tradeoff-calculator-title" className="text-xl font-bold tracking-tight">
            Fictional trade-off calculator
          </h2>
          <p className="text-sm leading-6 text-slate-600">
            Explore how explicit weights alter an educational ordering. Nothing is submitted or saved.
          </p>
        </CardHeader>
        <CardBody>
          <PriorityPicker
            values={pickerValues}
            onChange={(next) => {
              const byId = Object.fromEntries(next.map((item) => [item.id, item.weight]));
              setWeights({
                monthlyCost: byId.monthlyCost ?? 0,
                deductible: byId.deductible ?? 0,
                coverageBreadth: byId.coverageBreadth ?? 0,
              });
            }}
          />
        </CardBody>
      </Card>

      {rows.length === 0 ? (
        <Callout tone="info" title="No fictional offers to calculate">
          Add demo fixtures to display the illustrative calculation.
        </Callout>
      ) : (
        <TableFrame aria-live="polite">
          <Table>
            <caption className="sr-only">Illustrative ordering of fictional demo offers</caption>
            <TableHead>
              <tr>
                <TableHeaderCell>Displayed order</TableHeaderCell>
                <TableHeaderCell>Fictional demo offer</TableHeaderCell>
                <TableHeaderCell>Monthly premium</TableHeaderCell>
                <TableHeaderCell>Deductible</TableHeaderCell>
                <TableHeaderCell>Illustrative score</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {rows.map(({ offer, score }, index) => (
                <tr key={offer.id} data-fictional-offer={offer.id}>
                  <TableCell className="font-bold tabular-nums">{index + 1}</TableCell>
                  <TableHeaderCell scope="row">
                    {offer.planName}
                    <span className="block text-xs font-semibold text-violet-800">Fictional demo offer</span>
                  </TableHeaderCell>
                  <TableCell>{dollars(offer.monthlyPremium)}</TableCell>
                  <TableCell>{dollars(offer.annualDeductible)}</TableCell>
                  <TableCell className="font-bold tabular-nums">{score} / 100</TableCell>
                </tr>
              ))}
            </TableBody>
          </Table>
        </TableFrame>
      )}

      <ScoreExplainer>
        <p>
          Cost and deductible values are scaled only against the fictional offers currently shown; lower values receive higher component points. Coverage uses the supplied demo score.
        </p>
        <p>
          The visible weights are normalized, component points are added, and ties use a stable fixture ID. This ordering is not a quote, quality judgment, or coverage determination.
        </p>
      </ScoreExplainer>
    </section>
  );
}
