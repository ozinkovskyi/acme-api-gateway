# API versioning

## Policy

The gateway version (in `package.json`) and the OpenAPI version (in `openapi.yaml`) are kept in lockstep using semver:

- **Patch** (`1.4.0 → 1.4.1`) — bug fixes, no schema changes.
- **Minor** (`1.4.0 → 1.5.0`) — backward-compatible additions (new endpoints, new optional fields, new enum values).
- **Major** (`1.4.0 → 2.0.0`) — breaking changes (see below). Requires a new URL prefix (`/v2/*`).

## What counts as a breaking change

1. Removing an endpoint, parameter, field, or enum value.
2. Renaming any of the above.
3. Changing a field's type (e.g. string → integer).
4. Tightening validation (e.g. making an optional field required, lowering a max length).
5. Changing default values when the prior default was load-bearing for clients.

## Deprecation flow

Breaking changes go through a 90-day deprecation window:

1. **Day 0** — mark the field/endpoint with `deprecated: true` in `openapi.yaml`. Add a `Sunset` HTTP response header.
2. **Days 0-30** — both old and new behavior coexist. SDKs print a console warning when the deprecated path is hit.
3. **Day 30** — log all callers still using the deprecated path. Reach out via email to the top 10 by traffic.
4. **Day 90** — major version bump, `/v2/*` mounted, `/v1/*` enters maintenance.
5. **Day 180** — `/v1/*` removed.

## What we do NOT consider breaking

- Adding a new optional field to a response (clients should ignore unknown fields).
- Adding a new enum value to a response field (clients should treat unknown enum values as "other"; we list them anyway in our changelog).
- Adding a new endpoint.
- Internal error message text changes (error codes are stable; messages are not).
- Performance changes within documented SLA bounds.

## Coordination with SDKs

Every minor version bump triggers PRs against `acme-sdk-js` and `acme-sdk-python` to regenerate types. The SDK CI checks the regenerated types compile + tests pass. The SDK release follows within 1-2 days.
