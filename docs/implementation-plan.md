# Accepted implementation plan

This records the four-round planning debate and implementation sequence for Agent Bill, an unmistakably fictional educational auto-policy comparison.

## Round 1 - scope, trust, and prohibited capabilities

The debate tested whether broad scope could imply a real insurance transaction or create unnecessary data handling.

Accepted:

- deterministic fictional samples only;
- no real uploads, personal information, OCR, language-model processing, payments, outbound messages, carrier calls, or real brands;
- no path that contacts another party;
- persistent fictional framing;
- display extra coverage and exclusion facts without scoring them.

Rejected: accounts, identity capture, declarations-page processing, live pricing, sales handoff, or affiliate behavior.

## Round 2 - architecture, privacy, and state ownership

The debate compared server persistence with a browser-owned demonstration.

Accepted:

- sessionStorage as primary state with in-memory fallback;
- client FileReader import, client export, and client delete;
- no cookies and no API routes;
- no outbound application calls;
- FlowGuard is pedagogical, not security;
- strict versioned Zod v4 boundaries;
- deterministic fixture manifest and hashes.

Rejected: database, object storage, authentication, server upload, background job, analytics SDK, and proxy endpoint.

## Round 3 - sequence and disclosure design

The debate focused on a short flow with sufficient disclosure and no consent theater.

Accepted:

- entry is "What this is" with no checkbox;
- one compare acknowledgement only;
- priorities follow extraction and clarification, before comparison;
- no priority defaults; ordinal values are 0, 1, and 3;
- exactly four in-flow disclosure channels:
  1. ribbon;
  2. offer-card badge;
  3. compare acknowledgement;
  4. score explainer;
- offer-card badge remains visible through print media; there is no fifth channel or standalone watermark overlay;
- no operations dashboard;
- blueprint stays footer-only with explicit "none selected" and "not built" tokens;
- renewal is timing-only and switching stays generic;
- model five fictional current auto-policy personas separately from eight fictional comparison offers;
- rank all eight offers;
- attach complete per-coverage sample limits/deductibles for extraction and differences, while scoring only presence and aggregate policy deductible;
- expose transparent score breakdowns and tie rules.

Rejected: hidden defaults, repeated modal acknowledgements, personalized switching instructions, implied advice, and telemetry UI.

## Round 4 - delivery, security, validation, and release gates

The debate separated core comparison from later context while keeping deployment reversible.

Accepted:

- use only the approved low-collision carrier allowlist: Fictional Harbor, Meadow, Lantern, Foxglove, Kettle, Pinecone, Trellis, and Quarry Mutual - Sample;
- keep a repository-reviewed denylist strategy for known or confusingly similar carrier marks, fail closed on collision, and make no runtime lookup;
- no analytics, external fonts, or runtime network dependency;
- system font stack is acceptable;
- CSP nonce middleware;
- version 0.1 core routes are /, /start, /policy, /extraction, /clarify, /priorities, /acknowledge, /compare, and /offer/[id];
- version 0.2 context routes are /blueprint, /switching, /renewal, and /manage;
- moderated targets:
  - at least 80% recognize the experience as fictional;
  - at least 80% explain why a ranking changed;
  - at least 70% change a priority;
  - at least 90% finish in under four minutes;
  - zero believe they can complete a real insurance transaction;
- no public sharing before every target passes;
- remote-only delivery via GitHub branches, APIs, and Actions;
- small pull requests, milestone tags, and revert-only rollback;
- fresh Claude review at every milestone with STOP or CONTINUE and evidence.

## Architecture

1. Strict schemas validate carriers, current-policy personas, offers, state, and imports.
2. Deterministic fixtures provide eight allowlisted fictional carriers, five current-policy personas, eight offers, and complete per-coverage display terms.
3. Pure functions rank all eight offers on exactly premium, aggregate policy deductible, and coverage-presence must-have match; per-coverage limits and deductibles remain unscored.
4. Browser storage owns state and supports import, export, and delete.
5. FlowGuard teaches the final route sequence.
6. Presentation renders four disclosure channels, with offer badge reused for print.
7. Tests cover schemas, ranking, flow, storage, formatting, fixtures, and invariants.
8. CSP and local assets prevent unintended network surfaces.

No application data store is required.

## Milestones

### M0 - repository foundation

Private repository, Next.js/TypeScript configuration, formatting, tests, Actions, dependency policy, and security baseline.

### M1 - domain and deterministic ranking

Strict schemas; state, flow, format, constants, and hash utilities; eight allowlisted low-collision carriers; five current-policy personas; eight offers; complete per-coverage display terms; pinned fixture manifest; normative ranking; unit/property tests; data/ranking documentation.

Exit checks:

- strict schemas reject unknown fields;
- fixtures are explicitly fictional and have exact counts;
- weights are only 0, 1, or 3;
- exactly three dimensions are scored;
- empty must-haves are inactive;
- all-active-zero uses equal active weights;
- min-max lower-is-better returns 100 at zero variance;
- totals retain full precision;
- ties resolve by premium then id;
- per-coverage limits/deductibles and other display context cannot change totals;
- carrier ids/names match the approved allowlist and fixture references resolve;
- golden manifest drift is detectable.

### M2 - v0.1 core experience

Deliver final core routes, sample selector, extraction and clarification, priority editing, single acknowledgement, eight-offer comparison, offer details, score explainer, responsive/keyboard behavior, and print rendering.

### M3 - v0.2 context and management

Deliver footer-only blueprint, generic switching, renewal timing, session manage, client export/import, and delete.

### M4 - hardening and moderated validation

Run unit, property, integration, end-to-end, accessibility, security-header, no-network, and print checks. Conduct moderated tests. Do not broadly promote the prototype as validated until all Round 4 targets pass. A direct, noindex owner-testing link may remain available.

### M5 - controlled release

Tag the accepted commit, deploy an immutable preview, archive evidence, and record the revert target.

## Claude milestone protocol

Every milestone gets a fresh stateless Claude Opus review with the accepted plan, exact compare diff, test evidence, constraints, and limitations.

The response must include verdict STOP or CONTINUE, material findings with path/evidence, requirement coverage, test gaps, privacy/trust assessment, and smallest corrective action.

STOP blocks progress. Fix material findings on the narrow branch, rerun checks, then request a fresh review. CONTINUE is recorded with the reviewed SHA. Review does not replace executable tests.

## Branch, pull request, and rollback

Start from current main, change only owned paths, and create blobs, trees, commits, and refs through GitHub APIs. Use Actions for executable verification. Open focused draft pull requests. Merge only after CI and Claude CONTINUE.

Tag approved milestones. Rollback uses a new reviewed revert commit; never rewrite shared history.

## Test matrix

- Unit: strict schemas, formulas, state, flow, format, and manifest.
- Property: bounded finite scores, candidate conservation, input-order determinism, display-field invariance.
- Integration: current-policy selection, state import/export, all-eight offer ranking.
- End-to-end: v0.1/v0.2 flow, single acknowledgement, priority change, delete.
- Accessibility: headings, labels, focus, contrast, reduced motion, print text.
- Security: CSP nonce, no cookies/API routes/outbound calls/external fonts/analytics.
- Visual: mobile, tablet, desktop, long text, empty state, print.
- Moderated: fictional recognition, ranking comprehension, priority change, completion time, transaction misconception.

Real-world integrations are prohibited, not deferred. Any proposal involving external data, identity, communication, or live insurance operations requires a new safety and architecture debate.
