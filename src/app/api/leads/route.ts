import { createHash, randomBytes } from "node:crypto";
import { after, NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { fieldErrors, leadSchema } from "@/lib/lead-schema";
import { notifyNewLead } from "@/lib/notify";

const MAX_BODY_BYTES = 16_000;
const RATE_LIMIT = { max: 5, windowMinutes: 15 };
const MIN_FILL_MS = 3_000;

function clientIp(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

function hashIp(ip: string) {
  const salt = process.env.IP_HASH_SALT ?? "huurbaken";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

function makeReference() {
  // no 0/O/1/I, people read this out on the phone
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = randomBytes(6);
  return "HB-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "payload_too_large" }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  // honeypot / filled too fast -> pretend it worked
  const startedAt = Number(body.startedAt);
  if (body.website || (Number.isFinite(startedAt) && Date.now() - startedAt < MIN_FILL_MS)) {
    return NextResponse.json({ ok: true, reference: makeReference() });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "validation", fields: fieldErrors(parsed.error) }, { status: 422 });
  }
  const lead = parsed.data;
  const ipHash = hashIp(clientIp(req));

  try {
    const recent = await db().lead.count({
      where: { ipHash, createdAt: { gt: new Date(Date.now() - RATE_LIMIT.windowMinutes * 60_000) } },
    });
    if (recent >= RATE_LIMIT.max) {
      return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
    }

    const reference = makeReference();
    const utm = typeof body.utm === "object" && body.utm !== null ? (body.utm as Record<string, string>) : undefined;
    const sourcePath = typeof body.sourcePath === "string" ? body.sourcePath.slice(0, 200) : null;

    await db().lead.create({
      data: {
        reference,
        locale: lead.locale,
        propertyType: lead.propertyType,
        postalCode: lead.postalCode,
        city: lead.city,
        units: lead.units,
        occupancy: lead.occupancy,
        ownership: lead.ownership,
        timeline: lead.timeline,
        askingPriceEur: lead.askingPrice != null ? BigInt(lead.askingPrice) : null,
        message: lead.message || null,
        fullName: lead.name,
        email: lead.email,
        phone: lead.phone,
        contactPreference: lead.contactPreference,
        consentAt: new Date(),
        sourcePath,
        utm,
        ipHash,
        userAgent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
      },
    });

    after(() => notifyNewLead(lead, reference).catch((e) => console.error(e)));

    return NextResponse.json({ ok: true, reference }, { status: 201 });
  } catch (error) {
    console.error("Lead insert failed", error);
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
