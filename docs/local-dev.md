# Local development

## Prerequisites

- Node 20+
- pnpm 9+

The gateway depends on three other services running locally:
- `acme-auth-svc` (Go) — http://localhost:4001
- `acme-billing-svc` (Python) — http://localhost:4002
- `acme-workflows-engine` (Python) — http://localhost:4003

## Quickstart

```bash
pnpm install
cp .env.example .env   # then edit
pnpm dev
```

The gateway listens on http://localhost:3000.

## Issuing a dev token

For local testing, the gateway accepts JWTs signed with the shared dev secret (`dev-only-secret-do-not-use-in-prod`). Generate one with:

```bash
npx jose new-jwt --secret "dev-only-secret-do-not-use-in-prod" \
  --claims '{"sub":"user_local_dev","email":"you@example.com"}' \
  --expiresIn 1h
```

Use the printed token as `Authorization: Bearer <token>` against any `/v1/*` endpoint.

## Running tests

```bash
pnpm test
```

Tests mock the three downstream services via `undici`'s `MockAgent`. No real network calls.

## Adding a new route

1. Define the schema in `openapi.yaml`.
2. Add the route handler in `src/routes/<resource>.ts`.
3. Add a typed client method in `src/clients/<service>.ts` if it needs to call a downstream.
4. Bump the version in `package.json` and `openapi.yaml`.
5. After merge, file PRs against `acme-sdk-js` and `acme-sdk-python` to regenerate types.
