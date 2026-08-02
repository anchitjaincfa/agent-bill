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

export const ServiceModelSchema = z.enum(["digital", "hybrid", "local-agent"]);
export const RepairModelSchema = z.enum(["any-shop", "network-only"]);
export const PreferenceWeightSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(3),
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
      ctx.addIssue({
        code: "custom",
        message: "Coverage selections must be unique.",
      });
    }
  });

export const CarrierSchema = z
  .object({
    id: IdSchema,
    displayName: z
      .string()
      .min(1)
      .max(100)
      .regex(
        /^Fictional .+ - Sample$/,
        "Sample carriers must be unmistakably fictional."
      ),
    summary: z.string().min(1).max(240),
    serviceModels: z.array(ServiceModelSchema).min(1),
    sampleOnly: z.literal(true),
  })
  .strict();

export const PolicySchema = z
  .object({
    id: IdSchema,
    carrierId: IdSchema,
    displayName: z.string().min(1).max(100),
    annualPremiumCents: z.number().int().nonnegative().finite(),
    deductibleCents: z.number().int().nonnegative().finite(),
    coverages: z.record(CoverageKeySchema, z.boolean()),
    serviceModel: ServiceModelSchema,
    repairModel: RepairModelSchema,
    extraCoverages: z.array(z.string().min(1).max(120)).max(12),
    exclusions: z.array(z.string().min(1).max(180)).max(12),
    sampleOnly: z.literal(true),
  })
  .strict();

export const CurrentPolicySampleSchema = z
  .object({
    id: IdSchema,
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
]);

export const UserStateSchema = z
  .object({
    schemaVersion: z.literal(1),
    sessionId: z.string().uuid(),
    currentStep: FlowStepSchema,
    comparisonAcknowledged: z.boolean(),
    importedPolicy: PolicySchema.nullable(),
    priorities: RankingPreferencesSchema.nullable(),
    selectedPolicyIds: z.array(IdSchema).max(8),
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
export type ServiceModel = z.infer<typeof ServiceModelSchema>;
export type RepairModel = z.infer<typeof RepairModelSchema>;
export type PreferenceWeight = z.infer<typeof PreferenceWeightSchema>;
export type Carrier = z.infer<typeof CarrierSchema>;
export type Policy = z.infer<typeof PolicySchema>;
export type CurrentPolicySample = z.infer<typeof CurrentPolicySampleSchema>;
export type RankingPreferences = z.infer<typeof RankingPreferencesSchema>;
export type FlowStep = z.infer<typeof FlowStepSchema>;
export type UserState = z.infer<typeof UserStateSchema>;
export type ExportEnvelope = z.infer<typeof ExportEnvelopeSchema>;
