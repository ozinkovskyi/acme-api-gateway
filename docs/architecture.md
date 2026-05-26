# Architecture

`acme-api-gateway` is the public ingress for the Acme Workflow platform. It's the only service exposed to the internet — every other service runs inside the private network and is unreachable directly.

## Responsibilities

1. **Authentication** — verify JWT tokens issued by `acme-auth-svc`. Reject everything else with 401.
2. **Routing** — map public REST endpoints to internal service calls.
3. **Rate limiting** — 100 req/min per token (Fastify rate-limit plugin).
4. **Request shaping** — normalize inputs (parse JSON, validate with Zod), strip internal fields from responses.
5. **Versioning** — `/v1/*` prefix locks the OpenAPI contract; see [api-versioning.md](./api-versioning.md).

## What the gateway does NOT do

- **No business logic.** Every meaningful operation is delegated to a downstream service.
- **No data persistence.** The gateway is stateless — no DB connection, no cache (Redis only for rate-limit counters).
- **No async work.** Everything is request/response. Background workflows happen in `acme-workflows-engine`.

## Downstream service map

| Path prefix | Downstream service | Why |
|---|---|---|
| `/v1/workflows/*` | `acme-workflows-engine` | All workflow CRUD + run triggers |
| `/v1/billing/*` | `acme-billing-svc` | Subscriptions, invoices, plan changes |
| `/v1/users/me` | `acme-auth-svc` | User profile (auth-svc owns the user table) |

## Failure modes

- **Downstream 5xx** — we return 502 with a tracing id. Don't echo upstream error bodies (they may contain internal hostnames).
- **Downstream timeout (>3s)** — same as 5xx.
- **Downstream 4xx** — pass through unchanged.

## Client SDKs

The `openapi.yaml` in this repo is the source of truth. Two client SDKs auto-generate types from it:

- [acme-sdk-js](https://github.com/ozinkovskyi/acme-sdk-js) — TypeScript / JavaScript
- [acme-sdk-python](https://github.com/ozinkovskyi/acme-sdk-python) — Python

If you change `openapi.yaml`, both SDKs need to regenerate types and ship a new minor version. See [api-versioning.md](./api-versioning.md) for the breaking-change policy.

## Health check

All services expose `/health` returning `{"status":"ok"}` for k8s probes.
