# Huurbaken

Website for **Huurbaken**, a fictional German company that buys rented homes and apartment buildings directly from their owners. The site has one job: get property owners to leave their details so the team can call them back.

**Live:** https://huurbaken-mauve.vercel.app · **Brand:** [`/brand`](./brand/README.md) · **Languages:** Dutch (default) and English

![Homepage hero animation](docs/video/home-hero.gif)

<sub>Full-quality video: [docs/video/home-hero.mp4](docs/video/home-hero.mp4)</sub>

## What's in it

- **Six pages in two languages** with localized URLs (`/nl/wat-we-kopen` ↔ `/en/what-we-buy`) and a language switch that keeps you on the same page.
- **A three-step lead form** that saves to Postgres (Supabase) through Prisma. It has a **"Fill in test data"** button so you can send a test lead in a few clicks.
- **A small admin** at `/admin` (password protected) to see every lead, search, filter by status, change the status, delete test leads and export CSV.
- **Own brand:** logo (SVG + favicon), colours and fonts, all in [`/brand`](./brand/README.md).
- **Editorial design:** pure white, deep black and bright metallic gold (gradient buttons). One warm colour grade across all photos.
- **Motion** on the homepage hero: letters rise from a mask, the photo opens like a curtain with parallax, the CTA is magnetic and the numbers count up. It respects `prefers-reduced-motion`.
- **SEO / GEO / AEO:** per-page metadata, hreflang, sitemap, JSON-LD (Organization, WebSite, FAQPage) and `llms.txt`.
- **Checked** with axe (WCAG 2 AA) on every page at desktop and mobile size, plus an end-to-end form test against the live database.

## Screenshots

Every image shows the desktop page next to the mobile view (390 px).

| | |
| --- | --- |
| [![Home](docs/screenshots/01-home.png)](docs/screenshots/01-home.png) **01 Home** | [![What we buy](docs/screenshots/02-what-we-buy.png)](docs/screenshots/02-what-we-buy.png) **02 What we buy** |
| [![How it works](docs/screenshots/03-how-it-works.png)](docs/screenshots/03-how-it-works.png) **03 How it works** | [![Request an offer](docs/screenshots/04-sell.png)](docs/screenshots/04-sell.png) **04 Request an offer** |
| [![About and FAQ](docs/screenshots/05-about-faq.png)](docs/screenshots/05-about-faq.png) **05 About + FAQ** | [![Privacy](docs/screenshots/06-privacy.png)](docs/screenshots/06-privacy.png) **06 Privacy** |
| [![Home in English](docs/screenshots/07-home-english.png)](docs/screenshots/07-home-english.png) **07 Home, English** | [![First screen and mobile](docs/screenshots/08-first-screen-and-mobile.png)](docs/screenshots/08-first-screen-and-mobile.png) **08 First screen, menu, sticky CTA** |

**10 Admin: leads overview**

[![Admin](docs/screenshots/10-admin.png)](docs/screenshots/10-admin.png)

**09 Lead form, step by step (desktop NL, mobile EN)**

[![Lead form](docs/screenshots/09-lead-form.png)](docs/screenshots/09-lead-form.png)

**Brand**

[![Brand](docs/screenshots/00-brand.png)](docs/screenshots/00-brand.png)

## Pages

| Page | NL | EN |
| --- | --- | --- |
| Home | `/nl` | `/en` |
| What we buy | `/nl/wat-we-kopen` | `/en/what-we-buy` |
| How it works | `/nl/werkwijze` | `/en/how-it-works` |
| Request an offer (form) | `/nl/verkopen` | `/en/sell` |
| About + FAQ | `/nl/over-ons` | `/en/about` |
| Privacy | `/nl/privacy` | `/en/privacy` |

## Stack

- **Next.js 16** (App Router, TypeScript), **Tailwind CSS 4**
- **Motion** (Framer Motion) for the hero; the rest uses CSS scroll-driven reveals
- **next-intl** for routing, translations and the language switch
- **Zod** schema shared by the form and the API
- **Prisma 7** with the `pg` driver adapter, on **Postgres (Supabase)** through the IPv4 pooler
- Optional lead e-mails via **Resend**
- **Vercel**, with functions pinned to `syd1` next to the database (`vercel.json`)

## Admin

`/admin` lists every lead with the owner's contact details, the property and their situation. You can search (name, e-mail, city, postcode, reference), filter by status, move a lead from *new* to *contacted*, *offer sent*, *closed* or *rejected*, delete it, and download the current view as CSV.

Sign-in uses one password from the `ADMIN_PASSWORD` environment variable. The browser only gets an HMAC of it in an httpOnly cookie scoped to `/admin`, and every action checks that cookie again on the server. The page is `noindex` and disallowed in `robots.txt`.

## How the lead form works

1. Each step is validated before moving on. Errors are translated and focus jumps to the first invalid field.
2. `POST /api/leads` validates again with the same schema, then:
   - quietly drops bots (honeypot field and a minimum fill time),
   - allows 5 inquiries per IP per 15 minutes (IP stored only as a salted hash),
   - stores the lead in `public.leads` with a reference such as `HB-7K2Q9F`,
   - e-mails the team after responding, if Resend is configured.
3. The owner sees a confirmation with the reference.

`public.leads` has row-level security on and no access for Supabase's public API roles, so personal data is only reachable through the server.

## Database

The schema is in [`prisma/schema.prisma`](./prisma/schema.prisma) (model `Lead`, mapped to the `leads` table). Migrations live in `prisma/migrations`: `0_init` creates the table and also adds what Prisma can't express in the schema (check constraints, row-level security, revoked grants); `1_lock_prisma_migrations` does the same lock-down for Prisma's own bookkeeping table.

The app connects through `DATABASE_URL` (transaction pooler, port 6543). Prisma CLI commands use `DIRECT_URL` (session pooler, port 5432), configured in [`prisma.config.ts`](./prisma.config.ts).

## Project structure

```
brand/                  Logo (SVG, PNG, ICO), colours and fonts
prisma/                 schema.prisma and migrations
docs/                   Screenshots and the hero video
messages/               nl.json and en.json: all copy lives here
public/images/          Photos (Unsplash, colour-graded)
src/
  app/
    [locale]/           Pages: home, what-we-buy, how-it-works, sell, about, privacy
    admin/              Lead overview, server actions and CSV export
    api/leads/          Lead endpoint
    sitemap.ts, robots.ts, manifest.ts, icon.svg
  components/
    brand/              Logo as a React component
    forms/              Multi-step lead form and field primitives
    layout/             Header, footer, sticky mobile CTA
    sections/           Page sections (home hero, process, FAQ, property types…)
    seo/                JSON-LD
    ui/                 Buttons, arrow, eyebrow labels
  i18n/                 next-intl routing, navigation and request config
  lib/                  Prisma client, lead schema and queries, SEO helpers, notifications
  generated/prisma/     Prisma client (generated, not committed)
  proxy.ts              Locale detection and redirects
```

## Running locally

```bash
npm install
cp .env.example .env.local   # fill in the database URLs
npm run db:migrate           # prisma migrate deploy: creates the leads table
npm run dev                  # http://localhost:3000
```

`npm install` also runs `prisma generate`. Other scripts: `npm run build`, `npm run lint`, `npm run typecheck`, `npm run format`, `npm run db:status`, `npm run db:studio`.

## Deploying

1. Import the repository in Vercel (or run `vercel deploy --prod`).
2. Set `DATABASE_URL` (Supabase pooler, port 6543), `NEXT_PUBLIC_SITE_URL` and `ADMIN_PASSWORD`. Add `RESEND_API_KEY` and `LEAD_NOTIFY_TO` for e-mails.
3. Use the pooler host (`aws-…pooler.supabase.com`), not `db.<ref>.supabase.co`: the direct host is IPv6-only and Vercel can't reach it.

## Credits

Photos from [Unsplash](https://unsplash.com): Pham Nhat, Spacejoy, Elena Joland, Zahotoo, Efe Kekikciler, Cherry Lin, Vincent Yap, Markus Luther, Salvo Media LLC, Sang Kwak, Kadir Celep and Agata Create. Fonts: Instrument Serif and Hanken Grotesk (SIL Open Font License).

Huurbaken is fictional. All contact details are test data.
