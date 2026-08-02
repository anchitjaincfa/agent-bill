import type { Metadata } from "next";

import { Callout, Card, CardBody, CardHeader } from "@/components/ui";
import { PageIntro, SiteShell } from "@/components/site";

export const metadata: Metadata = {
  title: "About this demo",
  description:
    "Understand the firm data, transaction, licensing, and advice boundaries of the Agent Bill fictional demo.",
};

const boundaries = [
  {
    title: "No personal data",
    copy: "The intended demo flow does not ask for a name, address, driver record, policy upload, or other personal details.",
  },
  {
    title: "No live market access",
    copy: "No carrier, agency, exchange, quote engine, or pricing feed is connected. All displayed examples are fictional.",
  },
  {
    title: "No transaction",
    copy: "There is no bind, buy, payment, lead submission, appointment, message, or application capability.",
  },
  {
    title: "No recommendation",
    copy: "The illustrative ordering reflects visible inputs and deterministic values. It does not select suitable coverage.",
  },
] as const;

export default function AboutThisDemoPage() {
  return (
    <SiteShell current="/about-this-demo">
      <>
        <PageIntro
          eyebrow="About this demo"
          title="A small prototype with deliberately firm boundaries."
        >
          <p>
            Agent Bill explores whether transparent weighting and plain-language
            explanations can make insurance comparisons easier to understand.
            It is designed for usability learning, not real-world insurance use.
          </p>
        </PageIntro>

        <section className="bg-slate-100 text-slate-950">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <div className="grid gap-5 md:grid-cols-2">
              {boundaries.map((boundary) => (
                <Card className="h-full" key={boundary.title}>
                  <CardHeader>
                    <h2 className="text-xl font-black">{boundary.title}</h2>
                  </CardHeader>
                  <CardBody>
                    <p className="leading-7 text-slate-600">{boundary.copy}</p>
                  </CardBody>
                </Card>
              ))}
            </div>
            <Callout className="mt-8" tone="info" title="Why fictional data?">
              Fictional values let participants examine the interaction without
              confusing a research prototype for a quote, offer, or policy review.
              They also keep the calculation repeatable for moderated sessions.
            </Callout>
          </div>
        </section>

        <section>
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">
                What we are learning
              </p>
              <h2 className="mt-4 text-3xl font-black tracking-[-0.035em] text-white">
                Can people explain the result back?
              </h2>
              <p className="mt-5 leading-7 text-slate-300">
                The strongest signal is not a click. It is whether someone can
                describe why an ordering changed, identify a meaningful tradeoff,
                and repeat the limitations in their own words.
              </p>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-amber-200">
                What success is not
              </p>
              <h2 className="mt-4 text-3xl font-black tracking-[-0.035em] text-white">
                It is not conversion to a sale.
              </h2>
              <p className="mt-5 leading-7 text-slate-300">
                The demo has no sales funnel, partner inventory, live prices, or
                purchasing path. Those capabilities would require separate legal,
                compliance, security, and licensed-partner work.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-white/10">
          <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
            <p className="max-w-3xl text-sm leading-7 text-slate-400">
              Agent Bill is not an insurer, agency, broker, marketplace, or
              licensed insurance producer. Licensed partner: none selected.
            </p>
          </div>
        </section>
      </>
    </SiteShell>
  );
}
