# Accepted implementation plan

This document records the four-round planning debate and the final implementation sequence. The product is an unmistakably fictional, educational auto-policy comparison called Agent Bill.

## Round 1 - scope, trust, and prohibited capabilities

The debate tested whether a broad feature list would accidentally imply a real insurance transaction or introduce unnecessary data handling.

Accepted decision:

- Use deterministic fictional samples only.
- Do not add real uploads, personal information, OCR, language-model processing, payments, outbound messages, carrier calls, or real brands.
- Make fictional status persistent and unmistakable.
- Keep extra coverage and exclusion facts visible but outside the score.
- Design every screen so a user cannot reasonably mistake the experience for a live insurance service.

Rejected expansion: account creation, identity capture, real declarations-page processing, live pricing, sales handoff, affiliate links, or a path that contacts another party.

## Round 2 - architecture, privacy, and state ownership

The debate compared server persistence with a browser-owned demonstration.

Accepted decision:

- Browser sessionStorage is the primary state store, with an in-memory fallback.
- Import, export, and delete remain client-side. File import uses FileReader; export uses a client-generated download.
- Use no cookies and no API routes.
- Make no outbound application calls.
- Treat FlowGuard as pedagogical sequencing, not security.
- Validate every stored/imported boundary with strict, versioned Zod v4 schemas.
- Use deterministic fixture manifests to expose silent data drift.

Rejected expansion: database, object storage, authentication, server upload, background job, analytics SDK, or proxy endpoint.

## Round 3 - experience sequence and disclosure design

The debate focused on a short flow that teaches comparison without consent theater or repetitive warnings.

Accepted decision:

- Entry begins with "What this is" and has no checkbox.
- There is exactly one compare acknowledgement.
- Priorities appear after extracted sample facts and before offers.
- Priorities have no defaults and use ordinal 0, 1, and 3.
- Use exactly four in-flow disclosure channels: entry panel, persistent header, comparison acknowledgement, and print card badge.
- The print watermark is implemented as card-badge media rendering.
- Do not build an operations dashboard.
- Keep the blueprint footer-only and show explicit "none selected" and "not built" tokens.
- Renewal content is timing-only.
- Switching content is generic.
- Compare no more than five policies at once.
- Show transparent criterion breakdowns and explain tie resolution.

Rejected expansion: hidden defaults, repeated modal acknowledgements, personalized switching instructions, implied policy advice, or administrative telemetry UI.

## Round 4 - delivery, security posture, validation, and release gates

The debate separated the core testable experience from later context while keeping deployment reversible.

Accepted decision:

- No analytics, external fonts, or network dependencies at runtime.
- A system font stack is acceptable.
- Use CSP nonce middleware.
- Version 0.1 contains the core comparison routes: entry, import, extracted facts, priorities, offers, and compare.
- Version 0.2 contains context routes: blueprint, switching, renewal, and manage.
- Moderated-test targets are:
  - at least 80% recognize the experience as fictional;
  - at least 80% can explain why a ranking changed;
  - at least 70% change a priority;
  - at least 90% finish in under four minutes;
  - zero participants believe they can complete a real insurance transaction.
- Do not enable public sharing before every target passes.
- Work remote-only through GitHub branches, APIs, and Actions.
- Keep pull requests small, tag approved milestones, and use revert-only rollback.
- Claude reviews every milestone and returns STOP or CONTINUE with evidence.

## Architecture

The application is a static-first Next.js TypeScript experience:

1. Strict domain schemas validate fixtures, session state, and imports.
2. Deterministic fixtures provide eight fictional carriers and five sample policies.
3. Pure ranking functions produce criterion breakdowns and stable ordering.
4. A browser storage adapter owns session state and provides import, export, and delete.
5. A pedagogical flow guard enforces the teaching sequence.
6. Presentation routes render the four disclosure channels and print behavior.
7. Tests cover schemas, ranking examples, flow, storage, formatting, fixtures, and properties.
8. Security headers and a nonce-based CSP remove unintended network surfaces.

No runtime component needs a server-side application data store.

## Delivery milestones

### M0 - repository foundation

Deliver the private repository, TypeScript/Next.js configuration, formatting, tests, GitHub Actions, dependency policy, and security baseline. Review evidence includes the repository tree, dependency list, workflow definition, and build output.

### M1 - domain and deterministic ranking

Deliver strict schemas, browser-state utilities, flow utilities, five policy fixtures, eight carrier fixtures, fixture hashing, normative ranking math, unit tests, property tests, and data/ranking documentation.

Exit checks:

- strict schemas reject unknown fields;
- carrier fixtures are explicitly fictional;
- all weights are 0, 1, or 3;
- inactive criteria cannot affect totals;
- all-active-zero uses equal weights;
- lower-is-better normalization handles zero variance;
- totals remain full precision;
- ties resolve by premium then id;
- extras and exclusions are unscored;
- manifest changes are detectable.

### M2 - version 0.1 core experience

Deliver entry, client sample import, extracted facts, priority editing, offers, comparison acknowledgement, comparison table/cards, explanation breakdown, responsive layout, keyboard support, and print card badges.

Exit checks include end-to-end completion, disclosure count, no-default verification, responsive snapshots, keyboard navigation, and print output.

### M3 - version 0.2 context and management

Deliver footer-only blueprint, generic switching context, renewal timing, local session management, client export, client import, and delete.

Exit checks include explicit empty/not-built tokens, no personalized instructions, no new network requests, and round-trip state portability.

### M4 - hardening and moderated validation

Run unit, property, integration, end-to-end, accessibility, security-header, no-network, and print checks. Conduct moderated tests against the Round 4 thresholds. Keep public sharing disabled until all thresholds pass.

### M5 - controlled release

Tag the accepted commit, deploy an immutable preview, archive build and review evidence, and record a revert commit target. Any material change restarts the relevant review gate.

## Claude milestone protocol

Every milestone receives a fresh stateless Claude Opus review. The review prompt includes the accepted plan, exact compare diff, test evidence, security constraints, and known limitations.

Claude must return:

- verdict: STOP or CONTINUE;
- material findings with path and evidence;
- requirement coverage;
- test gaps;
- privacy and trust assessment;
- smallest corrective action.

STOP blocks merge or the next milestone. Material findings are fixed on the same narrow branch, tests are rerun, and a fresh review is required. CONTINUE is recorded in the pull request with the reviewed commit SHA. A review never substitutes for executable checks.

## Branch, pull request, and rollback policy

Start each milestone branch from the current main SHA. Change only milestone-owned paths. Create Git blobs, trees, commits, and refs through GitHub APIs; use Actions for executable verification. Open a focused draft pull request with requirements and evidence. Merge only after CI and Claude CONTINUE.

Tag approved milestone commits. Rollback is a new revert commit through a reviewed pull request; do not rewrite shared history. Keep earlier deployment artifacts available for restoration.

## Test matrix

- Unit: schemas, formulas, formatting, state storage, flow decisions, manifest.
- Property: bounded finite scores, candidate conservation, input-order determinism, unscored-field invariance.
- Integration: state import/export and ranking presentation.
- End-to-end: complete v0.1 and v0.2 flows, single acknowledgement, priority changes, delete.
- Accessibility: semantic headings, labels, focus order, contrast, reduced motion, print text.
- Security: CSP nonce, no cookies, no API routes, no outbound calls, no external font or analytics request.
- Visual: mobile, tablet, desktop, long text, empty states, print.
- Moderated: fictional recognition, ranking comprehension, priority change, completion time, transaction misconception.

## Deferred only by version, not forgotten

Version 0.2 deliberately follows the core route but remains in the accepted scope. Real-world integrations remain prohibited rather than deferred. Any proposed feature involving external data, identity, communication, or live insurance operations requires a new safety and architecture debate before implementation.
