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

## Private-repository CodeQL gate

The current GitHub plan does not accept CodeQL uploads for this private repository. The workflow therefore runs the analysis with `upload: never` and retains the SARIF output as a 14-day Actions artifact. A green CodeQL job confirms that analysis completed; it does not mean GitHub code scanning accepted or triaged the findings.

Before a release merge, a reviewer must download the SARIF artifact, confirm there are no unresolved release-blocking results, and record that manual gate in the pull request. If the repository plan later supports private code scanning, enable SARIF upload and replace this manual limitation with the native required check.

Dependency installation is locked, uses `npm ci --ignore-scripts`, verifies registry signatures, and blocks known high-severity production dependency advisories. Browser CI also asserts that representative journeys make no cross-origin requests.

## Manual merge gate

Branch protection for this private repository is unavailable on the current GitHub plan. Until the plan supports it, the release owner must manually verify CI Validate, Chromium end-to-end and accessibility, CodeQL analysis plus SARIF review, Vercel deployment, and the independent reviewer verdict before merging. This manual process is an explicit limitation, not equivalent enforcement to protected required checks.
