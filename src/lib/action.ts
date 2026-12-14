import "server-only";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { logError } from "./log";

export const SERVER_ERROR = "Server xatosi. Birozdan so'ng qayta urinib ko'ring.";

/** Server action tanasi: kutilmagan xato (masalan baza uzilishi) sahifani yiqitmaydi, formada ko'rinadi. */
export async function safely<T extends { error?: string }>(evt: string, run: () => Promise<T>): Promise<T | { error: string }> {
  try {
    return await run();
  } catch (e) {
    unstable_rethrow(e); // redirect() va notFound()
    logError(evt, e);
    return { error: SERVER_ERROR };
  }
}

/** Postgres integer (serial) id. */
const idSchema = z.coerce.number().int().min(1).max(2_147_483_647);

export function parseId(value: unknown): number | null {
  return idSchema.safeParse(value).data ?? null;
}
