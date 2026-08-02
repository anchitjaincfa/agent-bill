import { describe, expect, it } from "vitest";
import {
  CARRIERS,
  COMPARISON_OFFERS,
  CURRENT_POLICY_SAMPLES,
} from "../../fixtures";
import {
  CarrierSchema,
  CurrentPolicySampleSchema,
  PolicySchema,
  RankingPreferencesSchema,
  UserStateSchema,
} from "../../lib/schema";

describe("strict domain schemas", () => {
  it("accepts exact fixture counts and referential integrity", () => {
    expect(CarrierSchema.array().parse(CARRIERS)).toHaveLength(8);
    expect(CARRIERS.map((carrier) => carrier.displayName)).toEqual([
      "Fictional Harbor Mutual - Sample",
      "Fictional Meadow Mutual - Sample",
      "Fictional Lantern Mutual - Sample",
      "Fictional Foxglove Mutual - Sample",
      "Fictional Kettle Mutual - Sample",
      "Fictional Pinecone Mutual - Sample",
      "Fictional Trellis Mutual - Sample",
      "Fictional Quarry Mutual - Sample",
    ]);
    expect(PolicySchema.array().parse(COMPARISON_OFFERS)).toHaveLength(8);
    expect(
      CurrentPolicySampleSchema.array().parse(CURRENT_POLICY_SAMPLES)
    ).toHaveLength(5);

    const carrierIds = new Set(CARRIERS.map((carrier) => carrier.id));
    expect(new Set(COMPARISON_OFFERS.map((offer) => offer.id)).size).toBe(8);
    expect(new Set(COMPARISON_OFFERS.map((offer) => offer.carrierId))).toEqual(
      carrierIds
    );
    for (const sample of CURRENT_POLICY_SAMPLES) {
      expect(carrierIds.has(sample.policy.carrierId)).toBe(true);
      expect(Object.keys(sample.policy.coverageTerms)).toHaveLength(8);
      for (const key of Object.keys(sample.policy.coverages) as Array<keyof typeof sample.policy.coverages>) {
        expect(sample.policy.coverageTerms[key].present).toBe(
          sample.policy.coverages[key]
        );
      }
      if (sample.policy.coverages.collision) {
        expect(sample.policy.coverageTerms.collision.deductibleCents).toBe(
          sample.policy.deductibleCents
        );
      }
    }
    for (const offer of COMPARISON_OFFERS) {
      expect(Object.keys(offer.coverageTerms)).toHaveLength(8);
      for (const key of Object.keys(offer.coverages) as Array<keyof typeof offer.coverages>) {
        expect(offer.coverageTerms[key].present).toBe(offer.coverages[key]);
      }
    }
  });

  it("rejects unknown policy fields and incomplete coverage maps", () => {
    expect(() =>
      PolicySchema.parse({ ...COMPARISON_OFFERS[0]!, unexpected: true })
    ).toThrow();

    const missingGap = Object.fromEntries(\n      Object.entries(COMPARISON_OFFERS[0]!.coverages).filter(\n        ([key]) => key !== "gap"\n      )\n    );
    expect(() =>
      PolicySchema.parse({ ...COMPARISON_OFFERS[0]!, coverages: missingGap })
    ).toThrow();

    expect(() =>
      PolicySchema.parse({
        ...COMPARISON_OFFERS[0]!,
        coverages: {
          ...COMPARISON_OFFERS[0]!.coverages,
          mysteryCoverage: true,
        },
      })
    ).toThrow();

    expect(() =>
      PolicySchema.parse({
        ...COMPARISON_OFFERS[0]!,
        coverageTerms: {
          ...COMPARISON_OFFERS[0]!.coverageTerms,
          roadside: {
            ...COMPARISON_OFFERS[0]!.coverageTerms.roadside,
            present: false,
          },
        },
      })
    ).toThrow();
  });

  it("rejects names and session ids outside the fictional fixture set", () => {
    expect(() =>
      CarrierSchema.parse({ ...CARRIERS[0]!, displayName: "Harbor Mutual" })
    ).toThrow();

    const invalidState = {
      schemaVersion: 1,
      sessionId: "c91e8654-2737-4ec1-a4e7-0294df927d84",
      currentStep: "policy",
      comparisonAcknowledged: false,
      selectedCurrentSampleId: "arbitrary-current-policy",
      priorities: null,
      selectedPolicyIds: ["arbitrary-offer"],
      updatedAt: "2026-08-01T12:00:00.000Z",
    };
    expect(UserStateSchema.safeParse(invalidState).success).toBe(false);
  });

  it("rejects duplicate selections and non-ordinal weights", () => {
    expect(() =>
      RankingPreferencesSchema.parse({
        mustHaveCoverages: ["roadside", "roadside"],
        weights: { annualPremium: 0, deductible: 0, mustHaveMatch: 0 },
      })
    ).toThrow();

    expect(
      RankingPreferencesSchema.safeParse({
        mustHaveCoverages: [],
        weights: { annualPremium: 2, deductible: 0, mustHaveMatch: 0 },
      }).success
    ).toBe(false);

    const duplicateOfferState = {
      schemaVersion: 1,
      sessionId: "c91e8654-2737-4ec1-a4e7-0294df927d84",
      currentStep: "compare",
      comparisonAcknowledged: true,
      selectedCurrentSampleId: "urban-renter-low-limits",
      priorities: {
        mustHaveCoverages: [],
        weights: { annualPremium: 0, deductible: 0, mustHaveMatch: 0 },
      },
      selectedPolicyIds: ["harbor-balanced", "harbor-balanced"],
      updatedAt: "2026-08-01T12:00:00.000Z",
    };
    expect(UserStateSchema.safeParse(duplicateOfferState).success).toBe(false);
  });
});
