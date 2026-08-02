import type {
  CoverageKey,
  Policy,
  RankingPreferences,
} from "./schema";

export const CRITERION_IDS = [
  "annualPremium",
  "deductible",
  "mustHaveMatch",
] as const;

export type CriterionId = (typeof CRITERION_IDS)[number];

export interface CriterionBreakdown {
  criterion: CriterionId;
  active: boolean;
  rawValue: number | null;
  score: number | null;
  requestedWeight: 0 | 1 | 3;
  effectiveWeight: number;
  weightedScore: number;
}

export interface RankedPolicy {
  policy: Policy;
  rank: number;
  totalScore: number;
  breakdown: Record<CriterionId, CriterionBreakdown>;
}

function compareCodeUnits(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

export function normalizeLowerIsBetter(
  value: number,
  values: readonly number[]
): number {
  if (values.length === 0) {
    throw new Error("At least one value is required for normalization.");
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) {
    return 100;
  }

  return ((max - value) / (max - min)) * 100;
}

export function coverageMatchPercentage(
  policy: Policy,
  mustHaveCoverages: readonly CoverageKey[]
): number | null {
  if (mustHaveCoverages.length === 0) {
    return null;
  }

  const matches = mustHaveCoverages.filter(
    (coverage) => policy.coverages[coverage]
  ).length;

  return (matches / mustHaveCoverages.length) * 100;
}

function isCriterionActive(
  criterion: CriterionId,
  preferences: RankingPreferences
): boolean {
  return (
    criterion !== "mustHaveMatch" ||
    preferences.mustHaveCoverages.length > 0
  );
}

function rawAndScore(
  criterion: CriterionId,
  policy: Policy,
  candidates: readonly Policy[],
  preferences: RankingPreferences
): { rawValue: number; score: number } {
  switch (criterion) {
    case "annualPremium":
      return {
        rawValue: policy.annualPremiumCents,
        score: normalizeLowerIsBetter(
          policy.annualPremiumCents,
          candidates.map((candidate) => candidate.annualPremiumCents)
        ),
      };
    case "deductible":
      return {
        rawValue: policy.deductibleCents,
        score: normalizeLowerIsBetter(
          policy.deductibleCents,
          candidates.map((candidate) => candidate.deductibleCents)
        ),
      };
    case "mustHaveMatch": {
      const match = coverageMatchPercentage(
        policy,
        preferences.mustHaveCoverages
      );
      if (match === null) {
        throw new Error("An inactive must-have criterion cannot be scored.");
      }
      return { rawValue: match, score: match };
    }
  }
}

function buildBreakdown(
  policy: Policy,
  candidates: readonly Policy[],
  preferences: RankingPreferences
): Record<CriterionId, CriterionBreakdown> {
  const activeCriteria = CRITERION_IDS.filter((criterion) =>
    isCriterionActive(criterion, preferences)
  );
  const allActiveWeightsAreZero = activeCriteria.every(
    (criterion) => preferences.weights[criterion] === 0
  );

  return Object.fromEntries(
    CRITERION_IDS.map((criterion) => {
      const active = activeCriteria.includes(criterion);
      const requestedWeight = preferences.weights[criterion];
      const effectiveWeight = active
        ? allActiveWeightsAreZero
          ? 1
          : requestedWeight
        : 0;

      if (!active) {
        return [
          criterion,
          {
            criterion,
            active: false,
            rawValue: null,
            score: null,
            requestedWeight,
            effectiveWeight: 0,
            weightedScore: 0,
          },
        ] as const;
      }

      const { rawValue, score } = rawAndScore(
        criterion,
        policy,
        candidates,
        preferences
      );

      return [
        criterion,
        {
          criterion,
          active: true,
          rawValue,
          score,
          requestedWeight,
          effectiveWeight,
          weightedScore: score * effectiveWeight,
        },
      ] as const;
    })
  ) as Record<CriterionId, CriterionBreakdown>;
}

export function rankPolicies(
  candidates: readonly Policy[],
  preferences: RankingPreferences
): RankedPolicy[] {
  if (candidates.length === 0) {
    return [];
  }

  const scored = candidates.map((policy) => {
    const breakdown = buildBreakdown(policy, candidates, preferences);
    const denominator = CRITERION_IDS.reduce(
      (sum, criterion) => sum + breakdown[criterion].effectiveWeight,
      0
    );
    if (denominator === 0) {
      throw new Error("Ranking requires at least one active criterion.");
    }

    const numerator = CRITERION_IDS.reduce(
      (sum, criterion) => sum + breakdown[criterion].weightedScore,
      0
    );

    return {
      policy,
      totalScore: numerator / denominator,
      breakdown,
    };
  });

  scored.sort((left, right) => {
    const scoreOrder = right.totalScore - left.totalScore;
    if (scoreOrder !== 0) {
      return scoreOrder;
    }

    const premiumOrder =
      left.policy.annualPremiumCents - right.policy.annualPremiumCents;
    if (premiumOrder !== 0) {
      return premiumOrder;
    }

    return compareCodeUnits(left.policy.id, right.policy.id);
  });

  return scored.map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
}
