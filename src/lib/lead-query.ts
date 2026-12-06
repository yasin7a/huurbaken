import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { STATUSES, type LeadStatus } from "./lead-status";

export function parseStatus(value: unknown): LeadStatus | null {
  return STATUSES.includes(value as LeadStatus) ? (value as LeadStatus) : null;
}

// shared by the admin list and the CSV export, so both always show the same rows
export function leadWhere(status: LeadStatus | null, q: string): Prisma.LeadWhereInput {
  const contains = { contains: q, mode: "insensitive" as const };
  return {
    ...(status ? { status } : {}),
    ...(q ? { OR: [{ fullName: contains }, { email: contains }, { city: contains }, { postalCode: contains }, { reference: contains }] } : {}),
  };
}

export function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60_000);
}
