import { defineConfig } from "prisma/config";

// prisma 7 doesn't read .env files on its own
try {
  process.loadEnvFile(".env.local");
} catch {}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // the CLI (migrate, db pull) uses the session pooler; the app uses DATABASE_URL through the pg adapter
  datasource: { url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "" },
});
