import "server-only";
import type { Platform } from "@/db/schema";
import * as atcoder from "./atcoder";
import * as codeforces from "./codeforces";
import * as kep from "./kep";
import type { SolvedPage } from "./types";

export { HandleNotFoundError, JudgeError } from "./types";

const JUDGES = { codeforces, atcoder, kep };

export function lookupHandle(platform: Platform, handle: string): Promise<string | null> {
  return JUDGES[platform].lookupHandle(handle);
}

export function fetchSolved(platform: Platform, handle: string, cursor: number | null, signal?: AbortSignal): AsyncGenerator<SolvedPage> {
  return JUDGES[platform].fetchSolved(handle, cursor, signal);
}

/** Tasdiqlash boshlanishida olinadigan belgi: undan oldingi urinishlar egalik isboti bo'lmaydi. */
export async function getWatermark(platform: Platform, handle: string): Promise<number | null> {
  return platform === "atcoder" ? null : JUDGES[platform].latestSubmissionId(handle);
}

/** Tasdiqlash topshirig'ini bajarganmi? challenge: CF va Kep uchun masala, AtCoder uchun kod. */
export async function checkVerification(platform: Platform, handle: string, challenge: string, watermark: number | null) {
  if (platform === "atcoder") return atcoder.checkVerification(handle, challenge);
  return watermark !== null && JUDGES[platform].checkVerification(handle, challenge, watermark);
}

export function newChallenge(platform: Platform) {
  if (platform !== "atcoder") return JUDGES[platform].pickVerifyProblem();
  const rand = crypto.getRandomValues(new Uint8Array(4));
  return "cpkurs-" + [...rand].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Xato yechim yuborib tasdiqlanadigan platformalarda — yuboriladigan masala havolasi. */
export function verifyProblemUrl(platform: Platform, challenge: string) {
  if (platform === "codeforces") return codeforces.verifyProblemUrl(challenge);
  if (platform === "kep") return kep.problemUrl(challenge);
  return null;
}
