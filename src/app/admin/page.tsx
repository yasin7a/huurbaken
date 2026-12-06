import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { isAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { daysAgo, leadWhere, parseStatus } from "@/lib/lead-query";
import { STATUSES, STATUS_LABEL, type LeadStatus } from "@/lib/lead-status";
import en from "../../../messages/en.json";
import { login, logout } from "./actions";
import { DeleteButton, RefreshControl, StatusSelect } from "./LeadControls";

const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });
const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const label = "text-[0.625rem] font-semibold tracking-[0.18em] text-muted uppercase";

// db values are plain strings; show the English wording from the site copy
const typeName = (key: string) => (en.types as Record<string, { name: string }>)[key]?.name ?? key;
const option = (map: Record<string, string>, key: string) => map[key] ?? key;

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const params = await searchParams;
  if (!(await isAdmin())) return <Login error={params.error === "1"} configured={!!process.env.ADMIN_PASSWORD} />;

  const status = parseStatus(params.status);
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";

  const [leads, counts, week] = await Promise.all([
    db().lead.findMany({ where: leadWhere(status, q), orderBy: { createdAt: "desc" }, take: 500 }),
    db().lead.groupBy({ by: ["status"], _count: { _all: true } }),
    db().lead.count({ where: { createdAt: { gt: daysAgo(7) } } }),
  ]);

  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c._count._all])) as Partial<Record<LeadStatus, number>>;
  const total = counts.reduce((sum, c) => sum + c._count._all, 0);
  const tab = (s: LeadStatus | null) => `/admin?${new URLSearchParams({ ...(s ? { status: s } : {}), ...(q ? { q } : {}) })}`;

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div className="flex items-center gap-5">
          <Link href="/nl" aria-label="Huurbaken website">
            <Logo className="h-7 w-auto" />
          </Link>
          <span className="h-6 w-px bg-line" />
          <span className="text-[0.6875rem] font-semibold tracking-[0.2em] text-ink uppercase">Leads</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <RefreshControl />
          <a
            href={`/admin/leads.csv?${new URLSearchParams({ ...(status ? { status } : {}), ...(q ? { q } : {}) })}`}
            className="rounded-full border border-ink/25 px-4 py-2 text-[0.6875rem] font-semibold tracking-[0.14em] uppercase hover:border-ink"
          >
            Export CSV
          </a>
          <form action={logout}>
            <button className="rounded-full bg-night px-4 py-2 text-[0.6875rem] font-semibold tracking-[0.14em] text-paper uppercase">Log out</button>
          </form>
        </div>
      </header>

      <section className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[
          ["Total", total],
          ["New", byStatus.new ?? 0],
          ["Last 7 days", week],
          ["Offers sent", byStatus.offer_sent ?? 0],
        ].map(([k, v]) => (
          <div key={k} className="bg-paper p-5">
            <p className={label}>{k}</p>
            <p className="mt-2 font-display text-5xl leading-none">{v}</p>
          </div>
        ))}
      </section>

      <section className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
          {[null, ...STATUSES].map((s) => {
            const active = s === status;
            return (
              <Link
                key={s ?? "all"}
                href={tab(s)}
                prefetch={false}
                className={`rounded-full border px-4 py-2 text-[0.6875rem] font-semibold tracking-[0.12em] uppercase ${
                  active ? "border-ink bg-night text-paper" : "border-ink/20 hover:border-ink"
                }`}
              >
                {s ? STATUS_LABEL[s] : "All"} <span className="opacity-60">{s ? (byStatus[s] ?? 0) : total}</span>
              </Link>
            );
          })}
        </nav>
        <form className="flex gap-2" action="/admin">
          {status && <input type="hidden" name="status" value={status} />}
          <label htmlFor="q" className="sr-only">
            Search
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Name, e-mail, city, postcode, HB-…"
            className="w-full border-b border-ink/30 bg-transparent px-1 py-2 text-sm focus:border-ink focus:outline-none lg:w-80"
          />
          <button className="rounded-full border border-ink/25 px-4 text-[0.6875rem] font-semibold tracking-[0.14em] uppercase hover:border-ink">Search</button>
        </form>
      </section>

      <section className="mt-6">
        {leads.length === 0 ? (
          <p className="border border-dashed border-ink/25 p-10 text-center text-muted">
            {total === 0 ? "No leads yet. Send one from the site, the form has a “Fill in test data” button." : "Nothing matches this filter."}
          </p>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {leads.map((l) => (
              <li key={l.id} className="grid gap-5 py-6 lg:grid-cols-[11rem_1.2fr_1.3fr_1fr_9rem] lg:gap-6">
                <div>
                  <p className="font-display text-2xl leading-none">{l.reference}</p>
                  <p className="mt-2 text-xs text-muted">{when.format(new Date(l.createdAt))}</p>
                  <p className="mt-1 text-xs text-muted uppercase">{l.locale}</p>
                </div>

                <div className="min-w-0">
                  <p className={label}>Owner</p>
                  <p className="mt-1 font-medium">{l.fullName}</p>
                  <p className="truncate text-sm">
                    <a href={`mailto:${l.email}`} className="hover:text-beacon">
                      {l.email}
                    </a>
                  </p>
                  <p className="text-sm">
                    <a href={`tel:${l.phone.replace(/[^\d+]/g, "")}`} className="hover:text-beacon">
                      {l.phone}
                    </a>
                    <span className="ml-2 text-xs text-muted">prefers {l.contactPreference}</span>
                  </p>
                </div>

                <div>
                  <p className={label}>Property</p>
                  <p className="mt-1 font-medium">
                    {typeName(l.propertyType)} · {l.units} {l.units === 1 ? "unit" : "units"}
                  </p>
                  <p className="text-sm">
                    {l.postalCode} {l.city}
                  </p>
                  <p className="text-sm text-muted">{option(en.form.occupancyOptions, l.occupancy)}</p>
                </div>

                <div>
                  <p className={label}>Situation</p>
                  <p className="mt-1 text-sm">{option(en.form.ownershipOptions, l.ownership)}</p>
                  <p className="text-sm">{option(en.form.timelineOptions, l.timeline)}</p>
                  <p className="text-sm text-muted">{l.askingPriceEur ? euro.format(Number(l.askingPriceEur)) : "No price given"}</p>
                </div>

                <div className="flex items-center justify-between gap-4 lg:flex-col lg:items-end lg:justify-start">
                  <StatusSelect key={`${l.id}-${l.status}`} id={l.id} status={l.status as LeadStatus} />
                  <DeleteButton id={l.id} reference={l.reference} />
                </div>

                {l.message && <p className="border-l-2 border-beacon/50 pl-4 text-sm leading-relaxed text-ink/80 lg:col-span-4 lg:col-start-2">{l.message}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Login({ error, configured }: { error: boolean; configured: boolean }) {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <form action={login} className="w-full max-w-sm border border-line bg-white/50 p-8">
        <Logo className="h-7 w-auto" />
        <h1 className="mt-8 font-display text-4xl">Leads</h1>
        <p className="mt-2 text-sm text-muted">Sign in to see the inquiries from the website.</p>
        <label htmlFor="password" className={`${label} mt-8 block`}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          className="mt-2 w-full border-b border-ink/30 bg-transparent py-2 text-lg focus:border-ink focus:outline-none"
        />
        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-beacon">
            Wrong password.
          </p>
        )}
        {!configured && <p className="mt-3 text-sm text-beacon">ADMIN_PASSWORD is not set on the server.</p>}
        <button className="mt-8 w-full rounded-full bg-beacon py-3.5 text-[0.75rem] font-semibold tracking-[0.18em] text-paper uppercase hover:bg-beacon-dark">
          Sign in
        </button>
      </form>
    </main>
  );
}
