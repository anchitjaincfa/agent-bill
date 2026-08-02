import { z } from "zod";

export const CoverageKeySchema = z.enum([
  "bodilyInjury",
  "propertyDamage",
  "collision",
  "comprehensive",
  "uninsuredMotorist",
  "roadside",
  "rentalReimbursement",
  "gap",
]);
type CoverageKeyValue = z.infer<typeof CoverageKeySchema>;

export const ServiceModelSchema = z.enum(["digital", "hybrid", "local-agent"]);
export const RepairModelSchema = z.enum(["any-shop", "network-only"]);
export const PreferenceWeightSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(3),
]);

export const CurrentPolicySampleIdSchema = z.enum([
  "urban-renter-low-limits",
  "household-high-deductible",
  "two-vehicles-young-driver",
  "minimum-limits-legacy",
  "bundled-near-tie",
]);

export const ComparisonOfferIdSchema = z.enum([
  "harbor-balanced",
  "meadow-value",
  "lantern-connected",
  "foxglove-flex",
  "kettle-classic",
  "pinecone-everyday",
  "trellis-choice",
  "quarry-core",
]);

export const CarrierIdSchema = z.enum([
  "fictional-harbor-mutual",
  "fictional-meadow-mutual",
  "fictional-lantern-mutual",
  "fictional-foxglove-mutual",
  "fictional-kettle-mutual",
  "fictional-pinecone-mutual",
  "fictional-trellis-mutual",
  "fictional-quarry-mutual",
]);

const IdSchema = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const UniqueCoverageListSchema = z
  .array(CoverageKeySchema)
  .max(CoverageKeySchema.options.length)
  .superRefine((items, ctx) => {
    if (new Set(items).size !== items.length) {
      ctx.addIssue({ code: "custom", message: "Coverage selections must be unique." });
    }
  });

const UniqueOfferIdListSchema = z
  .array(ComparisonOfferIdSchema)
  .max(ComparisonOfferIdSchema.options.length)
  .superRefine((items, ctx) => {
    if (new Set(items).size !== items.length) {
      ctx.addIssue({ code: "custom", message: "Comparison offer ids must be unique." });
    }
  });

export const CarrierSchema = z
  .object({
    id: CarrierIdSchema,
    displayName: z
      .string()
      .min(1)
      .max(100)
      .regex(/^Fictional .+ Mutual - Sample$/, "Use the approved fictional carrier pattern."),
    summary: z.string().min(1).max(240),
    serviceModels: z.array(ServiceModelSchema).min(1),
    sampleOnly: z.literal(true),
  })
  .strict();

export const CoverageTermSchema = z
  .object({
    present: z.boolean(),
    limitCents: z.number().int().nonnegative().finite().nullable(),
    deductibleCents: z.number().int().nonnegative().finite().nullable(),
  })
  .strict()
  .superRefine((term, ctx) => {
    if (!term.present && (term.limitCents !== null || term.deductibleCents !== null)) {
      ctx.addIssue({
        code: "custom",
        message: "Absent coverage cannot carry a limit or deductible.",
      });
    }
  });

export const CoverageTermsSchema = z.record(
  CoverageKeySchema,
  CoverageTermSchema
);

type CoverageTermValue = z.infer<typeof CoverageTermSchema>;

function defaultCoverageTerms(
  coverages: Record<CoverageKeyValue, boolean>,
  aggregateDeductibleCents: number
): Record<CoverageKeyValue, CoverageTermValue> {
  const term = (
    present: boolean,
    limitCents: number | null,
    deductibleCents: number | null
  ): CoverageTermValue => ({
    present,
    limitCents: present ? limitCents : null,
    deductibleCents: present ? deductibleCents : null,
  });

  return {
    bodilyInjury: term(coverages.bodilyInjury, 10_000_000, null),
    propertyDamage: term(coverages.propertyDamage, 5_000_000, null),
    collision: term(coverages.collision, null, aggregateDeductibleCents),
    comprehensive: term(
      coverages.comprehensive,
      null,
      aggregateDeductibleCents
    ),
    uninsuredMotorist: term(
      coverages.uninsuredMotorist,
      10_000_000,
      null
    ),
    roadside: term(coverages.roadside, null, null),
    rentalReimbursement: term(
      coverages.rentalReimbursement,
      150_000,
      null
    ),
    gap: term(coverages.gap, null, null),
  };
}

const PolicyInputSchema = z
  .object({
    id: IdSchema,
    carrierId: CarrierIdSchema,
    displayName: z.string().min(1).max(100).regex(/ Sample$/),
    annualPremiumCents: z.number().int().nonnegative().finite(),
    deductibleCents: z.number().int().nonnegative().finite(),
    coverages: z.record(CoverageKeySchema, z.boolean()),
    coverageTerms: CoverageTermsSchema.optional(),
    serviceModel: ServiceModelSchema,
    repairModel: RepairModelSchema,
    extraCoverages: z.array(z.string().min(1).max(120)).max(12),
    exclusions: z.array(z.string().min(1).max(180)).max(12),
    sampleOnly: z.literal(true),
  })
  .strict()
  .superRefine((policy, ctx) => {
    if (policy.coverageTerms === undefined) {
      return;
    }
    for (const key of CoverageKeySchema.options) {
      if (policy.coverageTerms[key]?.present !== policy.coverages[key]) {
        ctx.addIssue({
          code: "custom",
          path: ["coverageTerms", key, "present"],
          message: "Coverage presence must match the coverage map.",
        });
      }
    }
  });

export const PolicySchema = PolicyInputSchema.transform((policy) => ({
  ...policy,
  coverageTerms:
    policy.coverageTerms ??
    defaultCoverageTerms(policy.coverages, policy.deductibleCents),
}));

export const CurrentPolicySampleSchema = z
  .object({
    id: CurrentPolicySampleIdSchema,
    personaLabel: z.string().min(1).max(100),
    scenario: z.string().min(1).max(280),
    policy: PolicySchema,
    sampleOnly: z.literal(true),
  })
  .strict();

export const RankingPreferencesSchema = z
  .object({
    mustHaveCoverages: UniqueCoverageListSchema,
    weights: z
      .object({
        annualPremium: PreferenceWeightSchema,
        deductible: PreferenceWeightSchema,
        mustHaveMatch: PreferenceWeightSchema,
      })
      .strict(),
  })
  .strict();

export const FlowStepSchema = z.enum([
  "what-this-is",
  "start",
  "policy",
  "extraction",
  "clarify",
  "priorities",
  "acknowledge",
  "compare",
  "offer",
  "blueprint",
  "switching",
  "renewal",
  "manage",
]);

export const UserStateSchema = z
  .object({
    schemaVersion: z.literal(1),
    sessionId: z.string().uuid(),
    currentStep: FlowStepSchema,
    comparisonAcknowledged: z.boolean(),
    selectedCurrentSampleId: CurrentPolicySampleIdSchema.nullable(),
    priorities: RankingPreferencesSchema.nullable(),
    selectedPolicyIds: UniqueOfferIdListSchema,
    updatedAt: z.string().datetime({ offset: true }),
  })
  .strict();

export const ExportEnvelopeSchema = z
  .object({
    format: z.literal("agent-bill-sample-session"),
    version: z.literal(1),
    exportedAt: z.string().datetime({ offset: true }),
    state: UserStateSchema,
  })
  .strict();

export type CoverageKey = z.infer<typeof CoverageKeySchema>;
export type CoverageTerm = z.infer<typeof CoverageTermSchema>;
export type ServiceModel = z.infer<typeof ServiceModelSchema>;
export type RepairModel = z.infer<typeof RepairModelSchema>;
export type PreferenceWeight = z.infer<typeof PreferenceWeightSchema>;
export type CurrentPolicySampleId = z.infer<typeof CurrentPolicySampleIdSchema>;
export type ComparisonOfferId = z.infer<typeof ComparisonOfferIdSchema>;
export type CarrierId = z.infer<typeof CarrierIdSchema>;
export type Carrier = z.infer<typeof CarrierSchema>;
export type Policy = z.infer<typeof PolicySchema>;
export type CurrentPolicySample = z.infer<typeof CurrentPolicySampleSchema>;
export type RankingPreferences = z.infer<typeof RankingPreferencesSchema>;
export type FlowStep = z.infer<typeof FlowStepSchema>;
export type UserState = z.infer<typeof UserStateSchema>;
export type ExportEnvelope = z.infer<typeof ExportEnvelopeSchema>;
