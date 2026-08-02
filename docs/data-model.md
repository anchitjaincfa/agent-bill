# Data model

The model is a strict, versioned boundary for fictional auto-insurance samples and browser-owned user state. Runtime parsing uses Zod v4. All object schemas are strict, so unknown fields fail validation.

## Carrier

A carrier has a stable kebab-case id, a display name matching "Fictional ... - Sample", a short summary, one or more service models, and sampleOnly set to true.

There are exactly eight deterministic carrier fixtures. Every name is unmistakably fictional.

## Policy and offer

A policy has ids, a display name, annual premium and aggregate deductible in nonnegative integer cents, a complete eight-key coverage map, service and repair context, bounded extra-coverage and exclusion arrays, and sampleOnly set to true.

The coverage keys are bodily injury, property damage, collision, comprehensive, uninsured motorist, roadside, rental reimbursement, and gap.

The comparison set has exactly eight offer fixtures, one per fictional carrier. All eight are ranked. Service, repair, extras, and exclusions are retained for display but are not ranking inputs.

## Current-policy samples

CurrentPolicySample is separate from a comparison offer. It wraps one sample policy with a stable id, persona label, scenario explanation, and sampleOnly set to true.

There are exactly five auto-policy personas:

- urban renter with lower limits;
- household with a higher deductible;
- two vehicles with a younger driver, without personal details;
- legacy minimum-limits policy;
- bundled household with a designed near-tie.

They are scenario selectors, not user uploads or real customer records.

## Ranking preferences

Preferences contain a unique must-have coverage array and exactly three weights: annual premium, aggregate deductible, and must-have match. Every weight is 0, 1, or 3. An empty array preserves "none selected"; there are no defaults.

## User state

UserState schema version 1 contains a UUID session id, current educational step, one comparison acknowledgement, one selected current sample policy or null, priorities or null, up to eight offer ids, and an offset-aware timestamp.

The browser session owns this state. Persistence uses sessionStorage with an in-memory fallback. Client import/export uses a strict versioned envelope. The intended UI uses FileReader and a client-generated download. There is no cookie, server upload, or API route.

FlowGuard uses this state to teach the route sequence. It is not an authorization boundary.

## Fixture manifest

The sample-auto-v1 manifest records carrier count, current-policy sample count, comparison-offer count, separate hashes, a combined hash, and an algorithm id.

Objects are canonicalized with recursively sorted object keys while array order is preserved, then hashed with 32-bit FNV-1a over UTF-8 bytes. This is a deterministic change detector, not a security primitive. Tests confirm determinism and detect pinned-manifest mismatches.

## Versioning

Breaking session changes increment both the state schema and export-envelope version. Ranking-semantic changes update docs/ranking.md and require a fixture-set revision. Old input must be migrated explicitly; permissive unknown-field handling is not a migration.
