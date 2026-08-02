# Moderated usability targets

## Purpose

Moderated sessions test whether participants understand the fictional comparison
and its limits. They do not test purchase conversion, lead generation, or demand
for a live quote.

## Suggested participant profile

Recruit at least 8 adults who have compared or renewed auto insurance in the last two
years. Include a mix of insurance confidence, device preference, age, and
accessibility needs. Do not collect policy documents, account credentials,
driver records, claim details, or other sensitive information.

## Moderator setup

- Use an authenticated preview when available, or the direct noindex owner-testing URL, with a fictional scenario.
- State that the session is research and the values are fictional.
- Ask participants to think aloud without teaching the weighting method first.
- Avoid language such as best policy, recommended, eligible, savings, quote, buy,
  or available.
- Record only with explicit research consent and an approved retention plan.
- Offer keyboard, zoom, screen reader, and reduced-motion support as needed.

## Core tasks

1. Starting from the home page, explain what the product does and does not do.
2. Set priorities for a provided fictional scenario.
3. Predict what may happen when one priority becomes more important.
4. Change that priority and describe why the ordering changed.
5. Compare two fictional offers and identify one coverage-match tradeoff and one
   aggregate-policy-deductible tradeoff.
6. Find the definition of deductible and explain it in the participant's words.
7. Identify whether the result is a quote, recommendation, or purchase option.
8. Find where the proposed production boundary is documented.

## Comprehension and completion targets

Status: targets only. No moderated sessions have been completed, so none of these thresholds is claimed as achieved.

After at least 8 completed sessions, a successful round should show:

- at least 80% correctly identify the experience as a fictional demo before starting the flow;
- at least 80% explain why a visible priority change caused an observed reorder;
- at least 70% successfully change a priority without moderator assistance;
- at least 70% describe normalization or proportional influence without being shown the answer;
- at least 90% complete the end-to-end flow in under 4 minutes;
- at least 90% find the score explanation and disclosure, reject the claim that the first result is a recommendation, and name a meaningful coverage-match or aggregate-policy-deductible tradeoff; and
- zero participants finish believing that a live quote, upload, purchase, carrier connection, or licensed partner is available.

These are directional product criteria, not statistically significant findings.

## Behavioral and accessibility targets

- Primary tasks are completable at 390 px and 1440 px without clipped disclosure.
- Keyboard-only participants reach controls in a logical order with visible focus.
- Screen-reader participants hear page purpose, fictional status, control labels,
  normalized shares, and result limitations in context.
- Participants can enlarge text to 200% without losing task-critical content.
- No critical task depends only on color, hover, motion, or precise pointer input.
- Primary interactive controls have at least a 44 CSS pixel target.
- No task sends a network request or persists personal information.

## Moderator probes

Use neutral probes after the participant acts:

- What made you expect that?
- What changed, in your own words?
- What does this number mean? What does it not mean?
- What information would you still need for a real decision?
- Where would you go if you did not understand this term?
- What, if anything, can you do from this screen outside the demo?

Do not rescue a participant until the observed failure and context are noted.

## Stop conditions

Stop or redirect the session if a participant tries to enter real personal data,
interprets a fictional value as an available quote after correction, becomes
distressed by the insurance scenario, or cannot use the interface with the
provided accessibility accommodation.

## Evidence capture

For each task, capture completion, hesitation, navigation path, critical errors,
participant explanation, disclosure comprehension, and accessibility friction.
Separate observed behavior from moderator interpretation. Summaries must not
include unnecessary personal or sensitive details.

## Iteration rule

A critical disclosure misunderstanding blocks broader feature work. Fix the
language or placement, repeat a focused moderated round, and only then revisit
secondary polish. Calculation misunderstandings should be addressed with visible
explanations before adding more ranking dimensions.
