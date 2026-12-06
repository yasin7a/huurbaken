import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

declare global {
  var __prisma: PrismaClient | undefined;
}

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");

  const adapter = new PrismaPg({
    connectionString,
    // Supabase's pooler cert isn't in Node's trust store; the connection is still encrypted
    ssl: { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 10_000,
    // recycle connections so a socket silently dropped by the network can't hang requests for long
    maxLifetimeSeconds: 120,
  });

  return new PrismaClient({ adapter });
}

// one client per server instance, also across dev hot reloads
export function db() {
  globalThis.__prisma ??= createClient();
  return globalThis.__prisma;
}
