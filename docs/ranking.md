# Ranking specification

Status: normative for sample-auto-v1.

The ranking is deterministic, local-only, and explanatory. It compares fictional sample policies; it does not predict suitability and does not score carrier identity, extra coverages, or exclusions.

## Inputs

Each candidate policy contributes:

- annual premium in integer cents;
- deductible in integer cents;
- a complete boolean coverage map;
- a service model;
- a repair model.

The user state contributes:

- zero or more must-have coverages;
- an optional preferred service model;
- an optional preferred repair model;
- one priority weight per criterion.

Priority weights are ordinal values only:

- 0: not important;
- 1: important;
- 3: very important.

These values express ordering, not cardinal claims. A weight of 3 means the dimension receives three times the contribution of a weight of 1 in this educational model.

## Active criteria

The criteria are annualPremium, deductible, mustHaveMatch, serviceModelMatch, and repairModelMatch.

Annual premium and deductible are always active. Must-have match is active only when at least one must-have coverage is selected. Service-model match and repair-model match are active only when the corresponding preference is selected.

An inactive criterion has a null raw value, null score, effective weight 0, and weighted score 0. In particular, an empty must-have list is not treated as a perfect match.

## Effective weights

Let A be the active criteria and requestedWeight(c) be one of 0, 1, or 3.

If every requested weight in A is zero, each active criterion receives an effective weight of 1. Otherwise each active criterion keeps its requested weight. Inactive criteria always receive an effective weight of 0.

This fallback guarantees a defined comparison without silently preselecting user priorities.

## Criterion scores

All active criterion scores are on a 0-100 scale.

### Lower-is-better dimensions

Annual premium and deductible use candidate-set min-max normalization:

score(value) = 100 * (max - value) / (max - min)

The min and max come from the exact candidate set being ranked. If max equals min, every candidate receives 100 for that dimension. This zero-variance rule says the dimension does not distinguish candidates; it avoids division by zero.

### Must-have match

match = 100 * number of selected must-haves present / number of selected must-haves

This is a percentage over selected items only. Extra included coverages do not increase the score.

### Categorical matches

Service-model and repair-model scores are 100 for an exact match and 0 otherwise.

## Total

For each policy:

total = sum(score(c) * effectiveWeight(c)) / sum(effectiveWeight(c))

The implementation retains JavaScript number precision throughout ranking. Rounding is display-only. The breakdown exposes raw value, criterion score, requested weight, effective weight, and weighted score so the result can be explained without reverse engineering.

## Ordering and ties

Policies are sorted by:

1. total descending;
2. annual premium ascending;
3. policy id in locale string order.

Rank numbers are assigned after sorting. This produces a stable result independent of the input order.

## Deliberately unscored

Carrier name, carrier summary, extra coverages, exclusions, and presentation order are never used in the total. Extras and exclusions remain visible comparison context. A future scoring dimension requires a versioned specification, fixture revision, unit tests, property tests, and a fresh milestone review.

## Numeric examples

For premiums 100, 200, and 300, lower-is-better scores are 100, 50, and 0. For three selected must-haves where a policy includes two, must-have match is 66.66666666666667. A display may show 66.7%, but the total uses the full value.

## Invariants

- An empty candidate list returns an empty ranking.
- A non-empty candidate list has at least annual premium and deductible active.
- Every total is finite and between 0 and 100.
- Every candidate appears exactly once.
- Input order does not alter final order.
- Changing only extras or exclusions does not alter totals.
