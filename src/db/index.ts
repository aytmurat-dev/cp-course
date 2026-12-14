import "server-only";
import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const TIMEOUT_MS = 10_000;

/** Osilib qolgan so'rovni uzadi; faqat o'qish so'rovini (takrorlash xavfsiz) bir marta qaytaradi. */
neonConfig.fetchFunction = async (url: string, init: RequestInit) => {
  const send = () => fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  const isRead = /^\{"query":"\s*select /i.test(String(init.body));
  if (!isRead) return send();
  try {
    const res = await send();
    if (res.status < 500) return res;
  } catch {
    // tarmoq xatosi yoki timeout — pastda yana bir marta uriniladi
  }
  await new Promise((r) => setTimeout(r, 300));
  return send();
};

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL o'rnatilmagan (.env.local yoki Vercel env)");
  return drizzle(neon(url), { schema });
}

let instance: ReturnType<typeof createDb> | undefined;

/** Birinchi murojaatda ulanadi — build vaqtida DATABASE_URL bo'lmasa ham xato bermaydi. */
export const db = new Proxy({} as ReturnType<typeof createDb>, {
  get(_, prop) {
    instance ??= createDb();
    return Reflect.get(instance, prop, instance);
  },
});

export * from "./schema";
