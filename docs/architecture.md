# Architecture

## Scope

Agent Bill is a client-facing usability prototype for explaining how explicit
priorities can change an ordering of fictional insurance examples. The deployed
demo is intentionally smaller than a production insurance system.

The current application:

- uses Next.js, strict TypeScript, React, and Tailwind CSS;
- renders deterministic fictional fixtures;
- performs illustrative calculations in the interface;
- does not accept policy uploads or personal information;
- does not call carrier, agency, quote, payment, analytics, or messaging services;
- does not provide live quotes, eligibility, advice, applications, binding, or
  purchases; and
- is configured for non-indexing and a restrictive content security policy.

## Current demo boundary

The demo data flow is deliberately short:

1. A page loads static application code and fictional fixtures.
2. The participant changes explicit priority controls.
3. Client-side deterministic logic normalizes the visible weights.
4. The same client computes an illustrative score and ordering.
5. The interface explains inputs, math, tie-breaking, and limitations.

No step requires an external business system. Reloading the experience may reset
client-only demo state. Nothing in the prototype should be treated as a policy,
quote, recommendation, eligibility result, or transaction record.

## Presentation architecture

- `app/**` owns routes and route composition.
- `components/ui/**` owns reusable accessible primitives.
- `components/domain/**` owns fictional comparison concepts and deterministic
  interaction.
- `components/disclosure/**` owns the two disclosure channels and enforces the
  standalone fictional-offer invariant.
- `components/site/**` owns the marketing shell, educational navigation, footer,
  page introductions, and blueprint status language.
- `docs/**` owns constraints, rationale, testing targets, and future-boundary
  notes.

The blueprint is linked only from the site footer so the primary navigation stays
focused on the demo and educational material.

## Security and privacy posture

The demo minimizes risk by not collecting personal information. Browser requests
must remain limited to first-party application assets needed to run the deployed
prototype. There are no remote fonts, pixels, analytics, outbound messages,
uploads, or carrier calls.

Security headers and deployment controls are defense in depth, not evidence that
the demo is suitable for regulated or sensitive production data. See
`docs/security.md` for operational constraints.

## Proposed production boundary

A real insurance experience would be a separate system design and review. At
minimum it would require:

- verified customer identity, consent, and records lifecycle;
- data classification, encryption, least privilege, and auditable access;
- isolated document ingestion with malware scanning and confidence review;
- approved, monitored carrier or quote integrations;
- jurisdiction-aware disclosure and recordkeeping;
- model and calculation governance with versioning and human escalation;
- vendor due diligence, incident response, observability, and disaster recovery;
- accessibility, performance, privacy, and security validation at production
  scale; and
- licensed oversight for advice, suitability, applications, transactions, and
  fulfillment.

Those capabilities are not implemented or connected in this repository.
Licensed partner: none selected. The proposed blueprint is not a commitment or
claim of partner, carrier, quote, or purchasing availability.

## Architectural decision rules

1. Preserve the fictional-data and disclosure invariants before adding features.
2. Make inputs, transformations, and limitations observable to the participant.
3. Keep ranking deterministic; do not add hidden personalization or tracking.
4. Prefer data minimization over collecting information speculatively.
5. Treat any upload, external integration, recommendation, lead, or transaction
   request as a new architecture, legal, compliance, privacy, and security review.
6. Fail closed: missing or invalid demo data must not be presented as a real
   result.
