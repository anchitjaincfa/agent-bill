# Visual disclosure harness

These Playwright specifications target a dedicated future route at `/__visual__/disclosure`. The suite is explicitly skipped until the application workstream creates that route and composes every disclosure state. It does not assume the public home route permanently renders test-only states.

The application workstream owns the shared Playwright dependency, web-server command, harness route, and snapshot update policy. When the route exists, remove `describe.skip` in the same integration change.

The harness verifies:

- channel 1's exact set of four in-flow `disclosure-*` test-ID values;
- exact `DEMO - NOT A QUOTE` and fictional-carrier language inside every `data-fictional-offer` surface;
- channel 2's print watermark rendering;
- desktop and 390 px mobile baselines; and
- stable screenshots with animation, transitions, and carets disabled.

Review changed snapshots manually; do not update baselines merely to silence a difference.
