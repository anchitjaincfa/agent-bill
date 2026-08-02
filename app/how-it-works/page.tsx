import type { Metadata } from "next";
import Link from "next/link";

import { Callout, Card, CardBody, CardHeader } from "@/components/ui";
import { PageIntro, SiteShell } from "@/components/site";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "See how visible priorities change an illustrative ordering of deterministic fictional insurance examples.",
};

const steps = [
  {
    title: "Set explicit priorities",
    copy: "Choose how strongly the fictional demo should emphasize annual premium, coverage match, and aggregate deductible. Each choice receives a visible ordinal value.",
  },
  {
    title: "Normalize the weights",
    copy: "The demo converts those visible values into shares that add to 100%. A priority with more weight influences more of the illustrative score.",
  },
  {
    title: "Calculate sample scores",
    copy: "Deterministic fictional attributes are combined with your visible weights. There are no hidden factors, personal details, or network calls.",
  },
  {
    title: "Review the ordering",
    copy: "Sample offers are ordered by the resulting calculation. A score explains the math; it does not judge quality or recommend a policy.",
  },
  {
    title: "Compare the tradeoffs",
    copy: "Plain-English differences help you notice what changed, what did not, and which policy details would still need careful review in real life.",
  },
] as const;

export default function HowItWorksPage() {
  return (
    <SiteShell current="/how-it-works">
      <>
        <PageIntro
          eyebrow="How it works"
          title="A visible path from priorities to an illustrative ordering."
        >
          <p>
            Agent Bill is a teaching interface. It uses deterministic fictional
            examples so you can inspect how a simple weighted comparison behaves.
          </p>
        </PageIntro>

        <section className="bg-slate-100 text-slate-950">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <ol className="grid gap-5 lg:grid-cols-2">
              {steps.map((step, index) => (
                <li className={index === steps.length - 1 ? "lg:col-span-2" : ""} key={step.title}>
                  <Card className="h-full">
                    <CardHeader className="flex-row items-start gap-4 space-y-0">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-950 text-sm font-black text-white">
                        {index + 1}
                      </span>
                      <h2 className="pt-1 text-xl font-black">{step.title}</h2>
                    </CardHeader>
                    <CardBody>
                      <p className="leading-7 text-slate-600">{step.copy}</p>
                    </CardBody>
                  </Card>
                </li>
              ))}
            </ol>

            <Callout className="mt-8" tone="caution" title="The ordering is not advice">
              It does not assess eligibility, read policy language, predict a
              claim outcome, or select coverage for you. Real insurance decisions
              require complete policy documents and qualified licensed guidance.
            </Callout>
          </div>
        </section>

        <section>
          <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-2">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">
                What the demo uses
              </p>
              <ul className="mt-5 space-y-3 text-slate-300">
                <li>Visible priority choices</li>
                <li>Stable, fictional policy examples</li>
                <li>Deterministic calculations and tie-breaking</li>
                <li>Plain-English coverage explanations</li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-amber-200">
                What the demo does not use
              </p>
              <ul className="mt-5 space-y-3 text-slate-300">
                <li>Uploaded documents or personal information</li>
                <li>Live prices, carrier systems, or eligibility checks</li>
                <li>Behavioral tracking or hidden ranking factors</li>
                <li>Purchasing, payment, or outbound messaging</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="border-t border-white/10">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-16 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-black text-white">Explore the sample flow.</h2>
              <p className="mt-2 text-slate-400">
                Every offer and value is fictional and for demonstration only.
              </p>
            </div>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-300 px-5 py-3 font-black text-slate-950 hover:bg-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              href="/start"
            >
              Start the fictional demo
            </Link>
          </div>
        </section>
      </>
    </SiteShell>
  );
}
