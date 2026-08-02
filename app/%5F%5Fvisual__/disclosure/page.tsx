"use client";

import { useState } from "react";
import { CompareAcknowledgement, OfferCardBadge, Ribbon, ScoreExplainer } from "@/components/disclosure";

export default function DisclosureHarness() {
  const [checked, setChecked] = useState(false);
  return (
    <main id="main-content" className="min-h-dvh bg-slate-100 text-slate-950" data-testid="visual-disclosure-harness">
      <Ribbon />
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6">
        <header><p className="text-xs font-black uppercase tracking-widest text-violet-800">Visual harness</p><h1 className="mt-2 text-3xl font-black">The four disclosure channels</h1><p className="mt-2 text-sm text-slate-600">A standalone deterministic surface for visual and accessibility checks.</p></header>
        <section data-fictional-offer="visual-harbor-mutual" aria-labelledby="badge-title" className="rounded-2xl border border-slate-200 bg-white p-6"><h2 id="badge-title" className="mb-4 font-black">Offer-card badge</h2><OfferCardBadge fictionalCarrier="Fictional Harbor Mutual" /></section>
        <section aria-labelledby="ack-title" className="rounded-2xl border border-slate-200 bg-white p-6"><h2 id="ack-title" className="mb-4 font-black">Compare acknowledgement</h2><CompareAcknowledgement checked={checked} onChange={setChecked} /></section>
        <section aria-labelledby="score-title" className="rounded-2xl border border-slate-200 bg-white p-6"><h2 id="score-title" className="mb-4 font-black">Score explainer</h2><ScoreExplainer /></section>
      </div>
    </main>
  );
}