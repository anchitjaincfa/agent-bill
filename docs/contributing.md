# Contributing

Agent Bill is developed in small, reviewable pull requests.

## Local setup

1. Install Node.js 24 and npm 11.
2. Run `npm install`.
3. Run `npm run dev` and open `http://127.0.0.1:3000`.

Do not add analytics, remote fonts, third-party browser calls, cookies, or public API routes without an explicit privacy and security review.

## TypeScript compatibility

The application typechecks with TypeScript 7.0.2 through the `@typescript/native` npm alias. TypeScript 7.0 does not expose a JavaScript API, so the `typescript` package name intentionally aliases `@typescript/typescript6@6.0.2` for API consumers such as typescript-eslint. Keep both exact pins until TypeScript 7.1 and the lint ecosystem support the new API.

## Quality checks

Before requesting review, run:

- `npm run typecheck`
- `npm run lint`
- `npm run test:unit`
- `npm run build`

End-to-end tests can be run with `npm run test:e2e` after the Playwright browser is installed and tests exist.

## Pull requests

Keep changes scoped, describe user-visible behavior, call out security or privacy implications, and add tests for new behavior. Never commit secrets or real customer data.
