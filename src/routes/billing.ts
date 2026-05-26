import type { FastifyInstance } from "fastify";
import { billingClient } from "../clients/billing.js";

export async function billingRoutes(app: FastifyInstance) {
  app.get("/subscriptions/me", async (req) => {
    return billingClient.getSubscriptionForUser(req.user.sub);
  });

  app.get("/invoices", async (req) => {
    return billingClient.listInvoicesForUser(req.user.sub);
  });
}
