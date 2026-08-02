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

describe("ranking", () => {
  it("ranks all eight comparison offers", () => {
    expect(rankPolicies(COMPARISON_OFFERS, zeroPreferences)).toHaveLength(8);
  });

  it("normalizes lower values to a 0-100 range", () => {
    expect(normalizeLowerIsBetter(100, [100, 200, 300])).toBe(100);
    expect(normalizeLowerIsBetter(200, [100, 200, 300])).toBe(50);
    expect(normalizeLowerIsBetter(300, [100, 200, 300])).toBe(0);
  });

  it("assigns 100 when a lower-is-better dimension has zero variance", () => {
    expect(normalizeLowerIsBetter(250, [250, 250, 250])).toBe(100);
  });

  it("makes must-have matching inactive when nothing is selected", () => {
    const [result] = rankPolicies([COMPARISON_OFFERS[0]], zeroPreferences);
    expect(result.breakdown.mustHaveMatch.active).toBe(false);
    expect(result.breakdown.mustHaveMatch.score).toBeNull();
    expect(result.breakdown.mustHaveMatch.effectiveWeight).toBe(0);
  });

  it("uses equal weights when every active requested weight is zero", () => {
    const [result] = rankPolicies(COMPARISON_OFFERS, zeroPreferences);
    expect(result.breakdown.annualPremium.effectiveWeight).toBe(1);
    expect(result.breakdown.deductible.effectiveWeight).toBe(1);
    expect(result.breakdown.mustHaveMatch.effectiveWeight).toBe(0);
  });

  it("computes must-have match as a percentage of selected items", () => {
    const value = coverageMatchPercentage(COMPARISON_OFFERS[0], [
      "roadside",
      "rentalReimbursement",
    ]);
    expect(value).toBe(50);
  });

  it("keeps full-precision totals and applies the documented weights", () => {
    const preferences: RankingPreferences = {
      mustHaveCoverages: ["roadside", "rentalReimbursement", "gap"],
      weights: {
        annualPremium: 3,
        deductible: 1,
        mustHaveMatch: 3,
      },
    };
    const ranked = rankPolicies(COMPARISON_OFFERS, preferences);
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
    const base = COMPARISON_OFFERS[0];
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
  });

  it("does not score service, repair, extras, or exclusions", () => {
    const base = COMPARISON_OFFERS[0];
    const changed: Policy = {
      ...base,
      id: "changed-details",
      serviceModel: "digital",
      repairModel: "network-only",
      extraCoverages: ["A completely different sample extra"],
      exclusions: ["A completely different sample exclusion"],
    };
    const ranked = rankPolicies([base, changed], zeroPreferences);
    expect(ranked[0].totalScore).toBe(ranked[1].totalScore);
  });
});
