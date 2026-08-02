import type { Metadata } from "next";

import { Card, CardBody, CardHeader } from "@/components/ui";
import { PageIntro, SiteShell } from "@/components/site";

export const metadata: Metadata = {
  title: "Glossary",
  description:
    "Plain-English insurance terms for an educational fictional comparison demo.",
};

const terms = [
  {
    term: "Premium",
    meaning: "The amount charged for insurance, often shown for a month, six-month term, or year. A lower premium can come with different coverage or cost-sharing, so compare more than the price.",
  },
  {
    term: "Deductible",
    meaning: "The amount you generally pay toward a covered loss before an insurer pays its share. A higher deductible may reduce the premium but can increase what you pay after a claim.",
  },
  {
    term: "Liability limits",
    meaning: "The most a policy will pay for covered injury or damage you cause to others, subject to the policy terms. Limits may be shown per person, per accident, and for property damage.",
  },
  {
    term: "Comprehensive",
    meaning: "Coverage for certain damage to your car that is not a collision, such as theft, hail, fire, or a falling object. The exact covered events and deductible come from the policy.",
  },
  {
    term: "Collision",
    meaning: "Coverage for certain damage to your car from hitting another vehicle or object, or from a rollover. It usually has a deductible and does not cover every situation.",
  },
  {
    term: "Uninsured motorist",
    meaning: "Coverage that may help after an at-fault driver with no insurance causes covered injuries and, in some states, property damage. Underinsured motorist coverage is separate and may apply when that driver has insurance but not enough. Forms, limits, and requirements vary.",
  },
  {
    term: "Exclusions",
    meaning: "Situations, people, property, or kinds of loss the policy says it does not cover. Exclusions can materially change what a short summary appears to promise.",
  },
  {
    term: "Declarations page",
    meaning: "A summary page that usually lists the named insured, vehicles, coverages, limits, deductibles, premium, and policy dates. It is important, but it is not the whole contract.",
  },
  {
    term: "Renewal",
    meaning: "A new policy term offered after the current term ends. Price, coverage, discounts, and terms can change at renewal, so review the new documents.",
  },
  {
    term: "Lapse",
    meaning: "A period when coverage is not in force, often because a policy ended or required payment was not made. A lapse can leave losses uncovered and may affect future options.",
  },
  {
    term: "Illustrative difference",
    meaning: "A plain comparison between fictional sample values used to teach a concept. It is not a verified policy difference, live quote, promised saving, or recommendation.",
  },
] as const;

export default function GlossaryPage() {
  return (
    <SiteShell current="/glossary">
      <>
        <PageIntro
          eyebrow="Plain-English glossary"
          title="Useful insurance words, without the fine-print fog."
        >
          <p>
            These short explanations are educational starting points. Actual
            meaning and coverage depend on the complete policy, endorsements,
            applicable law, and the facts of a claim.
          </p>
        </PageIntro>

        <section className="bg-slate-100 text-slate-950">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <div className="grid gap-5 md:grid-cols-2">
              {terms.map((item) => (
                <Card className="h-full" key={item.term}>
                  <CardHeader>
                    <h2 className="text-xl font-black">{item.term}</h2>
                  </CardHeader>
                  <CardBody>
                    <p className="leading-7 text-slate-600">{item.meaning}</p>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-white/10">
          <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
            <p className="max-w-3xl text-sm leading-7 text-slate-400">
              Demo glossary only. This page does not interpret a specific policy,
              provide legal or insurance advice, or replace help from a qualified
              licensed professional.
            </p>
          </div>
        </section>
      </>
    </SiteShell>
  );
}
