"use client";

import Link from "next/link";
import { CARRIERS } from "@/fixtures/carriers";
import { useEffect, useState } from "react";

import {
  CompareAcknowledgement,
  OfferCardBadge,
  ScoreExplainer,
} from "@/components/disclosure";
import {
  COVERAGE_KEYS,
  COVERAGE_LABELS,
  useFlow,
  type ClarificationKey,
  type Criterion,
} from "@/components/providers/FlowProvider";
import { Button } from "@/components/ui/Button";
import { Callout } from "@/components/ui/Callout";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/Card";
import { controlClassName } from "@/components/ui/Field";
import {
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableHead,
  TableHeaderCell,
} from "@/components/ui/Table";
import type { AppRoute } from "@/lib/flow";
import type { ComparisonOfferId, CoverageKey, Policy } from "@/lib/schema";
import { FlowShell } from "./FlowShell";

const criteria: ReadonlyArray<{ id: Criterion; label: string; help: string }> = [
  { id: "annualPremium", label: "Lower annual premium", help: "Uses the displayed annual sample premium." },
  { id: "deductible", label: "Lower aggregate policy deductible", help: "Uses the displayed aggregate policy deductible." },
  { id: "mustHaveMatch", label: "Must-have coverage match", help: "Checks only coverages you explicitly mark as required." },
];
const clarificationQuestions: ReadonlyArray<{
  key: ClarificationKey;
  title: string;
  prompt: string;
  options: ReadonlyArray<{ value: string; label: string; effect: string }>;
}> = [
  {
    key: "financed", title: "Loan or lease", prompt: "Is the sample vehicle financed or leased?",
    options: [
      { value: "yes", label: "Yes", effect: "Adds loan / lease gap to the reviewed inputs." },
      { value: "no", label: "No", effect: "Leaves loan / lease gap out of the reviewed inputs." },
    ],
  },
  {
    key: "replacementTransport", title: "Replacement transport", prompt: "Would you need a rental after a covered event?",
    options: [
      { value: "yes", label: "Yes", effect: "Adds rental reimbursement to the reviewed inputs." },
      { value: "no", label: "No", effect: "Leaves rental reimbursement out of the reviewed inputs." },
    ],
  },
  {
    key: "roadsideReliance", title: "Roadside support", prompt: "Would roadside help be important for this scenario?",
    options: [
      { value: "yes", label: "Yes", effect: "Adds roadside assistance to the reviewed inputs." },
      { value: "no", label: "No", effect: "Leaves roadside assistance out of the reviewed inputs." },
    ],
  },
  {
    key: "repairChoice", title: "Repair choice", prompt: "Which repair access should the reviewed input reflect?",
    options: [
      { value: "any-shop", label: "Any repair shop", effect: "Changes the reviewed repair-model input to any shop." },
      { value: "network-only", label: "A listed network", effect: "Keeps the source policy's repair model." },
    ],
  },
  {
    key: "renewalWindow", title: "Renewal timing", prompt: "When is the sample policy's renewal window?",
    options: [
      { value: "under-30", label: "Within 30 days", effect: "Shows the shortest preparation timeline later." },
      { value: "30-60", label: "30–60 days", effect: "Shows a balanced preparation timeline later." },
      { value: "over-60", label: "More than 60 days", effect: "Shows the longest preparation timeline later." },
    ],
  },
];

function dollars(cents: number | null): string {
  if (cents === null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100);
}
function inputDollars(cents: number | null): string { return cents === null ? "" : String(cents / 100); }
function fictionalCarrier(policy: Policy): string {
  return CARRIERS.find((carrier) => carrier.id === policy.carrierId)?.displayName ?? "Fictional carrier - Sample";
}
function coverageSummary(current: Policy | null, offer: Policy) {
  if (!current) return { added: 0, missing: 0 };
  return COVERAGE_KEYS.reduce((acc, key) => {
    if (!current.coverages[key] && offer.coverages[key]) acc.added += 1;
    if (current.coverages[key] && !offer.coverages[key]) acc.missing += 1;
    return acc;
  }, { added: 0, missing: 0 });
}

function Heading({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
  return (
    <header className="mb-8 max-w-3xl text-white">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">{eyebrow}</p>
      <h1 className="mt-3 text-4xl font-black tracking-[-0.04em] sm:text-5xl">{title}</h1>
      <p className="mt-4 text-base leading-7 text-slate-300 sm:text-lg">{copy}</p>
    </header>
  );
}

function WhatThisIs() {
  const { begin } = useFlow();
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_.8fr]">
      <section className="text-white">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-300">A transparent comparison walkthrough</p>
        <h1 className="mt-5 max-w-4xl text-5xl font-black tracking-[-0.055em] sm:text-7xl">See the trade-offs before you see the order.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">Start from one of five pre-parsed auto-policy scenarios, correct the visible inputs, rank what matters, and inspect how every sample offer earned its position.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={begin} className="bg-emerald-300 text-slate-950 hover:bg-emerald-200">Start the walkthrough <span aria-hidden="true">→</span></Button>
          <Link href="/manage" className="inline-flex min-h-12 items-center rounded-xl border border-white/20 px-5 py-2.5 font-semibold hover:bg-white/10">Manage a saved session</Link>
        </div>
      </section>
      <Card elevated className="overflow-hidden border-0 bg-white">
        <CardHeader className="bg-gradient-to-br from-emerald-50 to-cyan-50">
          <p className="text-sm font-black text-emerald-900">The walkthrough keeps four things visible</p>
        </CardHeader>
        <CardBody className="pt-6">
          <ol className="space-y-5">
            {[
              ["01", "Source", "Pick a fictional policy persona instead of uploading personal documents."],
              ["02", "Corrections", "Every changed extracted value gets an edited marker."],
              ["03", "Priorities", "Nothing is preselected; your ordinal choices drive the score."],
              ["04", "Reasoning", "See scored factors beside unscored extras and exclusions."],
            ].map(([number, label, text]) => (
              <li key={number} className="flex gap-4">
                <span className="text-sm font-black text-emerald-700">{number}</span>
                <div><p className="font-bold">{label}</p><p className="mt-1 text-sm leading-6 text-slate-600">{text}</p></div>
              </li>
            ))}
          </ol>
        </CardBody>
      </Card>
    </div>
  );
}

function PersonaPicker() {
  const { samples, selectPersona, state } = useFlow();
  return (
    <>
      <Heading eyebrow="Step 1 · Source" title="Choose a pre-parsed policy scenario." copy="Five deliberately different personas let you explore the full flow without entering names, addresses, vehicle IDs, or real policy documents." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" data-testid="persona-grid">
        {samples.map((sample, index) => (
          <Card key={sample.id} data-testid="persona-card" elevated={state?.selectedCurrentSampleId === sample.id} className="flex h-full flex-col">
            <CardHeader>
              <div className="flex items-start justify-between gap-3"><p className="text-xs font-black uppercase tracking-wider text-emerald-700">Scenario {index + 1}</p><span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">Auto</span></div>
              <h2 className="text-xl font-black tracking-tight">{sample.personaLabel}</h2>
              <p className="text-sm leading-6 text-slate-600">{sample.scenario}</p>
            </CardHeader>
            <CardBody className="mt-auto">
              <dl className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-sm">
                <div><dt className="text-slate-500">Annual</dt><dd className="font-bold">{dollars(sample.policy.annualPremiumCents)}</dd></div>
                <div><dt className="text-slate-500">Aggregate policy deductible</dt><dd className="font-bold">{dollars(sample.policy.deductibleCents)}</dd></div>
              </dl>
              <Button fullWidth className="mt-4" onClick={() => selectPersona(sample.id)}>Use this scenario</Button>
            </CardBody>
          </Card>
        ))}
      </div>
    </>
  );
}

function ExtractionReview() {
  const { extraction, selectedSample, updatePolicyAmount, updateTerm, go } = useFlow();
  if (!selectedSample || !extraction) return <Loading />;
  const marker = (edited: boolean) => edited ? <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-black text-blue-800" data-testid="edited-marker">Edited</span> : <span className="text-xs font-semibold text-slate-400">Parsed</span>;
  return (
    <>
      <Heading eyebrow="Step 2 · Review" title="Correct the pre-parsed inputs." copy="Toggle coverage presence and edit its own limit or deductible. Changes are marked in place so you can audit what moved away from the source scenario." />
      <Card elevated>
        <CardHeader><h2 className="text-xl font-black">Policy amounts</h2><p className="text-sm text-slate-600">Displayed as annual sample values.</p></CardHeader>
        <CardBody className="grid gap-5 md:grid-cols-2">
          {(["annualPremiumCents", "deductibleCents"] as const).map((key) => {
            const edited = key === "annualPremiumCents" ? extraction.annualPremiumEdited : extraction.deductibleEdited;
            return <label key={key} className="space-y-2"><span className="flex items-center justify-between gap-2 text-sm font-bold"><span>{key === "annualPremiumCents" ? "Annual premium" : "Aggregate policy deductible"}</span>{marker(edited)}</span><span className="relative block"><span className="absolute left-3 top-2.5 text-slate-500">$</span><input aria-label={key === "annualPremiumCents" ? "Annual premium" : "Aggregate policy deductible"} type="number" min="0" step="50" className={`${controlClassName} pl-7`} value={inputDollars(extraction[key])} onChange={(event) => updatePolicyAmount(key, Number(event.currentTarget.value) * 100)} /></span></label>;
          })}
        </CardBody>
      </Card>
      <div className="mt-6 space-y-3">
        {COVERAGE_KEYS.map((key) => {
          const term = extraction.terms[key];
          return (
            <Card key={key} className={term.edited ? "border-blue-300" : undefined}>
              <CardBody className="grid gap-4 pt-5 md:grid-cols-[1.25fr_1fr_1fr] md:items-end">
                <label className="flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" checked={term.present} onChange={(event) => updateTerm(key, { present: event.currentTarget.checked, limitCents: term.limitCents, deductibleCents: term.deductibleCents })} className="size-5 accent-slate-950" /><span><span className="block font-bold">{COVERAGE_LABELS[key]}</span>{marker(term.edited)}</span></label>
                <label className="space-y-2 text-sm font-bold"><span>Coverage limit</span><span className="relative block"><span className="absolute left-3 top-2.5 text-slate-500">$</span><input aria-label={`${COVERAGE_LABELS[key]} limit`} type="number" min="0" step="500" disabled={!term.present} placeholder="Not specified" className={`${controlClassName} pl-7`} value={inputDollars(term.limitCents)} onChange={(event) => updateTerm(key, { limitCents: event.currentTarget.value ? Number(event.currentTarget.value) * 100 : null })} /></span></label>
                <label className="space-y-2 text-sm font-bold"><span>Coverage deductible</span><span className="relative block"><span className="absolute left-3 top-2.5 text-slate-500">$</span><input aria-label={`${COVERAGE_LABELS[key]} deductible`} type="number" min="0" step="50" disabled={!term.present} placeholder="Not specified" className={`${controlClassName} pl-7`} value={inputDollars(term.deductibleCents)} onChange={(event) => updateTerm(key, { deductibleCents: event.currentTarget.value ? Number(event.currentTarget.value) * 100 : null })} /></span></label>
              </CardBody>
            </Card>
          );
        })}
      </div>
      <div className="mt-6 flex justify-end"><Button size="lg" onClick={() => go("/clarify")}>Looks right — clarify context</Button></div>
    </>
  );
}

function Clarify() {
  const { clarifications, setClarification, go } = useFlow();
  const complete = clarificationQuestions.every((question) => Boolean(clarifications[question.key]));
  return (
    <>
      <Heading eyebrow="Step 3 · Clarify" title="Answer five questions that change the inputs." copy="Each answer names its immediate effect. You can go back to the review screen to inspect the coverage changes." />
      <div className="space-y-4">
        {clarificationQuestions.map((question, index) => (
          <Card key={question.key}>
            <CardHeader><p className="text-xs font-black uppercase tracking-wide text-emerald-700">Question {index + 1} · {question.title}</p><h2 className="text-lg font-black">{question.prompt}</h2></CardHeader>
            <CardBody><div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={question.prompt}>{question.options.map((option) => {
              const selected = clarifications[question.key] === option.value;
              return <label key={option.value} className={selected ? "cursor-pointer rounded-xl border-2 border-slate-950 bg-slate-50 p-4 focus-within:outline focus-within:outline-4 focus-within:outline-offset-2 focus-within:outline-emerald-600" : "cursor-pointer rounded-xl border border-slate-200 p-4 hover:border-slate-400 focus-within:outline focus-within:outline-4 focus-within:outline-offset-2 focus-within:outline-emerald-600"}><input type="radio" className="sr-only" name={question.key} value={option.value} checked={selected} onChange={() => setClarification(question.key, option.value)} /><span className="font-bold">{option.label}</span><span className="mt-1 block text-sm leading-5 text-slate-600">{option.effect}</span></label>;
            })}</div></CardBody>
          </Card>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><Link href="/extraction" className="font-bold text-white underline underline-offset-4">Review changed inputs</Link><Button size="lg" disabled={!complete} onClick={() => go("/priorities")}>{complete ? "Set priorities" : "Answer all five to continue"}</Button></div>
    </>
  );
}

function Priorities() {
  const { savePriorities, state } = useFlow();
  const savedPriorities = state?.priorities;
  const [assignments, setAssignments] = useState<Record<Criterion, 0 | 1 | 2 | null>>(() =>
    Object.fromEntries(
      criteria.map(({ id }) => {
        const weight = savedPriorities?.weights[id];
        return [id, weight === 3 ? 0 : weight === 1 ? 1 : weight === 0 ? 2 : null];
      }),
    ) as Record<Criterion, 0 | 1 | 2 | null>,
  );
  const [mustHaves, setMustHaves] = useState<CoverageKey[]>(() => [
    ...(savedPriorities?.mustHaveCoverages ?? []),
  ]);
  const assignRank = (criterion: Criterion, rank: 0 | 1 | 2) => {
    setAssignments((current) => {
      const next = { ...current };
      const previousRank = current[criterion];
      const displaced = criteria.find((candidate) => candidate.id !== criterion && current[candidate.id] === rank)?.id;
      next[criterion] = rank;
      if (displaced) next[displaced] = previousRank;
      return next;
    });
  };
  const order = criteria
    .filter((criterion) => assignments[criterion.id] !== null)
    .sort((left, right) => (assignments[left.id] ?? 99) - (assignments[right.id] ?? 99))
    .map((criterion) => criterion.id);
  return (
    <>
      <Heading eyebrow="Step 4 · Priorities" title="Create an order—there are no defaults." copy="Assign every scored criterion a unique first, second, or third position. Saved choices return when you edit them; a new walkthrough starts empty. Choosing no must-haves is supported." />
      <div className="grid gap-6 lg:grid-cols-[.95fr_1.05fr]">
        <Card elevated><CardHeader><h2 className="text-xl font-black">Ordinal scoring priorities</h2><p className="text-sm leading-6 text-slate-600">First maps to weight 3, second to 1, and third to 0. Assigning an occupied position swaps the other criterion into the prior position.</p></CardHeader><CardBody className="space-y-4">{criteria.map((criterion) => {
          const currentRank = assignments[criterion.id];
          return <fieldset key={criterion.id} className="rounded-xl border border-slate-200 p-4"><legend className="px-1 font-bold">{criterion.label}</legend><p className="mb-3 text-sm text-slate-600">{criterion.help}</p><div className="grid grid-cols-3 gap-2">{([0,1,2] as const).map((rank) => <label key={rank} className={currentRank === rank ? "cursor-pointer rounded-lg bg-slate-950 px-3 py-2 text-center text-sm font-bold text-white focus-within:outline focus-within:outline-4 focus-within:outline-offset-2 focus-within:outline-emerald-600" : "cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-bold focus-within:outline focus-within:outline-4 focus-within:outline-offset-2 focus-within:outline-emerald-600"}><input className="sr-only" type="radio" name={`rank-${criterion.id}`} checked={currentRank === rank} onChange={() => assignRank(criterion.id, rank)} />{rank + 1}{rank === 0 ? "st" : rank === 1 ? "nd" : "rd"}</label>)}</div></fieldset>;
        })}</CardBody></Card>
        <Card elevated><CardHeader><h2 className="text-xl font-black">Coverage must-haves</h2><p className="text-sm leading-6 text-slate-600">Zero selections is valid. In that state, the must-have criterion is inactive and cannot add or remove points.</p></CardHeader><CardBody className="grid gap-2 sm:grid-cols-2">{COVERAGE_KEYS.map((key) => <label key={key} className={mustHaves.includes(key) ? "flex cursor-pointer gap-3 rounded-xl border-2 border-emerald-700 bg-emerald-50 p-3" : "flex cursor-pointer gap-3 rounded-xl border border-slate-200 p-3"}><input type="checkbox" checked={mustHaves.includes(key)} onChange={() => setMustHaves((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key])} className="mt-0.5 size-5 accent-emerald-800" /><span className="font-semibold">{COVERAGE_LABELS[key]}</span></label>)}</CardBody></Card>
      </div>
      <p className="mt-5 min-h-5 text-sm font-semibold text-slate-300" aria-live="polite">{order.length ? `Current order: ${order.map((id, index) => `${index + 1}. ${criteria.find((item) => item.id === id)?.label}`).join(" · ")}` : "No scoring positions selected yet."}</p>
      <div className="mt-6 flex justify-end"><Button size="lg" disabled={order.length !== 3} onClick={() => savePriorities(order, mustHaves)}>{order.length === 3 ? "Review acknowledgement" : `Choose ${3 - order.length} more position${3 - order.length === 1 ? "" : "s"}`}</Button></div>
    </>
  );
}

function Acknowledge() {
  const { acknowledge } = useFlow();
  const [checked, setChecked] = useState(false);
  return (
    <div className="mx-auto max-w-2xl">
      <Heading eyebrow="One acknowledgement" title="A clear pause before comparison." copy="The next screen orders all eight sample offers from your stated priorities and keeps the score mechanics inspectable." />
      <Card elevated><CardHeader><h2 className="text-xl font-black">Before showing the ordered offers</h2><p className="text-sm leading-6 text-slate-600">Confirm the single statement below. There are no bundled permissions or marketing choices.</p></CardHeader><CardBody><CompareAcknowledgement checked={checked} onChange={setChecked} /></CardBody><CardFooter className="justify-end"><Button size="lg" disabled={!checked} onClick={acknowledge}>Show all eight offers</Button></CardFooter></Card>
    </div>
  );
}

function EdgeState({ state }: { state: string | null }) {
  if (!state) return null;
  const messages: Record<string, string> = {
    "all-zero": "All-zero-weight explanation: when every active requested weight is zero, the ranking engine uses equal effective weights.",
    "ties": "Tie rule: if two totals are equal, lower annual premium and then stable offer ID determine the order.",
    "storage-unavailable": "Storage fallback explanation: if browser storage is unavailable, the flow stays usable in memory and explains refresh and export limits.",
    "zero-must-have": "Zero-must-have explanation: when none are selected, coverage match is inactive and contributes no score.",
  };
  return messages[state] ? <Callout tone="info" className="mb-6" data-testid={`edge-${state}`}>{messages[state]}</Callout> : null;
}

function Compare({ edgeState }: { edgeState: string | null }) {
  const { ranked, state, toggleOffer, currentPolicy, go } = useFlow();
  const current = currentPolicy();
  return (
    <>
      <Heading eyebrow="Step 5 · Compare" title="All eight offers, ordered with reasons." copy="Every card shows its score drivers, coverage delta, and separate unscored extras and exclusions. Select up to three for your own review shortlist." />
      <EdgeState state={edgeState ?? (state?.priorities?.mustHaveCoverages.length === 0 ? "zero-must-have" : null)} />
      <div className="mb-6"><ScoreExplainer><p>Each active component is normalized to 0–100 across these eight offers, multiplied by its visible weight, then divided by the total effective weight.</p><p>If every active requested weight is zero, equal effective weights prevent an empty calculation. Equal totals use lower annual premium and then stable offer ID.</p><p>Extras, exclusions, carrier identity, service model, and repair model are displayed but never scored.</p></ScoreExplainer></div>
      <div className="grid gap-5 lg:grid-cols-2" data-testid="offer-grid">
        {ranked.map((entry) => {
          const { policy, breakdown } = entry;
          const delta = coverageSummary(current, policy);
          const selected = state?.selectedPolicyIds.includes(policy.id as ComparisonOfferId) ?? false;
          return (
            <article key={policy.id} data-testid="offer-card" data-offer-id={policy.id} data-fictional-offer={policy.id}>
              <Card elevated={entry.rank <= 3} className="h-full overflow-hidden">
                <div className="flex items-center justify-between bg-slate-950 px-5 py-3 text-white"><span className="text-sm font-black uppercase tracking-wide">Order {entry.rank}</span><span className="text-2xl font-black tabular-nums">{Math.round(entry.totalScore)}<span className="text-sm text-slate-400"> / 100</span></span></div>
                <CardHeader><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-slate-500">{policy.serviceModel.replace("-", " ")} service</p><h2 className="mt-1 text-2xl font-black tracking-tight">{policy.displayName}</h2></div><OfferCardBadge fictionalCarrier={fictionalCarrier(policy)} /></div></CardHeader>
                <CardBody>
                  <dl className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4"><div><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">Annual premium</dt><dd className="mt-1 text-xl font-black">{dollars(policy.annualPremiumCents)}</dd></div><div><dt className="text-xs font-bold uppercase tracking-wide text-slate-500">Aggregate policy deductible</dt><dd className="mt-1 text-xl font-black">{dollars(policy.deductibleCents)}</dd></div></dl>
                  <div className="mt-5"><p className="text-sm font-black">Why this score</p><ul className="mt-2 space-y-2">{(["annualPremium","deductible","mustHaveMatch"] as const).map((criterion) => {
                    const item = breakdown[criterion];
                    return <li key={criterion} className="grid grid-cols-[1fr_auto] gap-3 text-sm"><span className={item.active ? "text-slate-700" : "text-slate-600"}>{criteria.find((candidate) => candidate.id === criterion)?.label}{!item.active ? " · inactive" : ""}</span><span className="font-bold tabular-nums">{item.score === null ? "—" : `${Math.round(item.score)} × ${item.effectiveWeight}`}</span></li>;
                  })}</ul></div>
                  <div className="mt-5 grid grid-cols-2 gap-3 text-sm"><div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3"><span className="block text-xl font-black text-emerald-900">+{delta.added}</span><span className="text-emerald-900">coverages added</span></div><div className={delta.missing ? "rounded-xl border border-amber-300 bg-amber-50 p-3" : "rounded-xl border border-slate-200 bg-slate-50 p-3"}><span className="block text-xl font-black">−{delta.missing}</span><span>current coverages missing</span></div></div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2"><div><p className="text-xs font-black uppercase tracking-wide text-slate-500">Unscored extras</p><ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-700">{policy.extraCoverages.map((item) => <li key={item}>{item}</li>)}</ul></div><div><p className="text-xs font-black uppercase tracking-wide text-slate-500">Unscored exclusions</p><ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-700">{policy.exclusions.map((item) => <li key={item}>{item}</li>)}</ul></div></div>
                </CardBody>
                <CardFooter><Link href={`/offer/${policy.id}`} className="inline-flex min-h-11 items-center rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Inspect details</Link><Button variant="secondary" aria-pressed={selected} disabled={!selected && (state?.selectedPolicyIds.length ?? 0) >= 3} onClick={() => toggleOffer(policy.id as ComparisonOfferId)}>{selected ? "Remove from shortlist" : (state?.selectedPolicyIds.length ?? 0) >= 3 ? "Shortlist full" : "Shortlist"}</Button></CardFooter>
              </Card>
            </article>
          );
        })}
      </div>
      <div className="mt-8 flex flex-wrap justify-between gap-3"><Link href="/priorities" className="font-bold text-white underline underline-offset-4">Change priorities</Link><Button size="lg" onClick={() => go("/switching")}>Read the switching guide</Button></div>
    </>
  );
}

function OfferDetail({ id }: { id: string }) {
  const { ranked, currentPolicy, toggleOffer, state } = useFlow();
  const entry = ranked.find((candidate) => candidate.policy.id === id);
  if (!entry) return <NotFoundOffer />;
  const policy = entry.policy;
  const current = currentPolicy();
  const selected = state?.selectedPolicyIds.includes(policy.id as ComparisonOfferId) ?? false;
  return (
    <>
      <Link href="/compare" className="mb-6 inline-flex font-bold text-white underline underline-offset-4">← Back to all offers</Link>
      <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
        <Card elevated data-fictional-offer={policy.id}><CardHeader><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-black uppercase tracking-wide text-emerald-700">Order {entry.rank} · {Math.round(entry.totalScore)} / 100</p><h1 className="mt-2 text-3xl font-black tracking-tight">{policy.displayName}</h1></div><OfferCardBadge fictionalCarrier={fictionalCarrier(policy)} /></div></CardHeader><CardBody><dl className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4"><div><dt className="text-sm text-slate-500">Annual premium</dt><dd className="text-2xl font-black">{dollars(policy.annualPremiumCents)}</dd></div><div><dt className="text-sm text-slate-500">Aggregate policy deductible</dt><dd className="text-2xl font-black">{dollars(policy.deductibleCents)}</dd></div><div><dt className="text-sm text-slate-500">Service</dt><dd className="font-bold capitalize">{policy.serviceModel.replace("-", " ")}</dd></div><div><dt className="text-sm text-slate-500">Repair access</dt><dd className="font-bold capitalize">{policy.repairModel.replace("-", " ")}</dd></div></dl><Button className="mt-5" variant={selected ? "secondary" : "primary"} onClick={() => toggleOffer(policy.id as ComparisonOfferId)}>{selected ? "Remove from shortlist" : "Add to shortlist"}</Button></CardBody></Card>
        <Card><CardHeader><h2 className="text-xl font-black">Score factors</h2></CardHeader><CardBody><ul className="space-y-4">{(["annualPremium","deductible","mustHaveMatch"] as const).map((criterion) => { const item=entry.breakdown[criterion]; return <li key={criterion}><div className="flex justify-between gap-4 text-sm font-bold"><span>{criteria.find((candidate) => candidate.id===criterion)?.label}</span><span>{item.score===null ? "Inactive" : `${Math.round(item.score)} × ${item.effectiveWeight}`}</span></div>{item.score!==null ? <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-emerald-700" style={{width:`${Math.round(item.score)}%`}} /></div> : null}</li>; })}</ul><ScoreExplainer className="mt-5" /></CardBody></Card>
      </div>
      <section className="mt-6"><TableFrame><Table><caption className="sr-only">Coverage values for current reviewed inputs and selected sample offer</caption><TableHead><tr><TableHeaderCell>Coverage</TableHeaderCell><TableHeaderCell>Reviewed current</TableHeaderCell><TableHeaderCell>{policy.displayName}</TableHeaderCell></tr></TableHead><TableBody>{COVERAGE_KEYS.map((key) => <tr key={key}><TableHeaderCell scope="row">{COVERAGE_LABELS[key]}</TableHeaderCell><TableCell>{current?.coverages[key] ? `${dollars(current.coverageTerms[key].limitCents)} limit · ${dollars(current.coverageTerms[key].deductibleCents)} deductible` : "Not present"}</TableCell><TableCell>{policy.coverages[key] ? `${dollars(policy.coverageTerms[key].limitCents)} limit · ${dollars(policy.coverageTerms[key].deductibleCents)} deductible` : "Not present"}</TableCell></tr>)}</TableBody></Table></TableFrame></section>
      <div className="mt-6 grid gap-5 md:grid-cols-2"><Card><CardHeader><h2 className="text-lg font-black">Unscored extras</h2></CardHeader><CardBody><ul className="list-disc space-y-2 pl-5 text-sm">{policy.extraCoverages.map((item)=><li key={item}>{item}</li>)}</ul></CardBody></Card><Card><CardHeader><h2 className="text-lg font-black">Unscored exclusions</h2></CardHeader><CardBody><ul className="list-disc space-y-2 pl-5 text-sm">{policy.exclusions.map((item)=><li key={item}>{item}</li>)}</ul></CardBody></Card></div>
    </>
  );
}

function Switching() {
  return (
    <>
      <Heading eyebrow="Education · Switching" title="A sequence for switching—not a transaction." copy="Use this generic checklist to understand dependencies. This prototype never contacts a carrier, binds coverage, cancels a policy, or takes payment." />
      <Callout tone="critical" title="Never cancel before confirmation" className="mb-6 text-base" data-testid="never-cancel-warning">Keep the current policy active until the replacement carrier has confirmed the new policy is bound, its exact effective date and time, and any required payment is complete.</Callout>
      <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{[
        ["1", "Verify details", "Read the complete policy documents, limits, deductibles, exclusions, drivers, vehicles, and address."],
        ["2", "Confirm binding", "Get explicit confirmation from the replacement carrier and record the effective timestamp."],
        ["3", "Prevent a gap", "Align the old cancellation after the new effective timestamp, accounting for time zones."],
        ["4", "Keep evidence", "Save confirmations, payment receipts, ID cards, and the old-policy cancellation record."],
      ].map(([number,title,text]) => <li key={number}><Card><CardHeader><span className="text-3xl font-black text-emerald-700">{number}</span><h2 className="text-xl font-black">{title}</h2></CardHeader><CardBody><p className="text-sm leading-6 text-slate-600">{text}</p></CardBody></Card></li>)}</ol>
      <div className="mt-6 flex justify-end"><Link href="/renewal" className="inline-flex min-h-12 items-center rounded-xl bg-white px-5 py-2.5 font-bold text-slate-950">Review renewal timing →</Link></div>
    </>
  );
}

function Renewal() {
  const { clarifications } = useFlow();
  const window = clarifications.renewalWindow;
  const timing = window === "under-30" ? ["Now", "Confirm the exact renewal date and gather policy documents.", "This week", "Review replacement details and resolve questions before binding."] : window === "30-60" ? ["This week", "Confirm the renewal date and review current documents.", "2–3 weeks before", "Finish replacement review with time for corrections."] : ["This month", "Note the renewal date and keep current documents accessible.", "30–45 days before", "Begin a focused replacement review; avoid making assumptions from stale values."];
  return (
    <>
      <Heading eyebrow="Education · Renewal timing" title="Work backward from the confirmed date." copy="This page covers timing only. It does not estimate savings, predict renewal terms, or recommend when to purchase." />
      {!window ? <Callout tone="info" className="mb-6">No renewal answer is saved. The longer-window timeline is shown as a neutral planning example.</Callout> : null}
      <Card elevated><CardHeader><p className="text-xs font-black uppercase tracking-wide text-emerald-700">{window === "under-30" ? "Within 30 days" : window === "30-60" ? "30–60 days" : "More than 60 days"}</p><h2 className="text-2xl font-black">Preparation timeline</h2></CardHeader><CardBody><ol className="grid gap-4 md:grid-cols-2">{[[timing[0],timing[1]],[timing[2],timing[3]],["Before any change","Confirm the new policy's exact effective timestamp and payment status."],["After confirmation","Request old-policy cancellation for a time that cannot create a gap."]].map(([when,action]) => <li key={when} className="rounded-xl border border-slate-200 p-4"><p className="text-xs font-black uppercase tracking-wide text-emerald-700">{when}</p><p className="mt-2 text-sm leading-6 text-slate-700">{action}</p></li>)}</ol></CardBody></Card>
      <div className="mt-6 flex flex-wrap justify-between gap-3"><Link href="/switching" className="font-bold text-white underline underline-offset-4">Back to switching guide</Link><Link href="/manage" className="inline-flex min-h-11 items-center rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-950">Manage session</Link></div>
    </>
  );
}

function Manage() {
  const { state, exportSession, importSession, deleteSession, storageStatus } = useFlow();
  const [serialized, setSerialized] = useState("");
  const [message, setMessage] = useState<{ tone: "success" | "critical"; text: string } | null>(null);
  const download = () => {
    const data = exportSession();
    if (!data) { setMessage({ tone: "critical", text: "There is no sample session to export yet." }); return; }
    const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "agent-bill-sample-session.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setMessage({ tone: "success", text: "Export prepared on this device with reviewed inputs and clarification answers." });
  };
  return (
    <>
      <Heading eyebrow="Local data controls" title="Export, import, or delete this tab's session." copy="Session state is client-side. Import validation rejects unknown formats and deletion clears the in-memory and browser copies used by this walkthrough." />
      {storageStatus === "unavailable" ? <Callout tone="caution" className="mb-6">Browser storage is unavailable. Export the current in-memory state before leaving this tab.</Callout> : null}
      {message ? <Callout tone={message.tone} className="mb-6" data-testid="manage-message">{message.text}</Callout> : null}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card elevated><CardHeader><h2 className="text-xl font-black">Current session</h2><p className="text-sm text-slate-600">{state ? `Updated ${new Date(state.updatedAt).toLocaleString()}` : "No session is stored."}</p></CardHeader><CardBody><dl className="space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Selected source</dt><dd className="font-bold">{state?.selectedCurrentSampleId ?? "None"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Priorities</dt><dd className="font-bold">{state?.priorities ? "Set" : "Not set"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Shortlisted offers</dt><dd className="font-bold">{state?.selectedPolicyIds.length ?? 0}</dd></div></dl></CardBody><CardFooter><Button onClick={download}>Export JSON</Button><Button variant="danger" onClick={() => { deleteSession(); setMessage({ tone: "success", text: "Session deleted from this tab." }); }}>Delete session</Button></CardFooter></Card>
        <Card elevated><CardHeader><h2 className="text-xl font-black">Import a session</h2><p className="text-sm leading-6 text-slate-600">Paste the complete JSON from a prior Agent Bill sample-session export.</p></CardHeader><CardBody><label className="space-y-2"><span className="text-sm font-bold">Export JSON</span><textarea aria-label="Export JSON" rows={12} className={`${controlClassName} min-h-56 font-mono text-xs`} value={serialized} onChange={(event) => setSerialized(event.currentTarget.value)} placeholder="{ ... }" /></label></CardBody><CardFooter><Button disabled={!serialized.trim()} onClick={() => { const result=importSession(serialized); setMessage({ tone: result.ok ? "success" : "critical", text: result.message }); }}>Validate and import</Button></CardFooter></Card>
      </div>
    </>
  );
}

function Loading() { return <div className="py-24 text-center text-white" role="status">Loading this tab&apos;s session…</div>; }
function NotFoundOffer() { return <div className="mx-auto max-w-xl"><Card><CardHeader><h1 className="text-2xl font-black">Offer not found</h1><p className="text-sm text-slate-600">That sample offer ID is not part of the eight-offer fixture.</p></CardHeader><CardFooter><Link href="/compare" className="font-bold underline">Return to comparison</Link></CardFooter></Card></div>; }

export function FlowApp({ route }: { route: AppRoute }) {
  const flow = useFlow();
  const [edgeState] = useState<string | null>(() =>
    typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("state"),
  );
  const { guard, hydrated } = flow;
  useEffect(() => { guard(route); }, [guard, hydrated, route]);
  if (!hydrated) return <FlowShell route={route}><Loading /></FlowShell>;
  let content;
  if (route === "/" || route === "/start") content=<WhatThisIs />;
  else if (route === "/policy") content=<PersonaPicker />;
  else if (route === "/extraction") content=<ExtractionReview />;
  else if (route === "/clarify") content=<Clarify />;
  else if (route === "/priorities") content=<Priorities />;
  else if (route === "/acknowledge") content=<Acknowledge />;
  else if (route === "/compare") content=<Compare edgeState={edgeState} />;
  else if (route.startsWith("/offer/")) content=<OfferDetail id={route.split("/").pop() ?? ""} />;
  else if (route === "/switching") content=<Switching />;
  else if (route === "/renewal") content=<Renewal />;
  else if (route === "/manage") content=<Manage />;
  else content=<NotFoundOffer />;
  return <FlowShell route={route}>{content}</FlowShell>;
}
