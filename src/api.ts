import { AppData, BirdTransaction, FeedTransaction } from "./types";

const PASSWORD_KEY = "aviary_password";

export class UnauthorizedError extends Error {}

export const getPassword = () => localStorage.getItem(PASSWORD_KEY) || "";
export const setPassword = (p: string) => localStorage.setItem(PASSWORD_KEY, p);
export const clearPassword = () => localStorage.removeItem(PASSWORD_KEY);

async function request<T>(path: string, init: RequestInit = {}, password = getPassword()): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${password}`,
      ...init.headers,
    },
  });
  if (res.status === 401) throw new UnauthorizedError("Wrong password");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

const withSlNo = (data: AppData): AppData => ({
  birds: data.birds.map((b, i) => ({ ...b, slNo: i + 1 })),
  feeds: data.feeds.map((f, i) => ({ ...f, slNo: i + 1 })),
});

export async function login(password: string): Promise<void> {
  await request("/api/login", { method: "POST" }, password);
  setPassword(password);
}

export const fetchData = async () => withSlNo(await request<AppData>("/api/data"));

/** Replaces every record in the database (used by Excel import and the one-time local move). */
export const replaceData = async (data: AppData) =>
  withSlNo(await request<AppData>("/api/data", { method: "PUT", body: JSON.stringify(data) }));

export const addBird = (b: BirdTransaction) =>
  request<{ id: number }>("/api/birds", { method: "POST", body: JSON.stringify(b) });

export const addFeed = (f: FeedTransaction) =>
  request<{ id: number }>("/api/feeds", { method: "POST", body: JSON.stringify(f) });

export const deleteBird = (id: number) => request("/api/birds/" + id, { method: "DELETE" });
export const deleteFeed = (id: number) => request("/api/feeds/" + id, { method: "DELETE" });
