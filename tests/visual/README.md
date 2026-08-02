# Visual disclosure harness

These Playwright specifications are integration contracts for the assembled page. They intentionally live beside no runner configuration: the application workstream owns the shared Playwright dependency, web-server command, and snapshot update policy.

The harness verifies:

- the exact set of four in-flow `disclosure-*` test-ID values;
- visible fictional language inside every `data-fictional-offer` surface;
- an independent print-only watermark channel;
- desktop and 390 px mobile baselines; and
- stable screenshots with animation, transitions, and carets disabled.

Run the shared visual test command only after the page composes all disclosure components. Review changed snapshots manually; do not update baselines merely to silence a difference.
