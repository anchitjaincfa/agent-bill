# Disclosure invariants

The prototype is an educational interface made entirely from deterministic fictional values. Disclosure is a product invariant, not optional page copy.

## Exactly four disclosure channels

The normal interface uses exactly four stable test IDs:

- `disclosure-ribbon`
- `disclosure-offer-card-badge`
- `disclosure-compare-acknowledgement`
- `disclosure-score-explainer`

No fifth `disclosure-*` test ID or standalone print-watermark channel may be introduced. Printing is a rendering mode of `OfferCardBadge`: the same badge and carrier identity remain visible with high-contrast print styles. There is no separate full-page watermark overlay.

## Placement contract

- Render `Ribbon` near the start of the page, before the first demo offer.
- Every standalone offer container uses `data-fictional-offer="<fixture-id>"` and contains `OfferCardBadge` with the exact text `DEMO - NOT A QUOTE` plus the canonical fictional carrier name.
- Place `CompareAcknowledgement` immediately before the action that reveals the comparison and gate that action on its controlled checked value.
- Place `ScoreExplainer` next to every visible aggregate score or ordering. It names the three scored inputs, ordinal mapping, normalization, ties, and deliberately unscored context.
- Keep the offer badge visible on screen, at 390 px, and in print emulation.

## Standalone fictional-offer invariant

An offer remains unmistakably fictional when copied as a screenshot, viewed alone, read in a narrow viewport, printed without application chrome, or encountered by a screen reader out of visual order. A carrier name by itself is never sufficient disclosure.

## Calculation invariant

- Priority choices are ordinal: `Not = 0`, `Somewhat = 1`, and `Very = 3`.
- The interface exposes each priority's normalized percentage separately from its raw ordinal value.
- Calculations use only deterministic fixture values and visible normalized weights.
- Weight normalization, stable tie-breaking, zero-total-weight fallback, and equal-value behavior are explicit.
- A score describes a calculation, not policy quality, eligibility, advice, or suitability.
- Changing an input updates the explanation and result without an outbound request.
- Extras, exclusions, carrier identity, service model, repair model, and per-coverage limits or deductibles are visible but unscored.

## Language and interaction constraints

Never present a fictional value as available, live, binding, personalized, or verified. Never imply that an ordering selects a policy, confirms coverage or eligibility, guarantees savings, enables purchase, or represents carrier affiliation. Buttons describe interface actions, not transactions. External assets, analytics, remote fonts, uploads, carrier calls, payments, and outbound messaging remain outside the runtime.

## Accessibility contract

- Native controls are the baseline and every control has an accessible name and visible keyboard focus.
- Primary controls are at least 44 CSS pixels tall.
- Color is never the only disclosure or status signal.
- Tables have captions and real headers.
- Ordinal controls expose labels, descriptions, checked state, and normalized shares.
- Automated axe, contrast, mobile-overflow, keyboard-focus, and print assertions run in Chromium CI.

## Release checklist

Before merging, confirm exactly four disclosure IDs; all `[data-fictional-offer]` containers include the exact badge and canonical fictional carrier; score and acknowledgement explanations remain adjacent; the acknowledgement gates comparison; badge disclosure survives mobile and print; every keyboard control has visible focus; and runtime journeys issue no cross-origin requests.
