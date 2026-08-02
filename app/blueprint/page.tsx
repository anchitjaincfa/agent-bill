import { PageIntro, SiteShell, StatusToken } from "@/components/site";
import type { BlueprintStatus } from "@/components/site";

const blueprintRows: ReadonlyArray<{
  capability: string;
  description: string;
  status: BlueprintStatus;
}> = [
  {
    capability: "Educational priority flow",
    description: "Deterministic fictional values and visible weighting for usability learning.",
    status: "IN DEMO",
  },
  {
    capability: "Plain-English coverage explanations",
    description: "General educational copy that does not interpret a real policy.",
    status: "IN DEMO",
  },
  {
    capability: "Secure customer identity and consent",
    description: "Verified identity, consent records, retention controls, and account recovery.",
    status: "NOT BUILT",
  },
  {
    capability: "Policy document ingestion",
    description: "Malware-safe upload, extraction, confidence review, and document lifecycle controls.",
    status: "NOT BUILT",
  },
  {
    capability: "Live quote and carrier integrations",
    description: "Approved APIs, data contracts, availability monitoring, and jurisdiction-aware responses.",
    status: "REQUIRES LICENSED PARTNER",
  },
  {
    capability: "Advice, recommendations, and suitability",
    description: "Licensed oversight, compliant scripts, escalation, auditability, and state-specific rules.",
    status: "REQUIRES LICENSED PARTNER",
  },
  {
    capability: "Application, bind, purchase, and payment",
    description: "Regulated transaction flows, disclosures, signatures, payments, and fulfillment.",
    status: "REQUIRES LICENSED PARTNER",
  },
  {
    capability: "Production security and operations",
    description: "Threat modeling, incident response, vendor review, observability, and disaster recovery.",
    status: "NOT BUILT",
  },
] as const;

export default function BlueprintPage() {
  return (
    <SiteShell>
      <main id="main-content">
        <PageIntro
          eyebrow="Production boundary"
          title="Proposed production blueprint - nothing connected or built"
        >
          <p>
            This page separates the fictional usability demo from capabilities a
            real insurance product might require. It is a proposal, not a roadmap,
            commitment, integration, or statement of partner availability.
          </p>
        </PageIntro>

        <section className="border-b border-white/10">
          <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
            <div className="flex flex-wrap items-center gap-3">
              <StatusToken status="IN DEMO" />
              <StatusToken status="NOT BUILT" />
              <StatusToken status="REQUIRES LICENSED PARTNER" />
            </div>
            <p className="mt-6 text-xl font-black text-white">
              licensed partner: none selected
            </p>
            <p className="mt-2 max-w-3xl leading-7 text-slate-400">
              No insurer, agency, broker, producer, exchange, quote provider, or
              payment provider is connected to this demo.
            </p>
          </div>
        </section>

        <section className="bg-slate-100 text-slate-950">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
            <h2 className="text-3xl font-black tracking-[-0.035em]">
              Capability boundary
            </h2>
            <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="divide-y divide-slate-200">
                {blueprintRows.map((row) => (
                  <article
                    className="grid gap-4 p-5 sm:p-6 lg:grid-cols-[1fr_1.5fr_auto] lg:items-start"
                    key={row.capability}
                  >
                    <h3 className="font-black">{row.capability}</h3>
                    <p className="leading-7 text-slate-600">{row.description}</p>
                    <StatusToken
                      className={
                        row.status === "IN DEMO"
                          ? "border-emerald-700/30 bg-emerald-50 text-emerald-800"
                          : row.status === "NOT BUILT"
                            ? "border-amber-700/30 bg-amber-50 text-amber-900"
                            : "border-violet-700/30 bg-violet-50 text-violet-900"
                      }
                      status={row.status}
                    />
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">
                Product
              </p>
              <p className="mt-4 leading-7 text-slate-300">
                Validate user needs, evidence standards, human escalation, and
                safe failure behavior before expanding capability.
              </p>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-amber-200">
                Compliance
              </p>
              <p className="mt-4 leading-7 text-slate-300">
                Obtain counsel and licensed-partner review for jurisdiction,
                advertising, advice, records, disclosures, and transactions.
              </p>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-violet-200">
                Engineering
              </p>
              <p className="mt-4 leading-7 text-slate-300">
                Design isolated data flows, least privilege, audit trails,
                resilience, monitoring, vendor controls, and privacy by default.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-white/10">
          <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
            <p className="max-w-4xl text-sm leading-7 text-slate-400">
              Proposed architecture only. Nothing on this page can upload a
              policy, request or return a live quote, check eligibility, contact a
              carrier, provide personalized advice, submit an application, accept
              payment, bind coverage, or complete a purchase.
            </p>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
