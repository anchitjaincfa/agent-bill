import { describe, expect, it } from "vitest";
import { COMPARISON_OFFERS } from "../../fixtures";
import type { Policy, RankingPreferences } from "../../lib/schema";
import {
  coverageMatchPercentage,
  normalizeLowerIsBetter,
  rankPolicies,
} from "../../lib/ranking";

const zeroPreferences: RankingPreferences = {
  mustHaveCoverages: [],
  weights: {
    annualPremium: 0,
    deductible: 0,
    mustHaveMatch: 0,
  },
};

function scorePairs(policies: readonly Policy[]): Array<[string, number]> {
  return rankPolicies(policies, zeroPreferences).map(
    (entry) => [entry.policy.id, entry.totalScore] as [string, number]
  );
}

describe("ranking", () => {
  it("ranks all eight comparison offers and handles an empty set", () => {
    expect(rankPolicies(COMPARISON_OFFERS, zeroPreferences)).toHaveLength(8);
    expect(rankPolicies([], zeroPreferences)).toEqual([]);
  });

  it("normalizes lower values and assigns 100 at zero variance", () => {
    expect(normalizeLowerIsBetter(100, [100, 200, 300])).toBe(100);
    expect(normalizeLowerIsBetter(200, [100, 200, 300])).toBe(50);
    expect(normalizeLowerIsBetter(300, [100, 200, 300])).toBe(0);
    expect(normalizeLowerIsBetter(250, [250, 250, 250])).toBe(100);
  });

  it("makes must-have matching inactive when nothing is selected", () => {
    const result = rankPolicies(
      [COMPARISON_OFFERS[0]!],
      zeroPreferences
    )[0]!;
    expect(result.breakdown.mustHaveMatch.active).toBe(false);
    expect(result.breakdown.mustHaveMatch.score).toBeNull();
    expect(result.breakdown.mustHaveMatch.effectiveWeight).toBe(0);
  });

  it("uses equal weights when all two or all three active weights are zero", () => {
    const withoutMustHaves = rankPolicies(
      COMPARISON_OFFERS,
      zeroPreferences
    )[0]!;
    expect(withoutMustHaves.breakdown.annualPremium.effectiveWeight).toBe(1);
    expect(withoutMustHaves.breakdown.deductible.effectiveWeight).toBe(1);
    expect(withoutMustHaves.breakdown.mustHaveMatch.effectiveWeight).toBe(0);

    const withMustHaves = rankPolicies(COMPARISON_OFFERS, {
      ...zeroPreferences,
      mustHaveCoverages: ["roadside"],
    })[0]!;
    expect(withMustHaves.breakdown.annualPremium.effectiveWeight).toBe(1);
    expect(withMustHaves.breakdown.deductible.effectiveWeight).toBe(1);
    expect(withMustHaves.breakdown.mustHaveMatch.effectiveWeight).toBe(1);
  });

  it("computes must-have match with full operation-order precision", () => {
    expect(
      coverageMatchPercentage(COMPARISON_OFFERS[0]!, [
        "bodilyInjury",
        "roadside",
        "rentalReimbursement",
      ])
    ).toBe((2 / 3) * 100);
  });

  it("keeps full-precision totals and applies ordinal weights", () => {
    const preferences: RankingPreferences = {
      mustHaveCoverages: ["roadside", "rentalReimbursement", "gap"],
      weights: {
        annualPremium: 3,
        deductible: 1,
        mustHaveMatch: 3,
      },
    };
    const harbor = rankPolicies(COMPARISON_OFFERS, preferences).find(
      (entry) => entry.policy.id === "harbor-balanced"
    )!;
    expect(harbor.totalScore).toBe(
      (harbor.breakdown.annualPremium.score! * 3 +
        harbor.breakdown.deductible.score! +
        harbor.breakdown.mustHaveMatch.score! * 3) /
        7
    );
  });

  it("breaks exact score ties by premium and then id", () => {
    const base = COMPARISON_OFFERS[0]!;
    const candidates: Policy[] = [
      { ...base, id: "z-policy", annualPremiumCents: 100000 },
      { ...base, id: "b-policy", annualPremiumCents: 90000 },
      { ...base, id: "a-policy", annualPremiumCents: 90000 },
    ];
    const preferences: RankingPreferences = {
      ...zeroPreferences,
      weights: { annualPremium: 0, deductible: 1, mustHaveMatch: 0 },
    };
    expect(rankPolicies(candidates, preferences).map((item) => item.policy.id)).toEqual([
      "a-policy",
      "b-policy",
      "z-policy",
    ]);

    const fixtureOrder = rankPolicies(COMPARISON_OFFERS, zeroPreferences).map(
      (item) => item.policy.id
    );
    expect(fixtureOrder.indexOf("meadow-value")).toBeLessThan(
      fixtureOrder.indexOf("foxglove-flex")
    );
  });

  it("does not score per-coverage terms, service, repair, extras, or exclusions", () => {
    const changed = COMPARISON_OFFERS.map((offer, index): Policy => ({
      ...offer,
      serviceModel: offer.serviceModel === "digital" ? "hybrid" : "digital",
      repairModel:
        offer.repairModel === "any-shop" ? "network-only" : "any-shop",
      coverageTerms: {
        ...offer.coverageTerms,
        bodilyInjury: {
          ...offer.coverageTerms.bodilyInjury,
          limitCents: offer.coverageTerms.bodilyInjury.limitCents! + index + 1,
        },
        collision: {
          ...offer.coverageTerms.collision,
          deductibleCents:
            (offer.coverageTerms.collision.deductibleCents ?? 0) + index + 1,
        },
      },
      extraCoverages: ["Changed sample extra " + index],
      exclusions: ["Changed sample exclusion " + index],
    }));
    expect(scorePairs(changed)).toEqual(scorePairs(COMPARISON_OFFERS));
  });
});
