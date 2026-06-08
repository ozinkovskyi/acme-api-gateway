import type { FastifyInstance } from "fastify";
import { authClient } from "../clients/auth.js";

// Defaults a fresh account gets when no preferences row exists yet.
// Kept in code (not the DB) so adding a new preference is a one-line
// change here + an openapi.yaml entry + the client honors the new key.
const DEFAULT_PREFERENCES = {
  locale: "en-US",
  timezone: "UTC",
  emailDigest: "weekly" as const,
  theme: "system" as const,
};

export type UserPreferences = typeof DEFAULT_PREFERENCES;

export async function usersRoutes(app: FastifyInstance) {
  app.get("/me", async (req, reply) => {
    const user = await authClient.getUser(req.user.sub);
    if (!user) {
      reply.code(404);
      return { error: "not_found" };
    }
    return user;
  });

  // GET /v1/users/me/preferences — fetch the calling user's
  // notification + locale preferences. Falls back to DEFAULT_PREFERENCES
  // when authClient.getPreferences returns null (new account, lazy-
  // created row).
  app.get("/me/preferences", async (req) => {
    const prefs = await authClient.getPreferences(req.user.sub);
    if (prefs == null) {
      return DEFAULT_PREFERENCES;
    }
    return { ...DEFAULT_PREFERENCES, ...prefs };
  });

  // PATCH /v1/users/me/preferences — partial update. Body validated
  // by the openapi schema; we re-validate the enum-typed fields here
  // as defense in depth against an outdated client schema.
  app.patch<{
    Body: Partial<UserPreferences>;
  }>("/me/preferences", async (req, reply) => {
    const body = req.body ?? {};
    if (body.emailDigest && !["off", "daily", "weekly"].includes(body.emailDigest)) {
      reply.code(400);
      return { error: "invalid_emailDigest" };
    }
    if (body.theme && !["light", "dark", "system"].includes(body.theme)) {
      reply.code(400);
      return { error: "invalid_theme" };
    }
    const updated = await authClient.updatePreferences(req.user.sub, body);
    return { ...DEFAULT_PREFERENCES, ...updated };
  });
}
