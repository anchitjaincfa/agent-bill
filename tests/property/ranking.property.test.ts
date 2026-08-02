import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { COMPARISON_OFFERS } from "../../fixtures";
import { rankPolicies } from "../../lib/ranking";
import type { Policy, RankingPreferences } from "../../lib/schema";

const zeroPreferences: RankingPreferences = {
  mustHaveCoverages: [],
  weights: {
    annualPremium: 0,
    deductible: 0,
    mustHaveMatch: 0,
  },
};

const weightArbitrary = fc.constantFrom<0 | 1 | 3>(0, 1, 3);

describe("ranking properties", () => {
  it("always returns finite bounded scores and every candidate exactly once", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            annualPremiumCents: fc.integer({ min: 0, max: 1_000_000 }),
            deductibleCents: fc.integer({ min: 0, max: 500_000 }),
          }),
          { minLength: 1, maxLength: 20 }
        ),
        weightArbitrary,
        weightArbitrary,
        (values, premiumWeight, deductibleWeight) => {
          const candidates: Policy[] = values.map((value, index) => ({
            ...COMPARISON_OFFERS[index % COMPARISON_OFFERS.length],
            id: "property-policy-" + index,
            ...value,
          }));
          const preferences: RankingPreferences = {
            ...zeroPreferences,
            weights: {
              annualPremium: premiumWeight,
              deductible: deductibleWeight,
              mustHaveMatch: 0,
            },
          };
          const ranked = rankPolicies(candidates, preferences);

          expect(ranked).toHaveLength(candidates.length);
          expect(new Set(ranked.map((entry) => entry.policy.id)).size).toBe(
            candidates.length
          );
          for (const entry of ranked) {
            expect(Number.isFinite(entry.totalScore)).toBe(true);
            expect(entry.totalScore).toBeGreaterThanOrEqual(0);
            expect(entry.totalScore).toBeLessThanOrEqual(100);
          }
        }
      )
    );
  });

  it("is deterministic regardless of candidate input order", () => {
    fc.assert(
      fc.property(
        fc.shuffledSubarray(COMPARISON_OFFERS, {
          minLength: COMPARISON_OFFERS.length,
          maxLength: COMPARISON_OFFERS.length,
        }),
        (permutation) => {
          const expected = rankPolicies(COMPARISON_OFFERS, zeroPreferences).map(
            (entry) => entry.policy.id
          );
          const actual = rankPolicies(permutation, zeroPreferences).map(
            (entry) => entry.policy.id
          );
          expect(actual).toEqual(expected);
        }
      )
    );
  });

  it("never lets display-only fields alter totals", () => {
    fc.assert(
      fc.property(fc.string(), fc.string(), (extra, exclusion) => {
        const original = COMPARISON_OFFERS[0];
        const changed: Policy = {
          ...original,
          id: "unscored-fields",
          serviceModel: "digital",
          repairModel: "network-only",
          extraCoverages: [extra || "sample extra"],
          exclusions: [exclusion || "sample exclusion"],
        };
        const ranked = rankPolicies([original, changed], zeroPreferences);
        expect(ranked[0].totalScore).toBe(ranked[1].totalScore);
      })
    );
  });
});
