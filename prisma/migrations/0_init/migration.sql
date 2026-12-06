-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "leads" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "reference" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'new',
    "locale" TEXT NOT NULL,
    "property_type" TEXT NOT NULL,
    "postal_code" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "units" INTEGER NOT NULL,
    "occupancy" TEXT NOT NULL,
    "ownership" TEXT NOT NULL,
    "timeline" TEXT NOT NULL,
    "asking_price_eur" BIGINT,
    "message" TEXT,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "contact_preference" TEXT NOT NULL,
    "consent_at" TIMESTAMPTZ(6) NOT NULL,
    "source_path" TEXT,
    "utm" JSONB,
    "ip_hash" TEXT,
    "user_agent" TEXT,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "leads_reference_key" ON "leads"("reference");

-- CreateIndex
CREATE INDEX "leads_created_at_idx" ON "leads"("created_at" DESC);

-- CreateIndex
CREATE INDEX "leads_ip_hash_created_at_idx" ON "leads"("ip_hash", "created_at" DESC);

-- CreateIndex
CREATE INDEX "leads_status_idx" ON "leads"("status");


-- Not expressible in schema.prisma: value checks, row level security and grants.
ALTER TABLE "leads" ADD CONSTRAINT "leads_status_check" CHECK ("status" IN ('new', 'contacted', 'offer_sent', 'closed', 'rejected'));
ALTER TABLE "leads" ADD CONSTRAINT "leads_locale_check" CHECK ("locale" IN ('nl', 'en'));
ALTER TABLE "leads" ADD CONSTRAINT "leads_units_check" CHECK ("units" BETWEEN 1 AND 500);
ALTER TABLE "leads" ADD CONSTRAINT "leads_asking_price_eur_check" CHECK ("asking_price_eur" >= 0);

-- Leads hold personal data. The site writes through a server-side connection,
-- so Supabase's public API roles get no access at all.
ALTER TABLE "leads" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "leads" FROM anon, authenticated;

COMMENT ON TABLE "leads" IS 'Inquiries from property owners submitted via the website form.';
