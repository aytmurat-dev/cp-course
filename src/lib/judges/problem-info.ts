import "server-only";
import type { Difficulty } from "@/db/schema";
import { isGym, type ParsedProblem } from "@/lib/problems";
import * as kep from "./kep";
import { fetchJson, fetchPage } from "./types";

export type ProblemInfo = { title: string; rating: number | null; difficulty: Difficulty };

type CfProblem = { contestId?: number; index: string; name: string; rating?: number };

// Codeforces masalalar ro'yxati (~2 MB) — issiq funksiya ichida 1 soat saqlanadi.
let cfCache: { at: number; byKey: Map<string, CfProblem> } | null = null;

async function cfProblems(maxAgeMs: number) {
  if (cfCache && Date.now() - cfCache.at < maxAgeMs) return cfCache.byKey;
  const data = await fetchJson<{ status: string; result: { problems: CfProblem[] } }>(
    "https://codeforces.com/api/problemset.problems",
  );
  const byKey = new Map(data.result.problems.map((p) => [`cf:${p.contestId}${p.index}`, p]));
  cfCache = { at: Date.now(), byKey };
  return byKey;
}

function difficultyFromRating(rating: number | null): Difficulty {
  if (rating === null) return "medium";
  return rating <= 1200 ? "easy" : rating <= 1700 ? "medium" : "hard";
}

/** AtCoder: ABC'da A–B oson, C–D o'rta, E+ qiyin; ARC/AGC — o'rta/qiyin. */
function difficultyFromAtcoderTask(taskId: string): Difficulty {
  const m = taskId.match(/^([a-z]+)\d+_([a-z])/);
  if (!m) return "medium";
  const [, kind, letter] = m;
  if (kind === "abc") return letter <= "b" ? "easy" : letter <= "d" ? "medium" : "hard";
  if (kind === "arc") return letter === "a" ? "medium" : "hard";
  return "hard";
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(s: string) {
  return s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) =>
    name ? (ENTITIES[name.toLowerCase()] ?? all) : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec)),
  );
}

/**
 * Masala nomi va qiyinligini platformadan oladi. Masala topilmasa null, platforma ishlamasa — JudgeError.
 * Codeforces gym masalalari API'da yo'q — nomi vaqtincha qo'yiladi, keyin tahrirlanadi.
 */
export async function fetchProblemInfo({ platform, key, url }: ParsedProblem): Promise<ProblemInfo | null> {
  if (platform === "codeforces") {
    if (isGym(key.slice(3).match(/^\d+/)![0])) return { title: `Gym ${key.slice(3)}`, rating: null, difficulty: "medium" };
    // Topilmasa, masala keshdan keyin chiqqan bo'lishi mumkin — 5 daqiqadan eski kesh yangilanadi.
    const p = (await cfProblems(3600_000)).get(key) ?? (await cfProblems(300_000)).get(key);
    if (!p) return null;
    const rating = p.rating ?? null;
    return { title: p.name, rating, difficulty: difficultyFromRating(rating) };
  }
  if (platform === "kep") return kep.fetchProblemInfo(key.slice(4));
  const raw = (await fetchPage(`${url}?lang=en`))?.match(/<title>\s*([^<]+?)\s*<\/title>/)?.[1];
  if (!raw) return null;
  return { title: decodeEntities(raw).replace(/^[A-Za-z0-9]+ - /, ""), rating: null, difficulty: difficultyFromAtcoderTask(key.slice(3)) };
}
