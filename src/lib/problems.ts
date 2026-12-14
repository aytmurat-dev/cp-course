import type { Platform } from "@/db/schema";

export const PLATFORM_LABEL: Record<Platform, string> = {
  codeforces: "Codeforces",
  atcoder: "AtCoder",
  kep: "Kep.uz",
};

export const PLATFORM_PREFIX: Record<Platform, string> = {
  codeforces: "cf",
  atcoder: "ac",
  kep: "kep",
};

/** Codeforces'da shundan katta contest id — gym (problemset'da sahifasi yo'q). */
export const isGym = (contestId: string | number) => Number(contestId) >= 100_000;

/** url — standart ko'rinishdagi https havola (foydalanuvchi kiritgan matn emas, qismlaridan qayta yig'iladi). */
export type ParsedProblem = { platform: Platform; key: string; url: string };

/**
 * Masala URL'idan platforma, yagona kalit va standart havolani ajratadi.
 *  - https://codeforces.com/problemset/problem/1234/A    → cf:1234A
 *  - https://codeforces.com/contest/1234/problem/A       → cf:1234A
 *  - https://codeforces.com/gym/100001/problem/B         → cf:100001B
 *  - https://atcoder.jp/contests/abc300/tasks/abc300_a   → ac:abc300_a
 *  - https://kep.uz/practice/problems/problem/12         → kep:12
 */
export function parseProblemUrl(raw: string): ParsedProblem | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol) || url.port || url.username || url.password) return null;
  const host = url.hostname.replace(/^(www|mirror|m\d?)\./, "");
  const path = url.pathname.replace(/\/+$/, "");

  if (host === "codeforces.com" || host === "codeforces.ml") {
    const m =
      path.match(/^\/problemset\/(?:problem|gymProblem)\/(\d+)\/([A-Za-z]\d?)$/) ??
      path.match(/^\/(?:contest|gym)\/(\d+)\/problem\/([A-Za-z]\d?)$/);
    if (!m) return null;
    const [contest, index] = [m[1], m[2].toUpperCase()];
    return {
      platform: "codeforces",
      key: `cf:${contest}${index}`,
      url: isGym(contest)
        ? `https://codeforces.com/gym/${contest}/problem/${index}`
        : `https://codeforces.com/problemset/problem/${contest}/${index}`,
    };
  }
  if (host === "atcoder.jp") {
    const m = path.match(/^\/contests\/([\w-]+)\/tasks\/([\w-]+)$/);
    return m ? { platform: "atcoder", key: `ac:${m[2]}`, url: `https://atcoder.jp/contests/${m[1]}/tasks/${m[2]}` } : null;
  }
  if (host === "kep.uz") {
    const m = path.match(/^\/(?:practice\/)?problems\/(?:problem\/)?(\d+)$/);
    if (!m) return null;
    const id = Number(m[1]);
    return { platform: "kep", key: `kep:${id}`, url: `https://kep.uz/practice/problems/problem/${id}` };
  }
  return null;
}
