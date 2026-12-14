/**
 * Kurs kontentini tekshiradi:
 *  - content/course.yaml tuzilmasi, takrorlangan slug'lar
 *  - content/topics/*.md frontmatter formati, course.yaml da bormi, prerequisites
 *  (Masalalar admin paneldan qo'shiladi va o'sha paytda platformada tekshiriladi.)
 *
 *   npm run check-content
 */
import fs from "node:fs";
import path from "node:path";
import { flattenCourse, parseCourse } from "../src/lib/course-parser";
import { parseTopic, type TopicContent } from "../src/lib/topic-parser";

const CONTENT = path.join(process.cwd(), "content");
const DIR = path.join(CONTENT, "topics");

// Sanitizer (src/components/markdown.tsx) o'tkazadigan va darslarda ishlatiladigan teglar.
const ALLOWED_TAGS = new Set(["details", "summary", "br", "b", "i", "sub", "sup", "kbd", "img"]);

/** Kod bloklari va formulalarsiz matn: u yerdagi "#include" yoki "vector<int>" Markdown/HTML emas. */
const stripCode = (body: string) =>
  body
    .replace(/^([ \t>]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t>]*\2[ \t]*$/gm, "")
    .replace(/(`+)[\s\S]*?\1/g, "")
    .replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g, "");

let errors = 0;
let warnings = 0;
const err = (m: string) => (errors++, console.log(`  ✗ ${m}`));
const warn = (m: string) => (warnings++, console.log(`  ! ${m}`));

function main() {
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".md") && !f.startsWith("_"));
  const topics: TopicContent[] = [];
  for (const f of files) {
    try {
      topics.push(parseTopic(f, fs.readFileSync(path.join(DIR, f), "utf8")));
    } catch (e) {
      err((e as Error).message);
    }
  }

  let courseSlugs: string[] = [];
  try {
    const course = flattenCourse(parseCourse(fs.readFileSync(path.join(CONTENT, "course.yaml"), "utf8"), new Map()));
    courseSlugs = course.map((t) => t.slug);
    console.log(`\nKurs: ${course.length} ta mavzu, shundan ${topics.filter((t) => courseSlugs.includes(t.slug)).length} tasi yozilgan.\n`);
  } catch (e) {
    err((e as Error).message);
  }

  for (const t of topics) {
    const text = stripCode(t.body);
    if (!t.body.trim()) err(`${t.slug}: matn bo'sh — mavzu ochiq, lekin bo'm-bo'sh ko'rinadi`);
    if (!courseSlugs.includes(t.slug)) err(`${t.slug}.md: content/course.yaml da bunday slug yo'q — mavzu saytda ko'rinmaydi`);
    if (t.ignoredKeys.length) warn(`${t.slug}: frontmatter'dagi ${t.ignoredKeys.join(", ")} e'tiborga olinmaydi (nom va tartib — course.yaml da, masalalar — admin panelda)`);
    for (const p of t.prerequisites) {
      if (!courseSlugs.includes(p)) err(`${t.slug}: prerequisites'da noma'lum mavzu "${p}"`);
      else if (courseSlugs.indexOf(p) >= courseSlugs.indexOf(t.slug)) err(`${t.slug}: prerequisites'dagi "${p}" kursda shu mavzudan keyin turadi`);
    }
    for (const [, tag] of text.matchAll(/<\/?([a-z][a-z0-9]*)\b/gi)) {
      if (!ALLOWED_TAGS.has(tag.toLowerCase())) err(`${t.slug}: <${tag}> tegi saytda ko'rinmaydi (ruxsat etilganlar: ${[...ALLOWED_TAGS].join(", ")})`);
    }
    if (/^#\s/m.test(text)) err(`${t.slug}: matnda "# " (H1) bo'lmasin — sarlavha course.yaml dan olinadi`);
    if (/^##\s+Masalalar\s*$/m.test(text)) warn(`${t.slug}: "## Masalalar" bo'limini yozmang — u avtomatik chiqadi`);
  }

  console.log(`\nNatija: ${errors} xato, ${warnings} ogohlantirish\n`);
  process.exit(errors ? 1 : 0);
}

main();
