# Security policy

## Reporting a vulnerability

Please use the repository's private GitHub Security Advisory flow. Do not open a public issue and do not include secrets, access tokens, or real workspace data in a report.

Include the affected route or component, reproduction steps, expected impact, and a minimal proof of concept when safe.

## Baseline controls

The application starts with:

- per-request nonces and a restrictive Content Security Policy;
- no search indexing, analytics, cookies, or outbound browser calls;
- browser hardening headers and no-store document responses;
- strict TypeScript, lint, unit-test, build, and CodeQL checks.

Any relaxation of these controls requires explicit review. Secrets belong in the deployment platform's encrypted environment configuration and must never use a `NEXT_PUBLIC_` prefix unless they are intentionally public.
