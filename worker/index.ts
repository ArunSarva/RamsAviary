/// <reference types="@cloudflare/workers-types" />

interface Env {
  DB: D1Database;
  /** Shared password, set with `wrangler secret put APP_PASSWORD` (or .dev.vars locally). */
  APP_PASSWORD?: string;
}

type Row = Record<string, unknown>;

const MAX_TEXT = 500;
const MAX_IMPORT_ROWS = 20000;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

const error = (message: string, status: number) => json({ error: message }, status);

// ---------- input validation ----------

const text = (v: unknown) => (v == null ? "" : String(v)).slice(0, MAX_TEXT);
const num = (v: unknown) => {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : 0;
};
const isoDate = (v: unknown) => {
  const s = text(v);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
};

function cleanBird(b: Row) {
  return [
    isoDate(b.date), text(b.birds), text(b.customerName), text(b.location),
    text(b.status), text(b.paymentMethod), num(b.quantity), num(b.unitPrice),
    num(b.amount), text(b.remarks),
  ];
}

function cleanFeed(f: Row) {
  return [
    isoDate(f.date), text(f.item), text(f.supplierName), text(f.location),
    text(f.status), text(f.paymentMethod), num(f.quantity), text(f.uom),
    num(f.unitPrice), num(f.amount), text(f.remarks),
  ];
}

const INSERT_BIRD =
  "INSERT INTO birds (date, birds, customer_name, location, status, payment_method, quantity, unit_price, amount, remarks) VALUES (?,?,?,?,?,?,?,?,?,?)";
const INSERT_FEED =
  "INSERT INTO feeds (date, item, supplier_name, location, status, payment_method, quantity, uom, unit_price, amount, remarks) VALUES (?,?,?,?,?,?,?,?,?,?,?)";

const SELECT_BIRDS =
  "SELECT id, date, birds, customer_name AS customerName, location, status, payment_method AS paymentMethod, quantity, unit_price AS unitPrice, amount, remarks FROM birds ORDER BY id";
const SELECT_FEEDS =
  "SELECT id, date, item, supplier_name AS supplierName, location, status, payment_method AS paymentMethod, quantity, uom, unit_price AS unitPrice, amount, remarks FROM feeds ORDER BY id";

// ---------- auth ----------

async function passwordMatches(given: string, expected: string): Promise<boolean> {
  // Compare SHA-256 digests so the comparison time doesn't depend on the password.
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(given)),
    crypto.subtle.digest("SHA-256", enc.encode(expected)),
  ]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

// ---------- handlers ----------

async function readAll(env: Env) {
  const [birds, feeds] = await env.DB.batch([
    env.DB.prepare(SELECT_BIRDS),
    env.DB.prepare(SELECT_FEEDS),
  ]);
  return { birds: birds.results, feeds: feeds.results };
}

async function replaceAll(env: Env, body: Row) {
  const birds = Array.isArray(body.birds) ? (body.birds as Row[]) : null;
  const feeds = Array.isArray(body.feeds) ? (body.feeds as Row[]) : null;
  if (!birds || !feeds) return error("Expected { birds: [], feeds: [] }", 400);
  if (birds.length + feeds.length > MAX_IMPORT_ROWS) return error("Too many rows", 413);

  const birdStmt = env.DB.prepare(INSERT_BIRD);
  const feedStmt = env.DB.prepare(INSERT_FEED);
  // D1 batch() runs as a single transaction: either everything is replaced or nothing is.
  await env.DB.batch([
    env.DB.prepare("DELETE FROM birds"),
    env.DB.prepare("DELETE FROM feeds"),
    ...birds.map((b) => birdStmt.bind(...cleanBird(b))),
    ...feeds.map((f) => feedStmt.bind(...cleanFeed(f))),
  ]);
  return json(await readAll(env));
}

async function handleApi(request: Request, env: Env, path: string): Promise<Response> {
  if (!env.APP_PASSWORD) return error("Server password is not configured", 500);

  const auth = request.headers.get("authorization") ?? "";
  const given = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!given || !(await passwordMatches(given, env.APP_PASSWORD))) {
    return error("Unauthorized", 401);
  }

  const method = request.method;
  const readBody = async (): Promise<Row | null> => {
    try {
      const b = await request.json();
      return b && typeof b === "object" ? (b as Row) : null;
    } catch {
      return null;
    }
  };

  if (path === "/api/login" && method === "POST") return json({ ok: true });
  if (path === "/api/data" && method === "GET") return json(await readAll(env));

  if (path === "/api/data" && method === "PUT") {
    const body = await readBody();
    return body ? replaceAll(env, body) : error("Invalid JSON", 400);
  }

  if ((path === "/api/birds" || path === "/api/feeds") && method === "POST") {
    const body = await readBody();
    if (!body) return error("Invalid JSON", 400);
    const isBird = path === "/api/birds";
    const row = await env.DB.prepare(`${isBird ? INSERT_BIRD : INSERT_FEED} RETURNING id`)
      .bind(...(isBird ? cleanBird(body) : cleanFeed(body)))
      .first<{ id: number }>();
    return json({ id: row?.id }, 201);
  }

  const del = path.match(/^\/api\/(birds|feeds)\/(\d+)$/);
  if (del && method === "DELETE") {
    const table = del[1] === "birds" ? "birds" : "feeds"; // whitelist, never user text
    const res = await env.DB.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(Number(del[2])).run();
    return res.meta.changes ? json({ ok: true }) : error("Not found", 404);
  }

  return error("Not found", 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (!path.startsWith("/api/")) return error("Not found", 404);
    try {
      return await handleApi(request, env, path);
    } catch (e) {
      console.error(e);
      return error("Server error", 500);
    }
  },
} satisfies ExportedHandler<Env>;
