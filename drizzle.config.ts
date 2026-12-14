import { defineConfig } from "drizzle-kit";
import { databaseUrl } from "./scripts/env";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  // Migratsiya yaratish (db:generate) bazaga ulanmaydi.
  ...(process.argv.includes("generate") ? {} : { dbCredentials: { url: databaseUrl() } }),
  strict: true,
  verbose: true,
});
