/**
 * Admin panelda kiritilgan kontentning zaxira nusxasi: mavzu masalalari va tarjimalar.
 * O'quvchilar haqidagi ma'lumot kirmaydi (u Neon'ning o'z zaxirasida — docs/OPERATIONS.md).
 *   npm run content:export               → backups/content-<sana>.json
 *   npm run content:import -- <fayl>     → yo'q yozuvlarni qo'shadi, borlarini fayldagiga tenglashtiradi; hech narsa o'chirmaydi
 */
import fs from "node:fs";
import { databaseUrl } from "./env";
import { sql } from "drizzle-orm";
import { describeError } from "../src/lib/log";

type Backup = {
  topicProblems: (typeof import("../src/db/schema").topicProblems.$inferInsert)[];
  problemTranslations: (typeof import("../src/db/schema").problemTranslations.$inferInsert)[];
};

const chunks = <T>(rows: T[], size = 50) => Array.from({ length: Math.ceil(rows.length / size) }, (_, i) => rows.slice(i * size, (i + 1) * size));

async function main() {
  const [mode, file] = process.argv.slice(2);
  if (mode !== "export" && !(mode === "import" && file)) throw new Error("Foydalanish: npm run content:export  yoki  npm run content:import -- <fayl>");
  databaseUrl();
  const { db, topicProblems, problemTranslations } = await import("../src/db");

  if (mode === "export") {
    const backup = { topicProblems: await db.select().from(topicProblems), problemTranslations: await db.select().from(problemTranslations) };
    const out = `backups/content-${new Date().toISOString().slice(0, 19).replaceAll(":", "-")}.json`;
    fs.mkdirSync("backups", { recursive: true });
    fs.writeFileSync(out, JSON.stringify(backup, null, 2));
    console.log(`✓ ${backup.topicProblems.length} ta masala, ${backup.problemTranslations.length} ta tarjima → ${out}`);
    return;
  }

  const backup = JSON.parse(fs.readFileSync(file, "utf8")) as Backup;
  for (const rows of chunks(backup.topicProblems)) {
    await db
      .insert(topicProblems)
      // id va createdAt bazaning o'ziniki: boshqa bazaga tiklaganda id ketma-ketligi buzilmasin.
      .values(rows.map((r) => ({ ...r, id: undefined, createdAt: undefined })))
      .onConflictDoUpdate({
        target: [topicProblems.topicSlug, topicProblems.problemKey],
        set: {
          url: sql`excluded.url`,
          title: sql`excluded.title`,
          difficulty: sql`excluded.difficulty`,
          rating: sql`excluded.rating`,
          note: sql`excluded.note`,
          position: sql`excluded.position`,
        },
      });
  }
  for (const rows of chunks(backup.problemTranslations)) {
    await db
      .insert(problemTranslations)
      .values(rows)
      .onConflictDoUpdate({ target: problemTranslations.problemKey, set: { body: sql`excluded.body` } });
  }
  console.log(`✓ Tiklandi: ${backup.topicProblems.length} ta masala, ${backup.problemTranslations.length} ta tarjima`);
}

main().catch((e) => {
  console.error(`✗ ${describeError(e)}`);
  process.exit(1);
});
