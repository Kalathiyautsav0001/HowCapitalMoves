# How Capital Moves

A sober, read-only editorial finance publication — cash-flow breakdowns in **$ USD and ₹ INR**.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS · Sanity Studio (embedded at `/studio`) · `next-themes` · `next/font` (Lora + Inter)

The public site has **no** login, sign-up, subscribe pop-ups or admin links. Publishing happens privately in `/studio`, which visitors are never linked to and search engines are told to ignore.

---

## How it handles traffic

| Layer | What happens |
|---|---|
| Build | `/`, every `/blog/[slug]`, `/search-index.json`, `/feed.xml`, `/sitemap.xml` are pre-rendered (SSG). |
| Edge | Vercel serves those as cached static HTML from its CDN. Page loads never touch Sanity. |
| ISR safety net | Pages refresh at most every 5 minutes (`revalidate = 300`). This is also how scheduled blogs go live by themselves. |
| On-demand ISR | When you publish in the Studio, a signed Sanity webhook calls `/api/revalidate` → `revalidatePath()` purges just the affected pages. The new article is live within seconds. |
| New slugs | `dynamicParams = true`: an article published after the last build renders on its first request, then is cached like the others. |
| Search | Client-side over a static JSON index, fetched lazily the first time someone opens search. |

## Project structure

```
app/
  layout.tsx                  Root: fonts, theme provider, metadata
  globals.css                 Theme tokens (light paper / dark navy) + base styles
  (site)/                     Public site (header + footer)
    layout.tsx
    page.tsx                  Homepage: lead story + 4 latest + filterable 3-col grid
    about/, disclaimer/, privacy/   Static publication pages
    not-found.tsx
    blog/[slug]/page.tsx      Article: 720px reading column, YouTube, rich blocks, 3 related
  studio/[[...tool]]/         Private embedded Sanity Studio (no site chrome)
  api/revalidate/route.ts     Signed Sanity webhook → On-Demand ISR
  api/draft-mode/             Turns editor preview on and off
  search-index.json/route.ts  Static search index
  feed.xml/route.ts           RSS
  sitemap.ts, robots.ts, icon.svg
components/
  Header.tsx                  Edition top bar + sticky masthead
  CategoryNav.tsx, MobileMenu.tsx
  Footer.tsx, Logo.tsx, StaticPage.tsx, ui/SocialIcon.tsx
  SearchModal.tsx             ⌘K / Ctrl+K / "/" search
  ThemeProvider.tsx, ThemeToggle.tsx
  HomeFeed.tsx                Client-side pillar filter + inline text filter
  ArticleCard.tsx             lead | compact | grid variants
  PortableBody.tsx            Portable Text renderer
  YouTubeEmbed.tsx            Click-to-load player (keeps pages light)
  blocks/DualCurrencyMetric.tsx, DataPillars.tsx, CashFlowBreakdown.tsx (SVG Sankey)
  ui/MetricPill.tsx, ui/PostMeta.tsx
lib/
  posts.ts                    The one data layer: Sanity if configured, else sample posts
  mock-posts.ts               4 sample articles (Visa, Amazon, Apple, TCS)
  settings.ts                 Website settings from Sanity, else site.ts
  seo.ts                      Meta tags, social cards and JSON-LD
  post-status.ts              Draft / scheduled / published / archived rules
  pillars.ts, search.ts, format.ts, site.ts, types.ts
sanity/
  env.ts, lib/client.ts, lib/queries.ts, lib/image.ts
  schemaTypes/                post, author, siteSettings, seo, and the article blocks
  paste/                      Turns pasted tables and images into real blocks
  studio/Dashboard.tsx        Admin dashboard (counts, recent blogs)
  studio/documentActions.tsx  Archive / Restore, Schedule label, status badges
scripts/
  run.mjs                     Starts next/sanity so they also trust Windows certificates
  export-samples.mjs          Turns the built-in articles into an import file
tests/                        Publishing rules, pasting and links (`npm test`)
sanity.config.tsx              Studio config (basePath /studio)
sanity.cli.ts
proxy.ts                      Optional Basic Auth in front of /studio
next.config.mjs, tailwind.config.ts, postcss.config.mjs, tsconfig.json
```

## 1 · Run locally (works with no CMS)

Requires Node 22.22.2+ or Node 24.15+ (Sanity Studio's dependencies ask for these; older Node 22 builds work but print engine warnings).

```powershell
npm install
```

```powershell
npm run dev
```

Open http://localhost:3000. With no Sanity project set, the site renders the 4 sample articles in `lib/mock-posts.ts`.

Production build check:

```powershell
npm run build
```

```powershell
npm start
```

## 2 · Connect Sanity (daily publishing)

1. Create a free project: https://www.sanity.io/manage → **Create project** → dataset `production`.
   Or from the terminal:

   ```powershell
   npx sanity@latest init --env .env.local --create-project "How Capital Moves" --dataset production
   ```

2. Copy the env template and fill in the project ID:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   ```
   NEXT_PUBLIC_SANITY_PROJECT_ID=abc123de
   NEXT_PUBLIC_SANITY_DATASET=production
   ```

3. In sanity.io/manage → **API → CORS origins**, add `http://localhost:3000` and your production URL (`https://howcapitalmoves.vercel.app`), each with **Allow credentials** ticked.

4. Restart `npm run dev` and open http://localhost:3000/studio. Sign in with the Sanity account that owns the project.

5. Copy the 4 built-in articles and website settings into Sanity. URLs stay the same, and nothing that already exists is overwritten. Sign in first:

   ```powershell
   npx sanity login
   ```

   ```powershell
   npm run content:import
   ```

   Do this before going live: once a project ID is set, the site reads **only** from Sanity.

6. For **Preview**, create a token under sanity.io/manage → **API → Tokens** with the **Viewer** role, and put it in `.env.local` as `SANITY_API_READ_TOKEN`. It is a secret: never share it or commit it.

If `npx sanity login` fails with a certificate error, your antivirus is inspecting HTTPS. Use `node scripts/run.mjs sanity login` instead.

### Who can reach `/studio`

- The URL is never linked from the public site, is `Disallow`ed in `robots.txt` and sends `X-Robots-Tag: noindex`.
- Sanity login: only accounts you invite under **sanity.io/manage → Members** can see or edit content. Everyone else gets a login screen and can do nothing.
- Optional second lock: set `STUDIO_BASIC_AUTH=username:password` and `proxy.ts` asks for a browser password before the Studio loads.

### The admin area

| Tab | Use |
|---|---|
| Dashboard | Counts by status, recently updated and published, **Create new blog** |
| Blogs | All blogs, featured, archived, each section, authors, **Website & SEO settings** |
| Preview | Drafts shown on the real website design |
| Media | Every uploaded image |

### Publishing a blog

**Create new blog** → fill in the tabs → **Publish**. Drafts save by themselves as you type.

| Tab | Fields |
|---|---|
| Essentials | Title, slug (click **Generate**), published at, section, tags, author |
| Homepage card | Featured image and alt text, feature on homepage, key metric badge (`$10B / ₹84,000 Cr`), read time (blank = automatic), excerpt, YouTube link |
| Article | Text, headings, lists, quotes, links, images, tables, code, separators, Dual-Currency Metric, Cash-Flow / Sankey, The 5 Data Pillars |
| SEO | All optional. Blank fields use the title, excerpt and featured image |

| To… | Do this |
|---|---|
| Schedule | Set **Published at** to a future time. The button changes to **Schedule**. |
| Hide, but keep | Menu next to Publish → **Archive**. **Restore from archive** brings it back. |
| Take offline to rewrite | Menu → **Unpublish**. It becomes a draft. |
| Remove for good | Menu → **Delete** |

**Pasting from a document or chat:** headings, bold, lists, links and tables come through. The first table row is the header; tick **Last row is a total** inside the table for a bold last row. Table cells hold plain text only. Images upload by themselves when the browser can read them. If one cannot be read, a warning appears and an empty image with its alt text stays in place: open it and upload the file. Readers never see empty images. Plain web addresses become links on the website.

In a Cash-Flow block, each line's **Bar size** sets its width in the auto-drawn Sankey. Upload a **Sankey chart image** to show your own chart instead.

The four sections are fixed in `lib/pillars.ts`, because menus, URLs and page designs depend on them. Use tags for anything narrower.

**Privacy of scheduled and archived blogs:** the website never shows them. But in a *public* Sanity dataset (the free plan's type) a technical person who queries Sanity directly can read them. Drafts are never readable. Keep anything confidential as a draft.

## 3 · Deploy to Vercel with On-Demand ISR

1. Push to GitHub:

   ```powershell
   git init
   ```

   ```powershell
   git add -A
   ```

   ```powershell
   git commit -m "How Capital Moves: initial site"
   ```

   ```powershell
   gh repo create howcapitalmoves --private --source . --push
   ```

2. Import the repo at https://vercel.com/new (Framework: Next.js, settings left at their defaults). Or use the CLI:

   ```powershell
   npx vercel@latest link
   ```

3. Add environment variables (Vercel → Project → Settings → Environment Variables, or CLI):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SANITY_PROJECT_ID` | your project ID |
   | `NEXT_PUBLIC_SANITY_DATASET` | `production` |
   | `NEXT_PUBLIC_SITE_URL` | `https://howcapitalmoves.vercel.app` |
   | `SANITY_REVALIDATE_SECRET` | a long random string (below) |
   | `SANITY_API_READ_TOKEN` | Viewer token, for Preview |
   | `STUDIO_BASIC_AUTH` | optional, `user:password` |

   Generate a secret:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Deploy:

   ```powershell
   npx vercel@latest --prod
   ```

   (After this, every push to `main` deploys automatically.)

5. Add your domain under Vercel → Domains, and add it to Sanity **CORS origins** with credentials.

### Sanity webhook (makes publishing instant)

sanity.io/manage → your project → **API → Webhooks → Create webhook**:

| Setting | Value |
|---|---|
| Name | `Vercel revalidate` |
| URL | `https://howcapitalmoves.vercel.app/api/revalidate` |
| Dataset | `production` |
| Trigger on | Create, Update, Delete |
| Filter | `_type in ["post", "author", "siteSettings"]` |
| Projection | `{_type, "slug": slug.current}` |
| HTTP method | `POST` |
| Secret | the same value as `SANITY_REVALIDATE_SECRET` |
| API version | `v2025-02-19` or later |

Test it: publish a small edit, then open **Webhooks → Attempts log**. You should see `200 {"revalidated":true,...}` and the change on the live site within seconds.

## Design tokens

| Token | Light | Dark |
|---|---|---|
| Page | `#F7F5F0` | `#0B132B` |
| Card | `#FFFFFF` | `#131E3A` |
| Border | `#E5E2DC` | `#1F2E54` |
| Ink | `#141414` | `#F4F6FA` |
| Gain (fills) | `#00C805` | `#00C805` |
| Loss (fills) | `#FF3B30` | `#FF3B30` |

`#00C805` and `#FF3B30` are used as given for fills, bars, dots and the active filter pill. On the light paper background they are too pale to read as small text, so text uses darker shades of the same hues (`gain-ink` / `loss-ink` in `globals.css`). Dark mode uses the brand values directly.

Headlines use **Lora** and everything else **Inter**, with `tabular-nums` set on the body so $ and ₹ columns line up.

## About the sample articles

The four sample articles use rounded figures from FY2024 public filings (Visa, Amazon, Apple, TCS), converted at ₹84/$ unless noted. The TCS geography split is approximate. Check the numbers before you republish any of them as your own.
