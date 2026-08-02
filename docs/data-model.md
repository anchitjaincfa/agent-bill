# Data model

The model is a strict, versioned boundary for fictional auto-insurance samples and browser-owned user state. Runtime parsing uses Zod v4. Every object schema is strict, so unknown fields fail validation instead of being silently retained.

## Carrier

A carrier contains:

- id: stable lowercase kebab-case identifier;
- displayName: must match "Fictional ... - Sample";
- summary: short sample description;
- serviceModels: one or more supported service modes;
- sampleOnly: literal true.

There are eight deterministic carrier fixtures. The naming rule makes accidental presentation as a real company materially harder.

## Policy

A policy contains:

- id and carrierId;
- displayName;
- annualPremiumCents and deductibleCents as finite, nonnegative integers;
- a complete boolean map for eight coverage keys;
- serviceModel: digital, hybrid, or local-agent;
- repairModel: any-shop or network-only;
- extraCoverages and exclusions as bounded display-only string arrays;
- sampleOnly: literal true.

Money is stored in cents to avoid ambiguous decimal input. The schema describes sample comparison facts only; it has no personal identity, payment, contact, telemetry, or external-system fields.

The eight coverage keys are bodily injury, property damage, collision, comprehensive, uninsured motorist, roadside, rental reimbursement, and gap.

## Ranking preferences

Preferences contain:

- mustHaveCoverages: a unique array, which may be empty;
- preferredServiceModel: selected value or null;
- preferredRepairModel: selected value or null;
- weights for annual premium, deductible, must-have match, service-model match, and repair-model match.

Every weight is exactly 0, 1, or 3. Null and empty values preserve an explicit "none selected" state; the model supplies no preference defaults.

## User state

UserState is schema version 1 and contains:

- a UUID session id;
- the current educational flow step;
- one comparisonAcknowledged boolean;
- an imported sample policy or null;
- ranking priorities or null;
- up to five selected policy ids;
- an offset-aware updatedAt timestamp.

The state is owned by the browser session. It is persisted in sessionStorage with an in-memory fallback when storage is unavailable. Import and export use a strict versioned envelope named "agent-bill-sample-session". The intended UI path uses client FileReader and client download APIs; no server upload is required.

The flow guard uses state to teach the intended sequence. It is not an authorization boundary. There are no protected server resources behind it.

## Fixture inventory

The sample-auto-v1 fixture set contains eight carriers and five auto-oriented policies. Five carriers have policy examples; the remaining three reserve deterministic, clearly fictional context for later scenarios.

Policy fixtures intentionally vary premium, deductible, coverage booleans, service model, repair model, extras, and exclusions. No fixture uses a real carrier brand.

## Manifest and hashes

The fixture manifest records:

- fixture-set version;
- carrier and policy counts;
- a carrier hash;
- a policy hash;
- a combined hash;
- the algorithm identifier.

Objects are serialized with recursively sorted object keys while preserving array order, then hashed with 32-bit FNV-1a over UTF-8 bytes. This hash is a deterministic change detector, not a security primitive.

A release or test can pin the exported manifest. Any intended fixture edit should change the fixture-set version or update the reviewed pin. Unintended changes fail verification. Tests also confirm manifest determinism and mismatch detection.

## Versioning rules

A schema-breaking field change increments UserState.schemaVersion and the export-envelope version. A scoring-semantic change updates docs/ranking.md and should use a new fixture-set version. Migrations must parse old input explicitly; permissive unknown-field behavior is not an acceptable migration strategy.
