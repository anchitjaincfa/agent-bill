import { describe, expect, it } from "vitest";
import { SAMPLE_POLICIES } from "../../fixtures";
import type { Policy, RankingPreferences } from "../../lib/schema";
import {
  coverageMatchPercentage,
  normalizeLowerIsBetter,
  rankPolicies,
} from "../../lib/ranking";

const zeroPreferences: RankingPreferences = {
  mustHaveCoverages: [],
  preferredServiceModel: null,
  preferredRepairModel: null,
  weights: {
    annualPremium: 0,
    deductible: 0,
    mustHaveMatch: 0,
    serviceModelMatch: 0,
    repairModelMatch: 0,
  },
};

describe("ranking", () => {
  it("normalizes lower values to a 0-100 range", () => {
    expect(normalizeLowerIsBetter(100, [100, 200, 300])).toBe(100);
    expect(normalizeLowerIsBetter(200, [100, 200, 300])).toBe(50);
    expect(normalizeLowerIsBetter(300, [100, 200, 300])).toBe(0);
  });

  it("assigns 100 when a lower-is-better dimension has zero variance", () => {
    expect(normalizeLowerIsBetter(250, [250, 250, 250])).toBe(100);
  });

  it("makes must-have matching inactive when nothing is selected", () => {
    const [result] = rankPolicies([SAMPLE_POLICIES[0]], zeroPreferences);
    expect(result.breakdown.mustHaveMatch.active).toBe(false);
    expect(result.breakdown.mustHaveMatch.score).toBeNull();
    expect(result.breakdown.mustHaveMatch.effectiveWeight).toBe(0);
  });

  it("uses equal weights when every active requested weight is zero", () => {
    const [result] = rankPolicies(SAMPLE_POLICIES, zeroPreferences);
    expect(result.breakdown.annualPremium.effectiveWeight).toBe(1);
    expect(result.breakdown.deductible.effectiveWeight).toBe(1);
    expect(result.breakdown.mustHaveMatch.effectiveWeight).toBe(0);
  });

  it("computes must-have match as a percentage of selected items", () => {
    const value = coverageMatchPercentage(SAMPLE_POLICIES[0], [
      "roadside",
      "rentalReimbursement",
    ]);
    expect(value).toBe(50);
  });

  it("keeps full-precision totals and applies the documented weights", () => {
    const preferences: RankingPreferences = {
      ...zeroPreferences,
      mustHaveCoverages: ["roadside", "rentalReimbursement", "gap"],
      weights: {
        ...zeroPreferences.weights,
        annualPremium: 3,
        deductible: 1,
        mustHaveMatch: 3,
      },
    };
    const ranked = rankPolicies(SAMPLE_POLICIES, preferences);
    const harbor = ranked.find((entry) => entry.policy.id === "harbor-balanced");
    expect(harbor).toBeDefined();
    expect(harbor?.totalScore).toBe(
      ((harbor?.breakdown.annualPremium.score ?? 0) * 3 +
        (harbor?.breakdown.deductible.score ?? 0) +
        (harbor?.breakdown.mustHaveMatch.score ?? 0) * 3) /
        7
    );
  });

  it("breaks exact score ties by premium and then id", () => {
    const base = SAMPLE_POLICIES[0];
    const candidates: Policy[] = [
      { ...base, id: "z-policy", annualPremiumCents: 100000 },
      { ...base, id: "b-policy", annualPremiumCents: 90000 },
      { ...base, id: "a-policy", annualPremiumCents: 90000 },
    ];
    const preferences: RankingPreferences = {
      ...zeroPreferences,
      weights: { ...zeroPreferences.weights, deductible: 1 },
    };

    expect(rankPolicies(candidates, preferences).map((item) => item.policy.id)).toEqual([
      "a-policy",
      "b-policy",
      "z-policy",
    ]);
  });

  it("does not score extra coverages or exclusions", () => {
    const base = SAMPLE_POLICIES[0];
    const changed: Policy = {
      ...base,
      id: "changed-details",
      extraCoverages: ["A completely different sample extra"],
      exclusions: ["A completely different sample exclusion"],
    };
    const ranked = rankPolicies([base, changed], zeroPreferences);
    expect(ranked[0].totalScore).toBe(ranked[1].totalScore);
  });
});
