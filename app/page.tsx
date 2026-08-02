import type { Metadata } from "next";
import Link from "next/link";

import { Card, CardBody, CardHeader } from "@/components/ui";
import { SiteShell } from "@/components/site";

export const metadata: Metadata = {
  title: "Home",
  description:
    "Explore a transparent fictional insurance-comparison demo with visible priorities and calculations.",
};

const principles = [
  {
    number: "01",
    title: "Choose what matters",
    copy: "Set visible priorities for annual premium, coverage match, and aggregate deductible.",
  },
  {
    number: "02",
    title: "See the ordering change",
    copy: "Watch deterministic sample offers reorder from only the priorities you can inspect.",
  },
  {
    number: "03",
    title: "Understand the difference",
    copy: "Read plain-English explanations before comparing fictional coverage details.",
  },
] as const;

export default function Home() {
  return (
    <SiteShell current="/">
      <>
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-96 bg-[radial-gradient(circle_at_50%_0%,rgba(110,231,183,0.18),transparent_65%)]"
          />
          <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="inline-flex rounded-full border border-emerald-300/30 bg-emerald-300/10 px-3 py-1.5 text-xs font-black uppercase tracking-[0.14em] text-emerald-200">
                Educational comparison demo
              </p>
              <h1 className="mt-7 max-w-4xl text-5xl font-black leading-[0.94] tracking-[-0.055em] text-white sm:text-7xl">
                Make insurance tradeoffs easier to see.
              </h1>
              <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
                Explore how your stated priorities change the ordering of
                fictional auto-insurance examples. Every input and calculation
                stays visible.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-300 px-5 py-3 font-black text-slate-950 transition-colors hover:bg-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
                  href="/start"
                >
                  Start the fictional demo
                </Link>
                <Link
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 px-5 py-3 font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
                  href="/how-it-works"
                >
                  See how it works
                </Link>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-400">
                Demo only. No upload, live quote, purchase, carrier connection,
                or licensed partner is available.
              </p>
            </div>

            <aside
              aria-label="Demo at a glance"
              className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-black/20 sm:p-8"
            >
              <p className="text-sm font-black uppercase tracking-[0.14em] text-emerald-300">
                What stays clear
              </p>
              <dl className="mt-6 divide-y divide-white/10">
                <div className="grid grid-cols-[6rem_1fr] gap-4 py-4">
                  <dt className="font-bold text-white">Data</dt>
                  <dd className="text-slate-400">Fictional and deterministic</dd>
                </div>
                <div className="grid grid-cols-[6rem_1fr] gap-4 py-4">
                  <dt className="font-bold text-white">Ordering</dt>
                  <dd className="text-slate-400">Based on visible priorities</dd>
                </div>
                <div className="grid grid-cols-[6rem_1fr] gap-4 py-4">
                  <dt className="font-bold text-white">Purpose</dt>
                  <dd className="text-slate-400">Education and usability testing</dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>

        <section className="bg-slate-100 text-slate-950">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <div className="max-w-3xl">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-800">
                One transparent method
              </p>
              <h2 className="mt-4 text-3xl font-black tracking-[-0.035em] sm:text-5xl">
                You set the priorities. The demo shows the math.
              </h2>
              <p className="mt-5 text-lg leading-8 text-slate-600">
                The experience is designed to teach comparison concepts without
                pretending to know which policy is right for you.
              </p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {principles.map((principle) => (
                <Card className="h-full" key={principle.number}>
                  <CardHeader>
                    <p className="text-sm font-black text-emerald-700">
                      {principle.number}
                    </p>
                    <h3 className="text-xl font-black">{principle.title}</h3>
                  </CardHeader>
                  <CardBody>
                    <p className="leading-7 text-slate-600">{principle.copy}</p>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-white/10">
          <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-16 sm:px-8 md:grid-cols-2 md:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">
                Built for understanding
              </p>
              <h2 className="mt-4 text-3xl font-black tracking-[-0.035em] text-white sm:text-4xl">
                A comparison can explain. It cannot decide.
              </h2>
            </div>
            <div className="space-y-4 text-base leading-7 text-slate-300">
              <p>
                An illustrative score describes a calculation, not policy
                quality, eligibility, savings, or personal suitability.
              </p>
              <p>
                For real coverage decisions, review policy documents and speak
                with a qualified licensed professional.
              </p>
            </div>
          </div>
        </section>

        <section>
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <div className="rounded-3xl bg-emerald-300 px-6 py-10 text-slate-950 sm:px-10 sm:py-14">
              <p className="text-xs font-black uppercase tracking-[0.18em]">
                Ready to explore?
              </p>
              <div className="mt-4 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="max-w-2xl text-3xl font-black tracking-[-0.035em] sm:text-5xl">
                    Try a clearer way to examine fictional tradeoffs.
                  </h2>
                  <p className="mt-4 max-w-2xl leading-7 text-slate-800">
                    The demo uses sample values only and does not connect to an
                    insurer, agency, marketplace, or partner.
                  </p>
                </div>
                <Link
                  className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-slate-950 px-5 py-3 font-black text-white hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-950"
                  href="/start"
                >
                  Open the demo
                </Link>
              </div>
            </div>
          </div>
        </section>
      </>
    </SiteShell>
  );
}
