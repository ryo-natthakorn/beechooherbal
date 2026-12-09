# CLAUDE.md — Bee Choo Herbal (Thailand) Website Rebuild

This file gives you (Claude Code) everything you need to know about this project.
Read this entire file before touching any code.

> This is the **second** Bee Choo migration. The first — beechooladies.com.sg — is
> done. This site is similar in spirit but has important differences (see §1). Do
> NOT copy assumptions from the Singapore site blindly.

---

## 1. What This Project Is

We are rebuilding **beechooherbal.com** — a herbal scalp and hair-loss treatment
clinic in Bangkok, Thailand (Bee Choo Herbal / Bee Choo Origin) — from WordPress
into Astro.

This is a **content and SEO site**, not a web app. No login, no accounts, no
complex logic — just pages, images, text, and contact/booking CTAs.

### Goals (in order of priority)
1. Keep or improve Google search rankings — SEO is the #1 priority
2. Make the site faster and easier to maintain via code
3. Preserve all existing pages, content, and conversion actions, in BOTH languages
4. Give the new site a modern, clean, and intuitive design

> Goal 4 applies to the **visual layer and UX** — look, layout, navigation feel —
> NOT to URLs, content, or SEO, which stay faithful to the existing site (goals 1
> and 3). In other words: same URLs and same copy, fresher presentation. This is
> how the Singapore homepage redesign was handled.

### How this site differs from beechooladies.com.sg — READ THIS
- **Bilingual (WPML).** English at `/` and Thai at `/th/`. This is the single
  biggest difference and the main SEO risk. Every page needs `hreflang` tags
  pairing it with its translated twin so Google does not treat EN/TH as duplicate
  content. The Singapore site was English-only; that playbook did not cover this.
- **NOT women-only.** This clinic serves everyone. Do NOT add women-only messaging.
- **Different conversion model.** CTAs are phone (`+66 02 072 6698`), Facebook,
  LINE (`lin.ee`), and TikTok — NOT Acuity Scheduling. There may be no scheduling
  embed at all. Confirm with Crispin before building any booking UI.
- **Service pages live at the root** (e.g. `/scalp-hair-loss-treatment-salon-clinic-in-bangkok/`),
  not under `/services/`. Blog is at `/category/blog/`.
- **Known bug on the existing site to FIX (not faithfully copy):** the homepage
  service *headings* link to the old `beechooladies.com.sg` service pages, while the
  "read more" buttons correctly link to `beechooherbal.com`. Point both to the
  correct beechooherbal.com pages on the new build.

---

## 2. Business Context

- **Brand:** Bee Choo Herbal / Bee Choo Origin (Bangkok). 18 outlets in Thailand as of the
  Nakhon Sawan opening (grand opening 2026-12-12) — see `src/data/locations.ts`; treat this
  count as live. Adding an outlet touches: `locations.ts`, the 3 counts in `home.ts`
  (`trust.p1` EN/TH + the stat), a post in `src/content/events/{en,th}/` + `EVENT_PAIRS`,
  and — outside the repo — the Google **My Maps** embed (`mid=1877_7x9CBuDCk-…`) and the
  `locations-banner-{en,th}.jpg` graphic, neither of which code can update.
- **Audience:** People in Thailand with hair loss, grey hair, oily/itchy scalp, dandruff,
  damaged hair, scalp infections, postpartum hair loss.
- **Key actions a visitor should take:** Call, message on Facebook, add on LINE, or
  visit a location.
- **Content manager post-launch:** Crispin (the boss) — confirm editing preference.
- **Booking/contact (CONFIRMED by Crispin):** reproduce the original's contact set
  faithfully — Call (`+66 02 072 6698`), Facebook, and LINE as the main buttons, plus
  the social links the original carries (YouTube, TikTok @beechooth). "All of them,
  exactly like the original." No online booking system to migrate. Same links/behaviour
  as the current site, just presented in the new (modernised) design.

---

## 3. Tech Stack

| Layer | Tool | Notes |
|---|---|---|
| Framework | Astro (static site generation) | Near-zero JS by default |
| i18n | Astro built-in i18n routing | `/` = English, `/th/` = Thai (URLs unchanged); Thai-first by design + hreflang |
| Styling | Tailwind CSS v4 | Via `@tailwindcss/vite` plugin — no `tailwind.config` file |
| Content | Astro Content Collections (Markdown) | Astro 5+ Content Layer API; per-language |
| Hosting | Cloudflare Pages | Auto-deploys from GitHub on every push; PR previews at `<branch>.beechooherbal.pages.dev`. Vercel detached 2026-12-09 — see §10 Hosting note |
| Version control | GitHub | New repo: `ryo-natthakorn/beechooherbal` |
| Booking/contact | CTA links (phone/FB/LINE) | Do NOT build custom booking logic |
| Images | Astro Image component | Never use raw `<img>` tags |

---

## 4. Commands

```bash
# Install dependencies
npm install

# Start development server (local preview)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type-check (Astro + TypeScript)
npm run astro check
```

---

## 5. Project Structure

```
beechooherbal/
├── CLAUDE.md                    ← You are here
├── astro.config.mjs             ← Astro config (incl. i18n: en + th)
├── package.json
├── redirects.json               ← OLD URL → NEW URL map (critical for SEO)
├── vercel.json                  ← Host-level wildcard redirects (if needed)
├── public/
│   └── images/                  ← Static images (logo, salon photos, awards, favicons)
└── src/
    ├── components/
    │   ├── Header.astro
    │   ├── Footer.astro
    │   ├── LanguageSwitcher.astro   ← EN ⇄ TH toggle
    │   └── SEOHead.astro            ← title, description, OG, canonical, HREFLANG
    ├── layouts/
    │   └── BaseLayout.astro     ← Wraps all pages; accepts title + description + lang
    ├── pages/
    │   ├── index.astro          → /            (English home)
    │   ├── about.astro          → /about
    │   ├── ... (English pages at root)
    │   └── th/                  → /th/...       (Thai mirror of every page)
    │       └── index.astro      → /th/
    ├── content/
    │   ├── treatments/          ← service/treatment pages (per language)
    │   └── blog/                ← blog posts (per language)
    ├── i18n/
    │   └── ui.ts                ← shared UI strings per language (nav labels, buttons)
    ├── content.config.ts        ← Content Collection schemas (Astro 5 — at src/ root)
    └── styles/
        └── global.css           ← @import "tailwindcss" + @theme brand tokens
```

> The exact i18n folder strategy (subfolder `th/` vs route config) is a Phase-2
> decision — see §10. Whatever we pick must keep the live URLs identical: English
> unprefixed at `/`, Thai at `/th/` (Path A — no URL flip; see §6).

---

## 6. Architecture & Conventions

### Page conventions
- Every page must export `title: string` and `description: string` as const variables,
  and declare its `lang` (`"en"` or `"th"`).
- Pass them to `<BaseLayout title={title} description={description} lang={lang}>`.
- `<BaseLayout>` passes them through to `<SEOHead>`.
- `<SEOHead>` renders `<title>`, `<meta name="description">`, Open Graph tags,
  canonical URL, **and `hreflang` alternate links** (see SEO rules).
- Site base URL is `https://beechooherbal.com`.
- Title format: `Page Name - Bee Choo Herbal` (match the existing site's pattern).

### Internationalisation (i18n) — the new core requirement
**Decision (Path A): Thai is the primary EXPERIENCE, but URLs do NOT change.**
Crispin confirmed "Thai as default language" — interpreted as a business intent
(Thai is primary / shown first), NOT a request to move Thai to the bare-root URL.
The live site serves English at `/` and Thai at `/th/`; we keep that exactly to
protect rankings. "Thai-first" is delivered through design emphasis, content
priority, `hreflang`, and a root language redirect — NOT by moving Thai to the root.

- **URLs stay as-is:** English unprefixed at `/`, Thai under `/th/`. No URL flip.
- **Astro config gotcha:** in `astro.config.mjs`, the unprefixed locale must remain
  English so `/about/` stays `/about/` (not `/en/about/`). Astro's `defaultLocale`
  setting only decides "which locale has no URL prefix" — keep that as English to
  preserve URLs. It is NOT a statement about which language is primary. The
  Thai-first *experience* is a design/content/hreflang/redirect concern, separate.
- **How Thai visitors reach Thai content (two mechanisms):**
  1. `hreflang` so Google serves the `/th/` URL directly to Thai-language searchers.
  2. A **root language redirect**: when a visitor with a Thai browser preference hits
     `/`, send them to `/th/`. This is what makes the site feel Thai-default to Thai
     humans without changing any URL.
  Implement the redirect carefully: base it on `Accept-Language`, never block crawlers
  (Googlebot crawls as English from the US, so it stays on `/` and sees the indexed
  English version), and keep `/` independently crawlable. With hreflang in place this
  is an SEO-acceptable pattern.
- Every page must know its translated counterpart's URL so `SEOHead` can emit the
  correct `hreflang` pair (see SEO rules). Keep a per-page mapping of EN ⇄ TH URLs.
- UI chrome (nav labels, button text, footer) comes from a shared strings file
  (`src/i18n/ui.ts`), not hard-coded per page.
- Do NOT machine-translate content. Use the existing site's Thai copy verbatim.

### Content Collections
Schemas live in `src/content.config.ts` using the Astro 5 Content Layer API with
`glob` loaders.
- **treatments** schema: `title`, `description`, `order` (number), `lang`, optional `image`
- **blog** schema: `title`, `description`, `pubDate` (Date), `lang`, optional `author`, `tags`
- Always validate new collection entries against the schema before adding content.

### Styling
- Tailwind CSS v4 — CSS-only config, no `tailwind.config` file.
- Brand colours/fonts defined with `@theme` tokens in `src/styles/global.css`.
- Mobile-first; then `md:` / `lg:` breakpoints.
- Avoid arbitrary values (`[#abc123]`) — add named tokens to `@theme` instead.
- Note: Thai text wraps and sizes differently from English — test both languages.

### Component conventions
- Prefer `.astro` components; use React/Vue only if client interactivity truly requires it.
- Keep components small and single-responsibility.

---

## 7. SEO Rules — DO NOT SKIP

The site has years of Google rankings in two languages. If we break these, the
business loses customers.

### URL rules
- Every old WordPress URL (EN and TH) must have a matching new page or a 301 redirect.
- Do not change URL slugs unless absolutely necessary.
- If a URL must change, add it to `redirects.json` immediately.
- Check `redirects.json` before deleting or renaming any page file.
- Wildcard/catch-all redirects (e.g. `/category/*`) do NOT work in `redirects.json`
  with static output — use host-level rules in `vercel.json` instead.

### hreflang — the bilingual must-have
Every page emits, in `<head>`, a set of alternate links pointing to itself and its
translation, e.g.:
```html
<link rel="alternate" hreflang="en" href="https://beechooherbal.com/about/" />
<link rel="alternate" hreflang="th" href="https://beechooherbal.com/th/about/" />
<link rel="alternate" hreflang="x-default" href="https://beechooherbal.com/about/" />
```
Get this wrong and Google may treat EN and TH as duplicate content. This is the
highest-risk new item on this project.

Under Path A (URLs unchanged), `hreflang` is ALSO the Thai-first routing mechanism:
correct tags let Google serve the `/th/` URL directly to Thai-language searchers, so
the business gets a Thai-first result in search without any root redirect. `x-default`
points at the English root as the fallback for visitors who match neither EN nor TH.

### Every page must have
```astro
---
const lang = "en"; // or "th"
const title = "Page Title";
const description = "150 characters max. Specific to this page.";
// canonical + hreflang are generated by SEOHead
---
<BaseLayout title={title} description={description} lang={lang}>
```

### Schema markup (JSON-LD)
- Homepage → `LocalBusiness` schema (note: multiple Thailand outlets — confirm how to represent)
- Treatment pages → `Service` schema
- FAQ page → `FAQPage` schema
- Use `<script type="application/ld+json">` tags.

### Images
- Always include `alt` text on every image.
- Always use the Astro `<Image>` component, never a raw `<img>` tag.
- Compress images before adding to `/public/images/`.
- Validate downloaded images' magic bytes (PNG `89 50 4E 47`, JPEG `FF D8 FF`,
  GIF `47 49 46`) — Cloudflare can return a 200 + homepage HTML instead of the image.

### Do NOT
- Remove any page that exists on the current site (in either language) without a redirect.
- Use client-side rendering for content Google needs to index.
- Add heavy JavaScript libraries unless absolutely necessary.

---

## 8. Content Guidelines

- **Tone:** Warm, trustworthy, professional — speaks to people worried about hair/scalp issues.
- **Languages:** English and Thai. Use the existing site's copy verbatim in each language.
  Do NOT machine-translate; do NOT invent claims about treatments or results.
- **No women-only messaging** — this clinic serves everyone (unlike the SG site).

---

## 9. What NOT to Build

- ❌ Custom booking/appointment system — use the existing contact/booking CTAs.
- ❌ User accounts or login
- ❌ Payment processing
- ❌ Anything that requires a database or server
- ❌ WordPress-style plugin logic
- ❌ Machine-translated content

---

## 10. Project Phases & To-Do

### Phase 0 — Confirm scope with Crispin (CONFIRMED — June 2026)
- [x] Migrate BOTH English and Thai? → **YES.** Thai is the primary language
      ("Thai as default"). Delivered via Path A — Thai-first experience, URLs unchanged
      (see §6 i18n).
- [x] Conversion actions / booking? → **All of them, exactly like the original:**
      Call + Facebook + LINE (+ YouTube, TikTok as on the current site). No online
      booking system to migrate. (see §2 Business Context)
- [x] Modernise the look? → **YES** — cleaner, modern design; same content, pages, and
      URLs. Homepage shown to Crispin first for sign-off before the rest (see Goal 4, §1).
- [x] Any pages to add, drop, or change? → **NO.** Treat the current site as the master
      copy and reproduce everything faithfully.

### Phase 1 — Inventory (both languages) — DONE (June 2026, see `inventory/`)
- [x] Pull full URL list from the sitemap (`/sitemap_index.xml`) → `inventory/old-urls.txt` (**92 URLs**)
- [x] Map every EN URL to its TH counterpart → `inventory/en-th-map.csv` (**19 pairs**; see caveat below)
- [x] Pull content via WP REST API → `inventory/rest-pages.json` (en=18, th=17).
      ⚠ CORRECTED 2026-07-14: `/wp/v2/posts` 500s only for **large page-1 collection queries**
      (`per_page=50`/`100&page=1`); posts fetch fine individually. Phase 4 blog migration
      CAN use REST — pull posts one at a time; no HTML scraping needed.
      ⚠⚠ **CORRECTED AGAIN 2026-08-24 — "all 54 posts fetch fine individually" is FALSE.**
      Post **1530** (`/suffering-from-alopecia-…/`) 500s on `posts/1530?_embed`, on
      `posts?include=1530`, on its HTML page, **and on any listing whose `_fields`
      includes `excerpt`** — the excerpt is what breaks. A listing without `excerpt`
      returns it fine, which is why the standard `LIST_FIELDS` still works. Its 2,900-word
      body was recovered from a frozen 2022 Wayback capture, committed at
      `inventory/wayback/1530-20220701072615.html` (the only surviving source — do not
      delete it) and cross-validated against the live listing's title and date.
      See `inventory/scripts/13-fetch-wayback.mjs`.
- [x] Capture SEO metadata (lang, hreflang, title, description, canonical) → `inventory/pages.json`
- [x] Note moving parts → `inventory/parity-report.md`. Re-run anytime: `node inventory/scripts/run-all.mjs`

**Key verified findings (full detail in `inventory/parity-report.md`):**
- ⚠ **The site is NOT translation-linked.** hreflang is self-referential, the WPML switcher
  sends every page to `/th/`, and REST has no translation fields. Only 2 real hreflang pairs
  exist. The 17 main EN↔TH pairs were matched **semantically** (by reading live titles) — the
  rebuild must CREATE the correct hreflang/translation links. This is the #1 SEO task.
- **49 EN / 43 TH pages.** 26 TH pages are blog/event posts sitting at the **root** (English URL
  space) with a misleading `<html lang=en-US>` — language is NOT reliable from path or lang attr.
- **Broken URLs to fix, not copy:** `/5-causes-of-hair-loss-…/` 301-loops to a `.jpg`;
  `/suffering-from-alopecia-…/` returns 500 (its content IS recoverable via single-post REST);
  a duplicate `…ประเวศ…-2567-2` post (title is actually Chatuchak). 11 root posts have
  `canonical` pointing at `/th/<slug>/` — CORRECTED 2026-07-14: those `/th/<slug>/` mirrors are
  **live 200 duplicates** (not 404s), i.e. the live site tells Google the `/th/` mirror is
  canonical for those posts. The Phase 4 redirect map must cover these mirror URLs even though
  they are not among the 92 sitemap URLs.

### Phase 2 — Foundation (trunk before branches) — DONE
> Ticked 2026-09-07. These had been stale for months: the site has been building and
> deploying since Phase 3. Verify against `git log`, not these boxes.
- [x] Scaffold Astro + Tailwind v4, set up Vercel deploy from GitHub
- [x] Decide i18n architecture (Astro i18n routing; keep URLs identical to WPML)
- [x] Build BaseLayout + SEOHead (with hreflang from day one) + LanguageSwitcher
- [x] Decide + TEST redirect strategy before relying on it — vercel.json, and the
      strategy is now genuinely TESTED, not just decided: `npm run url-check` against a
      real deploy, 586/586 passing (2026-09-07).

### Phase 3 — Core pages (each in EN + TH)
> Corrected 2026-08-22: the unchecked boxes below had gone stale — Home, the 7
> treatment pages, About, Team, Locations and Testimonials were all built and
> committed long before this list was last touched. Verify against `git log` and
> `src/pages/` before trusting any checkbox here.
- [x] Home
- [x] 7 treatment pages (hair loss, grey/white, oily, dandruff, damaged/dry, bacterial, postpartum)
- [x] About, Team, Locations
- [x] Privacy Policy — RESOLVED AS A REDIRECT, not a page. Ryo's call 2026-09-04 after
      being shown the trade-offs (Google reads a redirect to an unrelated page as a soft
      404, and a site running the Meta Pixel has a PDPA argument for having one).
      `/privacy-policy/` 301s to `/`. The original page text is captured in
      `inventory/rest-pages.json` and a built page also exists, unmerged, on
      `claude/new-site-launch-plan-d09dmi` if this is ever reversed.
- [x] Testimonials (shipped in `dd04800`; it IS the legacy
      `/reviews-and-testimonials-of-bee-choo-origin-treatment/` page)
- [x] Events & News (index + 33 event posts, EN + TH)
- [x] FAQ (+ "Herbal vs Hair Transplant")
- [x] Treatment Cost in Thailand
- [x] Products

### Phase 4 — Migration & SEO
- [x] Automate blog migration via REST API (per language) — **DONE.** Events: 18 EN /
      15 TH (`08-fetch-posts.mjs` + `09-generate-events.mjs`). Blog: 10 EN / 11 TH
      (`11-fetch-blog.mjs` + `12-generate-blog.mjs`, plus `13-fetch-wayback.mjs` for the
      one post REST cannot serve). Shared pipeline in `lib-posts.mjs`.
      The predicted `/category/blog/` SKIP group turned out **not** to be needed — the
      fetcher's events-term filter excludes those 20 posts structurally, so they generate
      no fragment to skip. Explained in `06-copy-parity.mjs` where a reader will look.
- [x] Build complete 301 redirect map — **DONE. `vercel.json` has 497 one-to-one rules**
      (`npm run redirects` regenerates the whole table; NEVER hand-edit vercel.json — the
      script rewrites the entire file and a hand-added rule dies on the next run).
      ⚠ Note: **`redirects.json` DOES NOT EXIST and never did** — §5 and §7 above are
      wrong about that. Astro's native `redirects` emits 200 + meta-refresh on this
      static adapter, so every rule lives in `vercel.json`. **Never a wildcard**:
      `/th/:slug` would destroy every real Thai page and `/category/*` would destroy
      `/category/blog/`. All 497 rules are one-to-one.
      Closed since: `/privacy-policy/` -> `/`; `/sitemap_index.xml` -> `/sitemap-index.xml`
      (Yoast's underscore URL is the one in Search Console); and 388 old
      `/wp-content/uploads/*` photo URLs -> the article that used each photo, sourced from
      the `byPost` provenance in `inventory/{blog,events,wayback}-images.json`.
      Deliberately still 404ing: ~1,161 WordPress thumbnail variants and ~157 originals the
      migration never copied — we do not have those files, and a 404 is the honest signal.
      ⚠ Destinations MUST be percent-encoded — see Phase 5 for the bug this caused.
- [x] Add schema markup to all pages — Service (7 treatment pages ×2), FAQPage (×2),
      NewsArticle/BlogPosting + BreadcrumbList (all 54 posts), and **Organization +
      17 HealthAndBeautyBusiness outlets on both homepages** (`OrganizationSchema.astro`,
      shipped `9df0954`). Pages with no JSON-LD: 20 -> 18.
      It reads `OUTLETS` from `locations.ts` live, so it publishes the coordinates
      corrected in `e0159f4`/`ff62e5a` — landing it any earlier would have published 8
      wrong branch locations to Google.
      No `streetAddress` by design: `area` is a reverse-geocoded hint, and structured data
      is a STRONGER claim than UI text, not a weaker one. Crispin-verified street
      addresses are the single biggest upgrade still available to this markup.
- [ ] Add tracking codes (confirm which: GTM / Meta Pixel / TikTok Pixel) in BaseLayout
      — **Meta Pixel DONE** (2026-09-04): `src/components/MetaPixel.astro`, ID
      `2303113449985210`, mounted once in BaseLayout so it covers all 92 pages in both
      languages. Gated on `import.meta.env.PROD`, so `astro dev` sends nothing; note
      Vercel PREVIEW deploys ARE production builds and DO fire. Verified in `dist/`
      (92/92 pages, inline not bundled, script in `<head>`, noscript beacon in `<body>`).
      Still to confirm after DNS cutover: Meta Pixel Helper on the live domain.
      **Still missing: GTM and TikTok Pixel** — no gtag/GTM/ttq anywhere; needs
      Crispin's IDs. Box stays unchecked until those land.
- [x] Re-runnable URL parity check (EN + TH): assert 200 or 301→200, print every 404.
      **DONE — `inventory/scripts/14-url-status-check.mjs`, `npm run url-check`.**
      Complements `06-copy-parity.mjs`: that one asks "is the COPY still there?" and never
      issues a request; this one asks "does the URL still ANSWER?" and never reads content.
      A page can pass one and fail the other, which is why both exist.
      Checks all 92 legacy sitemap URLs plus every `vercel.json` redirect source (586
      total), walks each redirect chain hop by hop, warns on chains longer than one hop,
      and exits non-zero so it can gate a deploy.
      ⚠ MUST run against a real Vercel deployment — `vercel.json` is host-level, so
      `astro preview` ignores it and every rule 404s. The script detects that signature and
      says so rather than looking like a broken site.
          BASE_URL=https://<deploy>.vercel.app npm run url-check

### Phase 5 — Launch behind a safety net
- [x] Deploy to Vercel preview; run parity check against preview — DONE 2026-09-07.
      **586/586 OK, 0 failing** (89 direct 200, 497 via 301) against
      `beechooherbal-git-main-ryo-panyee-wedding.vercel.app`. Every rule verified to
      return 301 specifically, not 302.
      ⚠ That first run found a REAL bug that had been invisible: 149 of 497 rules were
      broken, in an exact split — every rule with a non-ASCII destination failed, every
      ASCII one passed. Vercel does not accept raw UTF-8 in `destination`; it emits a
      mojibake Location header (ส -> `%C3%A0%C2%B8%C2%AA` instead of `%E0%B8%AA`) and the
      visitor lands on a 404. **63 of those predated this work** — the Thai post mirrors
      and category redirects had been broken since they were written, because nothing had
      ever exercised them. Fixed in `e6f947e` by percent-encoding destinations.
      The lesson: a redirect table that has never been run against a real host is an
      untested assumption, not a safety net.
- [x] Visual sign-off from Crispin BEFORE pointing DNS — confirmed by Ryo 2026-09-07.
- [x] DNS cutover — **DONE 2026-09-08, ~10:15 ICT.** `beechooherbal.com` now serves
      **Cloudflare Pages**, not Vercel (see the hosting note under Rollback).
      **588/588 OK, 0 failing** on the live domain.
      Site was down ~1 minute mid-switch (Cloudflare 522) while the Pages custom domain
      finished initialising; it recovered unaided. Expect that gap on any future move.
      ⚠ The first live parity run reported 144 failures that were NOT real — the checker's
      8-way concurrency against a freshly-initialised domain produced 522s. Every one
      returned 200 when fetched individually. Re-run before believing a bad result on a
      minutes-old deployment.
- [x] `www` — broke at cutover and was fixed the same hour. It had 301'd to the apex
      before; that redirect lived with the old setup and did not survive. The DNS record
      was fine (CNAME -> apex, proxied) but Pages only knew the apex hostname, so www
      returned 522. Fixed with a Cloudflare **Redirect Rule** (Rules -> Redirect Rules,
      "Redirect from WWW to root" template) rather than adding www as a second Pages
      custom domain — a 301 to one canonical host beats serving the same pages at two.
      Verified: path AND query string survive, so ad tracking parameters are intact.
- [x] Submit new sitemap to Google Search Console — done 2026-09-08,
      `https://beechooherbal.com/sitemap-index.xml`. NOTE: this is a **domain property**
      (`sc-domain:`), which rejects a bare path — it needs the full URL.
- [ ] Watch GSC crawl errors ~2 weeks. **Baseline at cutover: 2,685 search clicks/90d,
      100 pages indexed, 84 not indexed.** Indexed count holding near 100 or rising is
      healthy; a sustained drop is the signal to investigate. Day-to-day click noise is not.

#### Two bugs Search Console exposed that nothing else would have (2026-09-08)

**1. Every unmatched URL answered 200 with the HOMEPAGE.** No `404.html` existed, so
Cloudflare Pages fell back to the homepage — a soft 404 sitewide, the exact pattern this
project rejected when it declined to wildcard `/wp-content/uploads/*` to `/`. It arrived by
accident instead. Fixed by adding `src/pages/404.astro` (`ed7af16`); Astro emits
`dist/404.html` and Pages then returns a real 404. Verified it stays OUT of the sitemap.

**2. Search Console had `/sitemap.xml` registered, NOT `/sitemap_index.xml`.** The old
robots.txt advertised the underscore name, and this project had built its redirect around
that. GSC showed the truth: three successful submissions, all `/sitemap.xml` (2017-18, last
read 2026-09-06, 94 pages), plus a `/sitemaps.xml` failing since 2018. Astro emits neither.
Google's own sitemap URL would have broken on the first post-cutover crawl — silently, since
it would have hit the soft-404 homepage above. Both names now 301 to `/sitemap-index.xml`.

**The transferable lesson:** robots.txt says what a site ADVERTISES; Search Console says
what Google actually FETCHES. They disagreed here, and only the second one mattered. Open
the real console before assuming the config is the source of truth.

#### Cutover runbook (written 2026-09-07, after the preview passed 586/586)

**Before touching DNS — all four, in order:**
1. **Crispin's visual sign-off** on the preview. §12 requires it, and it is the only
   gate that cannot be re-done after the fact.
2. **Back up `wp-content/uploads` off the WordPress host.** ~157 original photos exist
   ONLY there — the migration copied 386 of ~543. Deleting WordPress destroys them
   permanently, and no redirect or backup here can recover them.
3. **Lower the DNS TTL** in Cloudflare (to ~300s) a day ahead, so a rollback takes
   minutes rather than hours.
4. **Confirm Vercel Deployment Protection is OFF for production.** It was on during
   testing (every request 302'd to a Vercel SSO login). Left on, Googlebot cannot crawl
   the site AT ALL — the worst possible launch state, and invisible unless checked.

**At cutover:**
5. Point `beechooherbal.com` at Vercel in Cloudflare. Keep the WordPress origin alive,
   not deleted, until the checks below pass — it is the rollback.

**Immediately after (minutes, not days):**
6. `BASE_URL=https://beechooherbal.com npm run url-check` — expect **586/586, 0 failing**.
   This is the same check the preview passed; a drop here means DNS/proxy trouble, not
   a code regression.
7. Confirm on the real domain: `/robots.txt` resolves, `/sitemap-index.xml` returns 200
   and lists 92 URLs, and `/sitemap_index.xml` (Yoast's underscore) 301s to it.
8. Load the homepage with the **Meta Pixel Helper** extension and confirm pixel
   `2303113449985210` fires one PageView. This is the FIRST point at which that can be
   confirmed on the real domain.

**Within 24h:**
9. Google Search Console → submit `https://beechooherbal.com/sitemap-index.xml`.
   The old `/sitemap_index.xml` entry can stay; it 301s.
10. Paste the homepage into Google's Rich Results Test and confirm the Organization +
    17-outlet markup validates with zero errors.

**Then watch ~2 weeks:** GSC Coverage and Crawl Stats. Expect a temporary ranking wobble
as Google re-crawls; a sustained drop in *indexed pages* is the signal to investigate,
not day-to-day position noise.

**Rollback — the exact record.** Cutover replaces the apex record, so the old value is no
longer visible anywhere in the Cloudflare UI. Captured 2026-09-08 from the confirmation
screen, immediately before it was overwritten:

| | Type | Name | Content |
|---|---|---|---|
| BEFORE (WordPress origin) | `A` | `@` | `159.223.50.208` |
| AFTER (Cloudflare Pages) | `CNAME` | `@` | `beechooherbal.pages.dev` |

To roll back: delete the CNAME and recreate the A record with `159.223.50.208`. Nothing in
this repo changes — which is why the runbook says do not delete or disable WordPress. That
IP is only useful while the WordPress host is still running.

**Hosting note (2026-09-08):** the site moved to **Cloudflare Pages**, not Vercel. Vercel's
Hobby plan forbids commercial use and this is a commercial site; Cloudflare Pages has no
such restriction and the site sits far inside the free tier (930 files vs 20,000; 497
redirects vs 2,000). `npm run redirects` emits BOTH `vercel.json` and `public/_redirects`
from one rule table, so Vercel stays a working fallback and switching hosts is a DNS change
rather than a migration.

**Vercel detached from GitHub (2026-12-09, Ryo's call).** Both hosts were building every push
and both bots commented on every PR, so every push sent two emails for the same preview.
The Vercel project was DISCONNECTED from Git, not deleted. Consequences:
- **Review previews on Cloudflare**: `https://<branch-name>.beechooherbal.pages.dev` (the
  Cloudflare bot comments the link on each PR). Do not send `*.vercel.app` links for review —
  they no longer update.
- The Vercel fallback is now a **stale** deploy. To use it: reconnect Git in the Vercel project
  (Settings -> Git), let it build `main`, THEN change DNS. `vercel.json` is still generated by
  `npm run redirects`, so the redirect table stays ready.
- `npm run url-check` works against any host: `BASE_URL=https://<branch>.beechooherbal.pages.dev`.

---

## 11. Known URL Inventory (starting point — verify against sitemap)

English (root):
- `/` — Home
- `/scalp-hair-loss-treatment-salon-clinic-in-bangkok/` — Hair Loss
- `/reverse-premature-grey-white-hair-by-herbal-treatment/` — Grey/White Hair
- `/herbal-treatment-to-get-rid-of-oily-scalp-hair/` — Oily Scalp
- `/cure-dandruff-hair-with-herbal-treatment/` — Dandruff
- `/repair-chemically-damaged-dry-hair-with-herbal-treatment/` — Damaged/Dry Hair
- `/herbal-treatment-cure-for-bacteria-infection-alopecia-areata-and-other-hair-diseases/` — Bacterial Infection
- `/postpartum-hair-loss-treatment-in-thailand/` — Postpartum
- `/locations/`
- `/about/`
- `/team/`
- `/privacy-policy/`
- `/reviews-and-testimonials-of-bee-choo-origin-treatment/` — Testimonials
- `/frequently-asked-questions/` — FAQ
- `/hair-transplant-vs-stem-cell-vs-keratin-treatment-vs-natural-herbal-treatment/`
- `/category/blog/` — Blog index (+ individual posts)
- `/bee-choo-hair-care-products/` — Products
- `/events-news-release/` — Events & News

Thai: **does NOT simply mirror the English paths under `/th/`.** Verified from the
live site during Phase 1 inventory:
- Thai home is at `/th/home/` (not `/th/`); English home is the bare `/`.
- Thai pages use **fully translated Thai slugs** (percent-encoded), e.g. oily scalp =
  `/th/วิธีแก้หนังศีรษะมัน/`, FAQ = `/th/คำถามที่พบบ่อย/`. You CANNOT derive a Thai
  URL from its English one.
- Some Thai content lives at the **root**, not under `/th/` (e.g. Thai blog posts).
  Language is therefore NOT reliable from the path alone.
- Consequence: we need an explicit per-page **EN↔TH URL map** → `inventory/en-th-map.csv`.
  ⚠ **Correction from the Phase 1 batch:** the live `hreflang` is NOT a usable source — it is
  self-referential (each page only links to itself) and the WPML switcher points every page to
  `/th/`, so the site contains **no machine-readable EN↔TH pairing**. The 17 main pairs in the
  map were therefore matched **semantically from the live titles** (only 2 real hreflang pairs
  exist, for the blog category + author archive). Astro routing must emit each Thai page at its
  real translated slug (not a `/th/`-prefixed English slug) AND emit correct hreflang from day one.
  Verified counts: 92 URLs, 49 EN / 43 TH, 19 mapped pairs, 30 orphan EN / 26 orphan TH.

---

## 12. Key Contact

- **Crispin W. Francis** — Boss, project owner, content maintainer
- Confirm with Crispin before: changing URLs, removing pages, the booking/contact
  decision, and DNS cutover.

---

*Created: June 2026 — adapted from the beechooladies.com.sg CLAUDE.md*
