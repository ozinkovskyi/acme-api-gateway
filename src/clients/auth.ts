import { request } from "undici";

const AUTH_SVC_URL = process.env.AUTH_SVC_URL ?? "http://localhost:4001";

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export const authClient = {
  async getUser(id: string): Promise<User | null> {
    const res = await request(`${AUTH_SVC_URL}/users/${id}`);
    if (res.statusCode === 404) return null;
    if (res.statusCode !== 200) throw new Error(`auth-svc returned ${res.statusCode}`);
    return (await res.body.json()) as User;
  },
};
