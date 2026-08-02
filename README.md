# Agent Bill

A transparent, fictional insurance-comparison usability prototype.

> Demo only - fictional data, not a quote, insurance advice, or an offer to buy or sell insurance.

This private repository is built remotely through GitHub branches and GitHub Actions. The prototype does not upload policies, collect personal information, contact carriers, produce live quotes, accept payments, or send messages.

## Product goal

Teach users how coverage comparisons and explicit weighting can change the ordering of fictional offers, while making every calculation and limitation visible.

## Delivery

- Next.js + strict TypeScript
- Accessible responsive UI
- Deterministic fictional fixtures
- Client-only demo state
- GitHub Actions quality gates with deterministic installs, browser tests, and manually reviewed CodeQL SARIF
- Vercel previews protected by Vercel Authentication; the Hobby-plan canonical owner-testing URL remains public but noindex

See `docs/implementation-plan.md` for the reviewed delivery plan and `docs/security.md` for the release gates.
