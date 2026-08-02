import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { SAMPLE_POLICIES } from "../../fixtures";
import { rankPolicies } from "../../lib/ranking";
import type { Policy, RankingPreferences } from "../../lib/schema";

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
            ...SAMPLE_POLICIES[index % SAMPLE_POLICIES.length],
            id: "property-policy-" + index,
            ...value,
          }));
          const preferences: RankingPreferences = {
            ...zeroPreferences,
            weights: {
              ...zeroPreferences.weights,
              annualPremium: premiumWeight,
              deductible: deductibleWeight,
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
        fc.shuffledSubarray(SAMPLE_POLICIES, {
          minLength: SAMPLE_POLICIES.length,
          maxLength: SAMPLE_POLICIES.length,
        }),
        (permutation) => {
          const expected = rankPolicies(SAMPLE_POLICIES, zeroPreferences).map(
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

  it("never lets extras or exclusions alter totals", () => {
    fc.assert(
      fc.property(fc.string(), fc.string(), (extra, exclusion) => {
        const original = SAMPLE_POLICIES[0];
        const changed: Policy = {
          ...original,
          id: "unscored-fields",
          extraCoverages: [extra || "sample extra"],
          exclusions: [exclusion || "sample exclusion"],
        };
        const ranked = rankPolicies([original, changed], zeroPreferences);
        expect(ranked[0].totalScore).toBe(ranked[1].totalScore);
      })
    );
  });
});
