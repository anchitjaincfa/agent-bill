# Disclosure invariants

The prototype is an educational interface made entirely from deterministic fictional values. Disclosure is a product invariant, not optional page copy.

## Channel 1: in-flow disclosure

In-flow disclosure stays in the normal document flow, is readable by assistive technology, and survives responsive reflow. It uses exactly four stable test-ID values:

- `disclosure-ribbon`
- `disclosure-offer-card-badge`
- `disclosure-compare-acknowledgement`
- `disclosure-score-explainer`

No fifth `disclosure-*` test-ID value may be introduced.

## Channel 2: print rendering

`PrintWatermark` is channel 2's print rendering. It uses `data-disclosure-channel="print-watermark"`, not a test ID. The watermark makes a printed or PDF-exported screen unmistakably fictional when surrounding navigation is absent.

Channel 2 does not replace accessible channel 1 disclosure. It renders the same fictional-demo limitation in a medium-specific form.

## Placement contract

- Render `Ribbon` near the start of the page, before the first demo offer.
- Every standalone offer surface must render its own visible marker with the exact text `DEMO - NOT A QUOTE` and its fictional carrier name. `PolicyCard` enforces this through a required `OfferCardBadge`; neither component exposes an opt-out prop.
- Comparison controls place `CompareAcknowledgement` immediately before the action that enters or reveals a comparison. Consumers gate that action on its controlled `checked` value.
- Every visible aggregate score or ordering is adjacent to `ScoreExplainer`. The explainer states the input, ordinal mapping, normalization, and limitations in plain language.
- Render one `PrintWatermark` at the page shell level. It has no visibility or content override props.
- Tables repeat `DEMO - NOT A QUOTE` and the fictional carrier in their own rows so clipping or horizontal scrolling does not remove the meaning.

## Standalone fictional-offer invariant

An offer remains unmistakably fictional when it is:

- copied as a screenshot;
- viewed alone in a card, table row, or dialog;
- read in a narrow viewport;
- printed without application chrome; or
- encountered by a screen reader out of visual order.

Use `data-fictional-offer="<fixture-id>"` on the offer container for automated auditing. The accessible name or descendant text must contain “fictional”. A carrier name supplied by a fixture is never sufficient disclosure by itself.

## Calculation invariant

- Priority choices are ordinal: `Not = 0`, `Somewhat = 1`, and `Very = 3`.
- The interface exposes each priority's normalized percentage separately from its raw ordinal value.
- Calculations use only deterministic fixture values and visible normalized weights.
- Weight normalization, tie-breaking, and numeric bounds are explicit and stable.
- A score describes a calculation, not policy quality, coverage certainty, eligibility, advice, or user suitability.
- Changing an input updates the explanation and result without a network request.
- Zero total weight returns a stable zero instead of `NaN` or infinity.
- Equal-value ranges use a neutral component value, avoiding division by zero.
- No result uses behavioral tracking, personal information, carrier data, live prices, or hidden factors.

## Language and interaction constraints

- Never present a fictional value as available, live, binding, personalized, or verified.
- Never imply that an ordering selects a policy for the user.
- Never claim coverage, eligibility, savings, purchase readiness, or carrier affiliation.
- Buttons describe interface actions (“Add to comparison”, “Review fictional details”), not transactional actions.
- External assets, pixels, analytics, remote fonts, carrier calls, uploads, and outbound messaging are outside this component layer.

## Accessibility contract

- Native controls are the baseline: `button`, `fieldset`, `legend`, `input`, `table`, `details`, and `dialog`.
- Every control has an accessible name and visible focus state.
- Minimum control height is 44 CSS pixels for primary interactions.
- Color is never the only disclosure or status signal.
- Dialog cancellation, close buttons, headings, descriptions, and focus behavior use the native modal API.
- Tables include captions and real row/column headers.
- Ordinal radio controls expose labels, descriptions, checked state, and normalized shares.
- Motion is limited to short color/opacity transitions and can be disabled by the visual harness.

## Consumer checklist

Before merging an integration, confirm:

- all four in-flow disclosure test-ID values appear and no fifth `disclosure-*` value exists;
- each `[data-fictional-offer]` has visible and accessible `DEMO - NOT A QUOTE` plus its fictional carrier;
- score and comparison explanations remain adjacent at mobile and desktop widths;
- comparison entry is gated by explicit acknowledgement;
- channel 2's watermark is visible in print emulation and absent from screen layout;
- keyboard navigation reaches every interactive control in a logical order;
- no interaction sends a request or persists personal data; and
- screenshots at 390 px and 1440 px show no clipped disclosure.
