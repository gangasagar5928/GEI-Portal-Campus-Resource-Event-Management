# Contributing to GEI Portal

Contributions for bug fixes, scheduling logic, security rules, and documentation are welcome.

## Local Setup

Prerequisites: Node.js 20+, npm.

```bash
git clone https://github.com/gangasagar5928/GEI-Portal-Campus-Resource-Event-Management.git
cd GEI-Portal-Campus-Resource-Event-Management
cp .env.example .env
npm ci
npm run dev
```

## Verification Before PR

```bash
npm test
npm run build
```

Test suites under `tests/`:
- `tests/privacy.test.js`
- `tests/scheduling.test.js`
- `tests/security.test.js`

## Guidelines

1. Never commit `.env` files, credentials, or production Firebase keys.
2. Add or update unit tests in `tests/` when changing scheduling, privacy, or `firestore.rules`.
3. Keep PRs small, focused, and passing `npm test` and `npm run build`.

## Issues & Pull Requests

Open an issue describing the change before large refactors, then submit a PR against `main`.
