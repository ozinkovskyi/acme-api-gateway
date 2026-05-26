import type { FastifyInstance } from "fastify";
import { authClient } from "../clients/auth.js";

export async function usersRoutes(app: FastifyInstance) {
  app.get("/me", async (req, reply) => {
    const user = await authClient.getUser(req.user.sub);
    if (!user) {
      reply.code(404);
      return { error: "not_found" };
    }
    return user;
  });
}
