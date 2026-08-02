import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { COMPARISON_OFFERS } from "../../fixtures";
import { rankPolicies } from "../../lib/ranking";
import type { Policy, RankingPreferences } from "../../lib/schema";

const zeroPreferences: RankingPreferences = {
  mustHaveCoverages: [],
  weights: { annualPremium: 0, deductible: 0, mustHaveMatch: 0 },
};

const weightArbitrary = fc.constantFrom(0, 1, 3) as fc.Arbitrary<0 | 1 | 3>;

describe("ranking properties", () => {
  it("returns finite bounded scores and every candidate exactly once", () => {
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
            ...COMPARISON_OFFERS[index % COMPARISON_OFFERS.length]!,
            id: "property-policy-" + index,
            ...value,
          }));
          const ranked = rankPolicies(candidates, {
            ...zeroPreferences,
            weights: {
              annualPremium: premiumWeight,
              deductible: deductibleWeight,
              mustHaveMatch: 0,
            },
          });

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

  it("never lets display-only context alter totals", () => {
    fc.assert(
      fc.property(
        fc.constantFrom("digital", "hybrid", "local-agent"),
        fc.constantFrom("any-shop", "network-only"),
        fc.string({ maxLength: 40 }),
        (serviceModel, repairModel, label) => {
          const changed = COMPARISON_OFFERS.map((offer, index): Policy => ({
            ...offer,
            serviceModel,
            repairModel,
            coverageTerms: {
              ...offer.coverageTerms,
              bodilyInjury: {
                ...offer.coverageTerms.bodilyInjury,
                limitCents: offer.coverageTerms.bodilyInjury.limitCents! + index + 1,
              },
            },
            extraCoverages: [(label || "sample extra") + index],
            exclusions: [(label || "sample exclusion") + index],
          }));
          const expected = rankPolicies(COMPARISON_OFFERS, zeroPreferences).map(
            (entry) => [entry.policy.id, entry.totalScore]
          );
          const actual = rankPolicies(changed, zeroPreferences).map(
            (entry) => [entry.policy.id, entry.totalScore]
          );
          expect(actual).toEqual(expected);
        }
      )
    );
  });

  it("keeps all-zero must-have rankings bounded with three active criteria", () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(
          fc.constantFrom(
            "bodilyInjury",
            "propertyDamage",
            "collision",
            "comprehensive",
            "uninsuredMotorist",
            "roadside",
            "rentalReimbursement",
            "gap"
          ),
          { minLength: 1, maxLength: 8 }
        ),
        (mustHaveCoverages) => {
          const ranked = rankPolicies(COMPARISON_OFFERS, {
            mustHaveCoverages,
            weights: { annualPremium: 0, deductible: 0, mustHaveMatch: 0 },
          });
          for (const entry of ranked) {
            expect(entry.totalScore).toBeGreaterThanOrEqual(0);
            expect(entry.totalScore).toBeLessThanOrEqual(100);
          }
        }
      )
    );
  });
});
