# Ranking specification

Status: normative for sample-auto-v1.

The ranking is deterministic, local-only, and explanatory. It ranks eight fictional comparison offers against user-selected priorities. It does not predict suitability.

## Inputs

Each offer contributes annual premium and aggregate deductible in integer cents plus a complete boolean coverage map. Service model, repair model, extra coverages, exclusions, carrier identity, and presentation order are display context only.

The user contributes zero or more must-have coverages and one ordinal priority weight for each of the three scored criteria: annual premium, aggregate deductible, and must-have coverage match.

Weights are exactly 0, 1, or 3:

- 0: not important;
- 1: important;
- 3: very important.

These are ordinal choices used directly by the educational calculation. They are not statistical estimates.

## Active criteria

Annual premium and aggregate deductible are always active. Must-have match is active only when at least one must-have coverage is selected.

An inactive criterion has a null raw value, null score, effective weight 0, and weighted score 0. An empty must-have list is never treated as a perfect match.

## Effective weights

Let A be the active criteria. If every requested weight in A is zero, every active criterion receives an effective weight of 1. Otherwise each active criterion keeps its requested 0, 1, or 3 weight. Inactive criteria always receive 0.

This gives a defined comparison without silently selecting priorities.

## Criterion scores

All active criterion scores use a 0-100 scale.

Annual premium and aggregate deductible use candidate-set lower-is-better min-max normalization:

score(value) = 100 * (max - value) / (max - min)

The min and max come from the exact offer set being ranked. When max equals min, every offer receives 100 for that dimension.

Must-have coverage match is:

match = 100 * selected must-haves present / selected must-haves

Extra included coverages do not increase the match.

## Total

For each offer:

total = sum(score(c) * effectiveWeight(c)) / sum(effectiveWeight(c))

JavaScript number precision is retained throughout ranking. Rounding occurs only in presentation. Each breakdown exposes raw value, score, requested weight, effective weight, and weighted score.

## Ordering and ties

Offers sort by:

1. total descending;
2. annual premium ascending;
3. policy id ascending.

Rank numbers are assigned after sorting. This makes ties stable and output independent of input order.

## Deliberately unscored

Service model, repair model, carrier name, carrier summary, extra coverages, exclusions, and presentation order never affect totals. Those facts remain visible comparison context. Any future scored dimension requires a versioned specification, fixture revision, tests, and a new review gate.

## Example

For premiums 100, 200, and 300, scores are 100, 50, and 0. A policy matching two of three must-haves receives 66.66666666666667. A display may show 66.7%, but the total uses full precision.

## Invariants

- An empty offer list returns an empty ranking.
- A non-empty list always has premium and deductible active.
- Every total is finite and between 0 and 100.
- Every candidate appears exactly once.
- Input order cannot alter final order.
- Changing only display-context fields cannot alter totals.
