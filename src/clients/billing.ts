import { request } from "undici";

const BILLING_SVC_URL = process.env.BILLING_SVC_URL ?? "http://localhost:4002";

export interface Subscription {
  id: string;
  plan: "free" | "starter" | "pro" | "enterprise";
  status: "active" | "past_due" | "canceled";
  currentPeriodEnd: string;
}

export interface Invoice {
  id: string;
  amountDue: number;
  currency: string;
  status: "draft" | "open" | "paid" | "void";
  dueDate: string;
}

export const billingClient = {
  async getSubscriptionForUser(userId: string): Promise<Subscription | null> {
    const res = await request(`${BILLING_SVC_URL}/subscriptions?userId=${userId}`);
    if (res.statusCode === 404) return null;
    if (res.statusCode !== 200) throw new Error(`billing-svc returned ${res.statusCode}`);
    return (await res.body.json()) as Subscription;
  },

  async listInvoicesForUser(userId: string): Promise<Invoice[]> {
    const res = await request(`${BILLING_SVC_URL}/invoices?userId=${userId}`);
    if (res.statusCode !== 200) throw new Error(`billing-svc returned ${res.statusCode}`);
    return (await res.body.json()) as Invoice[];
  },
};
