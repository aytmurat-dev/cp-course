/**
 * Testlar uchun haqiqiy Postgres (PGlite, xotirada) — Neon'ning HTTP protokoli orqali.
 * globalThis.fetch almashtiriladi: Neon so'rovlari PGlite'ga, qolgan so'rovlar testdagi `judge` funksiyasiga boradi;
 * tarmoqqa hech narsa chiqmaydi.
 */
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const HOST = "fake.neon.test";
process.env.DATABASE_URL = `postgresql://test:test@${HOST}/test`;

type Judge = (url: URL) => Response | Promise<Response>;
type NeonQuery = { query: string; params: unknown[] };

// Neon qiymatlarni matn holida qaytaradi, turlarga o'zi ajratadi.
const rawText = new Proxy({}, { get: () => (v: string) => v });

export const noNetwork: Judge = (url) => {
  throw new Error(`Testda kutilmagan so'rov: ${url.href}`);
};

export function createTestDb() {
  const pg = new PGlite();
  const state = { pg, judge: noNetwork, down: false, requests: [] as string[] };

  const run = async ({ query, params }: NeonQuery, tx: Pick<PGlite, "query"> = pg) => {
    const r = await tx.query(query, params, { rowMode: "array", parsers: rawText });
    return { command: query.trim().split(/\s/)[0].toUpperCase(), rowCount: r.affectedRows || r.rows.length, rows: r.rows, fields: r.fields, rowAsArray: true };
  };

  globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input);
    if (!url.hostname.endsWith("neon.test")) {
      state.requests.push(url.href);
      return state.judge(url);
    }
    if (state.down) throw new TypeError("fetch failed");
    const body = JSON.parse(String(init?.body)) as NeonQuery | { queries: NeonQuery[] };
    try {
      if (!("queries" in body)) return Response.json(await run(body));
      const results = await pg.transaction(async (tx) => {
        const out = [];
        for (const q of body.queries) out.push(await run(q, tx as unknown as PGlite));
        return out;
      });
      return Response.json({ results });
    } catch (e) {
      const { message, code, constraint } = e as { message: string; code?: string; constraint?: string };
      return Response.json({ message, code, constraint }, { status: 400 });
    }
  };
  return state;
}

export const applyMigrations = (pg: PGlite) => migrate(drizzle(pg), { migrationsFolder: "drizzle" });
