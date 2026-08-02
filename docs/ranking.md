# Ranking specification

Status: normative for sample-auto-v1.

The ranking is deterministic, local-only, and explanatory. It ranks eight fictional comparison offers against user-selected priorities. It does not predict suitability.

## Inputs

Each offer contributes annual premium in integer cents, one aggregate policy deductible in integer cents, and presence booleans from a complete coverage map.

Per-coverage display terms also record presence, limit cents or null, and deductible cents or null for every coverage. Those richer terms support extraction and side-by-side explanation, but only presence feeds must-have matching and only the aggregate policy deductible feeds the deductible dimension.

The user contributes zero or more must-have coverages and one ordinal weight for each of exactly three scored criteria: annual premium, aggregate policy deductible, and must-have coverage match.

Weights are exactly 0, 1, or 3:

- 0: not important;
- 1: important;
- 3: very important.

## Active criteria

Annual premium and aggregate policy deductible are always active. Must-have match is active only when at least one must-have coverage is selected.

An inactive criterion has null raw value, null score, effective weight 0, and weighted score 0. An empty must-have list is never a perfect match.

## Effective weights

If every active requested weight is zero, every active criterion receives effective weight 1. Otherwise active criteria keep their requested 0, 1, or 3. Inactive criteria always receive 0.

## Criterion scores

Premium and aggregate policy deductible use candidate-set lower-is-better min-max normalization:

score(value) = ((max - value) / (max - min)) * 100

When max equals min, every offer receives 100 for that dimension.

Must-have match is:

match = (selected must-haves present / selected must-haves) * 100

Extra included coverages do not increase the match.

## Total

total = sum(score(c) * effectiveWeight(c)) / sum(effectiveWeight(c))

JavaScript number precision is retained throughout ranking. Rounding occurs only for display. Breakdowns expose raw value, score, requested weight, effective weight, and weighted score.

## Ordering and ties

Offers sort by total descending, annual premium ascending, then policy id by JavaScript code-unit order. Rank numbers are assigned after sorting, so input order cannot alter the result.

## Deliberately unscored display context

These fields never affect totals:

- per-coverage limits;
- per-coverage deductibles;
- service model;
- repair model;
- carrier name and summary;
- extra coverages and exclusions;
- presentation order.

They remain visible comparison context. Tests mutate these fields across all eight offers and require identical id/score pairs. Any new scoring dimension requires a versioned specification, fixture revision, tests, and review gate.

## Invariants

- Empty input returns an empty ranking.
- A non-empty list always has premium and deductible active.
- Totals are finite and between 0 and 100.
- Every candidate appears exactly once.
- Input order cannot alter final order.
- Display-only context cannot alter totals.
