import { type NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { leadWhere, parseStatus } from "@/lib/lead-query";

const COLUMNS = {
  reference: "reference",
  created_at: "createdAt",
  status: "status",
  locale: "locale",
  full_name: "fullName",
  email: "email",
  phone: "phone",
  contact_preference: "contactPreference",
  property_type: "propertyType",
  units: "units",
  postal_code: "postalCode",
  city: "city",
  occupancy: "occupancy",
  ownership: "ownership",
  timeline: "timeline",
  asking_price_eur: "askingPriceEur",
  message: "message",
} as const;

function cell(value: unknown) {
  if (value === null || value === undefined) return "";
  const s = value instanceof Date ? value.toISOString() : String(value);
  // quote everything that could break a row, and stop spreadsheets from running formulas
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });

  const status = parseStatus(req.nextUrl.searchParams.get("status"));
  const q = req.nextUrl.searchParams.get("q")?.trim().slice(0, 80) ?? "";
  const rows = await db().lead.findMany({ where: leadWhere(status, q), orderBy: { createdAt: "desc" } });

  const fields = Object.values(COLUMNS);
  const csv = [Object.keys(COLUMNS).join(","), ...rows.map((r) => fields.map((f) => cell(r[f])).join(","))].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);

  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="huurbaken-leads-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
