import assert from "node:assert/strict";
import { test } from "node:test";
import { buildActivity, dayKey } from "../src/lib/activity";
import { parseCourse, flattenCourse } from "../src/lib/course-parser";
import { generatePassword, passwordError, USERNAME_RE } from "../src/lib/credentials";
import { describeError } from "../src/lib/log";
import { safeNextPath } from "../src/lib/next-path";
import { parseProblemUrl } from "../src/lib/problems";
import { parseTopic } from "../src/lib/topic-parser";

test("parseProblemUrl: kalit va standart havola", () => {
  const cases: [string, string | null, string?][] = [
    ["https://codeforces.com/contest/1234/problem/a", "cf:1234A", "https://codeforces.com/problemset/problem/1234/A"],
    ["http://www.codeforces.com/problemset/problem/4/A/", "cf:4A", "https://codeforces.com/problemset/problem/4/A"],
    ["https://m1.codeforces.com/contest/1/problem/B1?x=1#y", "cf:1B1", "https://codeforces.com/problemset/problem/1/B1"],
    ["https://codeforces.com/gym/100001/problem/B", "cf:100001B", "https://codeforces.com/gym/100001/problem/B"],
    ["https://atcoder.jp/contests/abc300/tasks/abc300_a?lang=ja", "ac:abc300_a", "https://atcoder.jp/contests/abc300/tasks/abc300_a"],
    ["https://kep.uz/practice/problems/problem/0012", "kep:12", "https://kep.uz/practice/problems/problem/12"],
    ["javascript://codeforces.com/contest/1/problem/A", null],
    ["https://evil.com@codeforces.com/contest/1/problem/A", null],
    ["https://codeforces.com:8443/contest/1/problem/A", null],
    ["https://codeforces.com.evil.com/contest/1/problem/A", null],
    ["https://codeforces.com/profile/tourist", null],
    ["salom", null],
  ];
  for (const [raw, key, url] of cases) {
    const p = parseProblemUrl(raw);
    assert.equal(p?.key ?? null, key, raw);
    if (url) assert.equal(p?.url, url, raw);
  }
});

test("safeNextPath: faqat shu sayt ichidagi yo'l", () => {
  assert.equal(safeNextPath("/topics/dfs?tab=masalalar"), "/topics/dfs?tab=masalalar");
  for (const bad of ["//evil.com", "/\\evil.com", "/\t/evil.com", "https://evil.com", "/x/..//evil.com", "javascript:alert(1)", "topics", "/login?next=/a", ["/a"], undefined]) {
    assert.equal(safeNextPath(bad), null, String(bad));
  }
});

test("passwordError va generatePassword", () => {
  assert.equal(passwordError("kitob-daraxt", "admin"), null);
  assert.ok(passwordError("qisqa77", "student"));
  assert.ok(passwordError("kitobdarax", "admin"), "admin uchun kamida 12 belgi");
  assert.ok(passwordError("12345678", "student"));
  assert.ok(passwordError("ali_valiyev", "student", "ali_valiyev"));
  assert.ok(passwordError("ў".repeat(40), "student"), "bcrypt 72 bayt chegarasi");
  assert.equal(passwordError(generatePassword(), "student"), null);
  assert.equal(generatePassword(16).length, 16);
  assert.ok(USERNAME_RE.test("ali_valiyev") && !USERNAME_RE.test("Ali") && !USERNAME_RE.test("a b"));
});

test("faollik: kun Toshkent vaqti bo'yicha, seriya kechadan ham sanaladi", () => {
  assert.equal(dayKey(new Date("2026-12-01T18:59:59Z")), "2026-12-01");
  assert.equal(dayKey(new Date("2026-12-01T19:00:00Z")), "2026-12-02");
  const now = new Date("2026-12-04T10:00:00Z");
  const a = buildActivity([new Date("2026-12-02T10:00:00Z"), new Date("2026-12-03T10:00:00Z"), new Date("2026-12-03T11:00:00Z")], now);
  assert.deepEqual([a.total, a.activeDays, a.maxPerDay, a.currentStreak, a.longestStreak], [3, 2, 2, 2, 2]);
});

test("describeError: SQL parametrlari (parol hash'i) logga chiqmaydi", () => {
  const e = new Error("Failed query: insert ... params: $2b$10$maxfiy", { cause: Object.assign(new Error("duplicate key"), { code: "23505" }) });
  assert.equal(describeError(e), "DB: 23505 duplicate key");
});

test("kurs va mavzu fayllari", () => {
  const t = parseTopic("dfs.md", '---\nsummary: "Chuqurlik bo\'yicha qidiruv"\n---\nMatn');
  assert.equal(t.slug, "dfs");
  assert.throws(() => parseTopic("dfs.md", "---\nsummary: [\n---\n"));
  const yaml = `parts:\n  - title: "1-qism"\n    chapters:\n      - title: "Graflar"\n        topics:\n          - { slug: dfs, title: "DFS" }\n          - { slug: dfs, title: "Takror" }\n`;
  assert.throws(() => flattenCourse(parseCourse(yaml, new Map())));
});
