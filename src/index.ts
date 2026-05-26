import Fastify from "fastify";
import jwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import { workflowsRoutes } from "./routes/workflows.js";
import { billingRoutes } from "./routes/billing.js";
import { usersRoutes } from "./routes/users.js";

const app = Fastify({
  logger: { level: process.env.LOG_LEVEL ?? "info" },
});

await app.register(jwt, {
  secret: process.env.JWT_PUBLIC_KEY ?? "dev-only-secret-do-not-use-in-prod",
});

await app.register(rateLimit, {
  max: 100,
  timeWindow: "1 minute",
});

// Pre-route auth — all /v1 routes require a valid bearer token.
app.addHook("onRequest", async (request, reply) => {
  if (request.url === "/health") return;
  try {
    await request.jwtVerify();
  } catch {
    reply.code(401).send({ error: "unauthorized" });
  }
});

app.get("/health", async () => ({ status: "ok", version: process.env.npm_package_version }));

await app.register(workflowsRoutes, { prefix: "/v1/workflows" });
await app.register(billingRoutes, { prefix: "/v1/billing" });
await app.register(usersRoutes, { prefix: "/v1/users" });

const port = Number(process.env.PORT ?? 3000);
await app.listen({ port, host: "0.0.0.0" });
app.log.info({ port }, "acme-api-gateway listening");
