# acme-api-gateway

Public REST API ingress for the Acme Workflow platform. Routes traffic to internal services (`acme-auth-svc`, `acme-billing-svc`, `acme-workflows-engine`) with JWT validation, rate limiting, and request shaping.

## Architecture

```
client ──► acme-api-gateway ──► acme-auth-svc (token validation)
                            ──► acme-billing-svc (subscriptions/invoices)
                            ──► acme-workflows-engine (workflows/runs)
```

The gateway is the **public API contract** — `openapi.yaml` is the source of truth that `acme-sdk-js` and `acme-sdk-python` mirror.

## Quickstart

```bash
pnpm install
pnpm dev    # http://localhost:3000
```

Required env:
- `AUTH_SVC_URL` — usually `http://localhost:4001`
- `BILLING_SVC_URL` — usually `http://localhost:4002`
- `WORKFLOWS_URL` — usually `http://localhost:4003`
- `JWT_PUBLIC_KEY` — public key for token verification

## Docs

- [Architecture](./docs/architecture.md)
- [Local dev setup](./docs/local-dev.md)
- [API versioning policy](./docs/api-versioning.md)

Full platform docs: [acme-docs](https://github.com/ozinkovskyi/acme-docs)
