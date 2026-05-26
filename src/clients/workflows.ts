import { request } from "undici";

const WORKFLOWS_URL = process.env.WORKFLOWS_URL ?? "http://localhost:4003";

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  status: "draft" | "active" | "paused" | "archived";
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowRun {
  id: string;
  workflowId: string;
  status: "queued" | "running" | "succeeded" | "failed" | "cancelled";
  startedAt: string;
  finishedAt: string | null;
}

interface ListArgs {
  cursor?: string;
  limit?: number;
  userId: string;
}

interface CreateArgs {
  name: string;
  description?: string;
  steps?: Array<{ type: string; config: Record<string, unknown> }>;
  ownerId: string;
}

export const workflowsClient = {
  async list(args: ListArgs): Promise<{ items: Workflow[]; nextCursor: string | null }> {
    const params = new URLSearchParams({
      userId: args.userId,
      limit: String(args.limit ?? 50),
      ...(args.cursor ? { cursor: args.cursor } : {}),
    });
    const res = await request(`${WORKFLOWS_URL}/workflows?${params}`);
    if (res.statusCode !== 200) throw new Error(`workflows-engine returned ${res.statusCode}`);
    return (await res.body.json()) as { items: Workflow[]; nextCursor: string | null };
  },

  async get(id: string, userId: string): Promise<Workflow | null> {
    const res = await request(`${WORKFLOWS_URL}/workflows/${id}?userId=${userId}`);
    if (res.statusCode === 404) return null;
    if (res.statusCode !== 200) throw new Error(`workflows-engine returned ${res.statusCode}`);
    return (await res.body.json()) as Workflow;
  },

  async create(args: CreateArgs): Promise<Workflow> {
    const res = await request(`${WORKFLOWS_URL}/workflows`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(args),
    });
    if (res.statusCode !== 201) throw new Error(`workflows-engine returned ${res.statusCode}`);
    return (await res.body.json()) as Workflow;
  },

  async trigger(workflowId: string, input: Record<string, unknown>, userId: string): Promise<WorkflowRun> {
    const res = await request(`${WORKFLOWS_URL}/workflows/${workflowId}/runs`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input, triggeredBy: userId }),
    });
    if (res.statusCode !== 202) throw new Error(`workflows-engine returned ${res.statusCode}`);
    return (await res.body.json()) as WorkflowRun;
  },
};
