# Disclosure rendering harness

The routable test surface is `/__visual__/disclosure`. Its filesystem segment is percent-escaped because unescaped underscore-prefixed App Router folders are private implementation folders.

The Playwright suite runs in Chromium CI and verifies exactly four disclosure test IDs, a marked standalone fictional-offer container, desktop and 390 px rendering without horizontal overflow, and the existing offer badge under print emulation. Printing does not create a fifth disclosure channel or a standalone watermark overlay.
