-- Prisma's bookkeeping table lives in the public schema too; keep it away from Supabase's API roles.
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "_prisma_migrations" FROM anon, authenticated;
