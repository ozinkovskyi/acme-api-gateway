import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { workflowsClient } from "../clients/workflows.js";

const workflowCreateSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  steps: z.array(z.object({
    type: z.enum(["http", "transform", "branch", "delay"]),
    config: z.record(z.unknown()),
  })).optional(),
});

export async function workflowsRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { cursor?: string; limit?: number } }>("/", async (req) => {
    const { cursor, limit = 50 } = req.query;
    return workflowsClient.list({ cursor, limit, userId: req.user.sub });
  });

  app.post("/", async (req, reply) => {
    const body = workflowCreateSchema.parse(req.body);
    const wf = await workflowsClient.create({ ...body, ownerId: req.user.sub });
    reply.code(201);
    return wf;
  });

  app.get<{ Params: { id: string } }>("/:id", async (req, reply) => {
    const wf = await workflowsClient.get(req.params.id, req.user.sub);
    if (!wf) {
      reply.code(404);
      return { error: "not_found" };
    }
    return wf;
  });

  app.post<{ Params: { id: string }; Body: { input?: Record<string, unknown> } }>(
    "/:id/runs",
    async (req, reply) => {
      const run = await workflowsClient.trigger(req.params.id, req.body.input ?? {}, req.user.sub);
      reply.code(202);
      return run;
    },
  );
}
