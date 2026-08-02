# Data model

The model is a strict, versioned boundary for fictional auto-insurance samples and browser-owned state. Runtime parsing uses Zod v4. Object inputs are strict, so unknown fields fail validation.

## Approved carrier fixture set

There are exactly eight low-collision sample carriers:

- Fictional Harbor Mutual - Sample
- Fictional Meadow Mutual - Sample
- Fictional Lantern Mutual - Sample
- Fictional Foxglove Mutual - Sample
- Fictional Kettle Mutual - Sample
- Fictional Pinecone Mutual - Sample
- Fictional Trellis Mutual - Sample
- Fictional Quarry Mutual - Sample

Each has a stable kebab-case id, short summary, service context, and sampleOnly true. The schema requires the "Fictional ... Mutual - Sample" pattern.

The fixture names are an allowlist. Before a release tag, maintainers compare normalized candidates against a denylist of known carrier marks and confusingly similar terms; any collision fails closed and requires replacement. The browser performs no trademark lookup or external request. The review is repository-owned evidence, not runtime network behavior.

## Policy and coverage terms

A policy contains ids, a sample display name, annual premium and aggregate policy deductible in nonnegative integer cents, a complete eight-key presence map, a complete eight-key coverageTerms map, service/repair context, display-only extras/exclusions, and sampleOnly true.

Every coverage term is strict and contains:

- present: boolean, required to match the presence map;
- limitCents: nonnegative integer or null;
- deductibleCents: nonnegative integer or null.

An absent coverage in a normalized policy or fixture must have both numeric fields null. Fixtures omitted at authoring are expanded deterministically by the parser into complete sample terms: liability-style keys receive sample limits, collision/comprehensive receive the aggregate policy deductible, rental reimbursement receives a sample limit, and non-monetary terms remain null. All five current samples and all eight offers therefore expose a complete map at runtime.

Reviewed extraction terms intentionally retain their last-entered limit and deductible while a coverage is toggled absent, so toggling it back on restores the reviewer’s values. When reviewed inputs are converted into the normalized current policy used for comparison, absent terms are normalized to null before policy presentation or ranking.

Coverage terms enable extraction and coverage-difference presentation. Ranking reads only present plus the separate aggregate policy deductible. Per-coverage limits/deductibles are deliberately unscored.

The eight keys are bodily injury, property damage, collision, comprehensive, uninsured motorist, roadside, rental reimbursement, and gap.

## Current-policy samples and offers

CurrentPolicySample is separate from comparison offers. It wraps one sample policy with an allowlisted id, persona label, scenario, and sampleOnly true.

There are five auto personas: urban renter/lower limits; household/higher deductible; two vehicles/younger driver without personal data; legacy minimum-limits; and bundled/near-tie.

There are eight comparison offers, one per approved carrier, and all eight enter ranking.

## Preferences and user state

Preferences contain a unique must-have array plus exactly three 0/1/3 weights for annual premium, aggregate policy deductible, and must-have match. Empty means "none selected"; there are no defaults.

UserState version 1 stores only an allowlisted current-sample id, allowlisted unique offer ids, UUID session id, flow step, one acknowledgement, preferences, and timestamp. It never embeds imported policy data, so a crafted session export cannot introduce a real brand.

State belongs to the browser session. Persistence is sessionStorage with in-memory fallback. Client import/export uses a strict envelope; stale or corrupt stored state is deleted and treated as empty. There are no cookies, server uploads, or API routes. FlowGuard is pedagogical, not an authorization boundary.

## Manifest and versioning

The sample-auto-v1 manifest pins counts and golden FNV-1a hashes over canonical UTF-8 JSON. Object keys use code-unit ordering; arrays preserve order. The hash is a drift detector, not a security primitive.

Breaking session changes increment state and envelope versions. Ranking changes update docs/ranking.md and require a fixture-set revision. Old input is migrated explicitly; permissive unknown fields are not migration.
