# North Workshop — Cairo

One-page business site with a quote form for **North Workshop**, a joinery &
fabrication studio in Cairo. Light Scandinavian design, animation-rich,
available in **English, Russian, Uzbek and Arabic (RTL)**. Content is based on
the public Telegram channel
[@northworkshopcairo](https://t.me/northworkshopcairo).

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** for styling, with a small custom design system in `src/app/globals.css`
- **GSAP 3** (SplitText hero intro, ScrollTrigger pinned horizontal process scene)
- **Motion** (`motion/react`) for reveals, filters, modals, cursor and micro-interactions
- **Lenis** smooth scrolling (wired into GSAP's ticker)
- **three.js** — lazy-loaded wireframe desk accent in the contact section
- **Zod** shared validation for the contact form

## Getting started

```bash
pnpm install
cp .env.example .env.local   # optional for local development — see “Telegram bot” below
pnpm dev
```

Open http://localhost:3000 — you will be redirected to one of the locale
routes. In production set `NEXT_PUBLIC_SITE_URL` to the final domain.

```bash
pnpm build      # production build (prerenders all four locales)
pnpm start      # serve the production build
pnpm typecheck  # tsc --noEmit
pnpm lint       # eslint
```

## Languages & routing

| Language | Route  | `lang` | Text direction |
| -------- | ------ | ------ | -------------- |
| English  | `/en`  | `en`   | LTR (default)  |
| Russian  | `/ru`  | `ru`   | LTR            |
| Uzbek    | `/uz`  | `uz`   | LTR            |
| Arabic   | `/ar`  | `ar`   | **RTL**        |

- Each locale is statically generated from `src/app/[locale]/page.tsx`; every
  section, the portfolio (17 pieces), form options, validation messages and the
  JSON-LD block are localised.
- `src/proxy.ts` redirects non-locale paths (`/`, `/work`, …) to the best
  locale: the `NEXT_LOCALE` cookie first, then the browser's
  `Accept-Language`, then English. The chosen locale is stored in the
  `NEXT_LOCALE` cookie for a year; the header language picker and the mobile
  menu language chips update it.
- Layouts use CSS logical properties (`ps`/`pe`/`ms`/`me`, `start`/`end`) and
  `dir`-aware icons/animations, so the Arabic version mirrors end to end:
  header, hero comparison slider, horizontal process track, materials tabs,
  project modal, form fields and footer.
- Fonts are loaded per script: Instrument Serif + Manrope + JetBrains Mono for
  Latin/Uzbek, Cormorant Garamond for Russian display type, Noto Naskh Arabic +
  IBM Plex Sans Arabic for Arabic.

### Editing copy

- `src/content/site.ts` — language-independent facts (brand, Telegram handle, coordinates, section ids)
- `src/content/form-options.ts` — canonical option values shared by the form and the API
- `src/content/locales.ts` — supported locales, labels, `hreflang`, Open Graph locales, direction
- `src/content/dictionaries/{en,ru,uz,ar}.ts` — all interface copy; `en.ts` defines the `Dictionary` type
- `src/content/projects/{en,ru,uz,ar}.ts` — translated portfolio pieces (same slugs and categories across locales)

Add a key to `en.ts` first, then to the other three dictionaries — TypeScript
will flag anything missing. Template strings such as `{shown}` / `{total}` are
filled with `fillTemplate` from `src/lib/utils.ts`.

## SEO

- **Metadata** (`src/app/[locale]/layout.tsx`): localised title, description,
  canonical URL, `hreflang` alternates for all four locales plus `x-default`,
  Open Graph (`og:locale` + `og:locale:alternate`), Twitter card and robots
  directives. Each locale gets its own `lang`/`dir` on `<html>`.
- **Structured data** (`src/app/[locale]/page.tsx`): JSON-LD for
  `LocalBusiness` (Cairo, `makesOffer` for the four services), `WebSite` and
  `FAQPage`, all localised. No address, phone or opening hours are invented.
- **`/sitemap.xml`** (`src/app/sitemap.ts`): one entry per locale with
  `xhtml:link` alternates (including `x-default`) and `lastModified`.
- **`/robots.txt`** (`src/app/robots.ts`): allows the site, disallows `/api/`,
  points to the sitemap and host.
- **`/icon.png`** (and `apple-icon.png`, generated from the `@northworkshopcairo`
  channel logo), semantic landmarks (`header`, `nav`, `main`, `footer`),
  one `h1` per page, a skip link, labelled controls and a localised 404 page
  (`src/app/global-not-found.tsx`).
- **Set `NEXT_PUBLIC_SITE_URL`** (e.g. `https://northworkshop.eg`) in production.
  Canonical URLs, hreflang, Open Graph, JSON-LD `url`, the sitemap and robots
  all derive from it (`src/lib/site-url.ts`). If it is not set they fall back
  to `http://localhost:3000`.

Do not add `hreflang` links pointing at untranslated pages: every locale here
is fully translated. When a real domain is live, submit
`https://your-domain/sitemap.xml` in Google Search Console.

## The quote form & Telegram bot

The form lives in `src/components/ContactForm.tsx` and posts to
`src/app/api/contact/route.ts`. The route validates the request with Zod,
applies a small in-memory rate limit and sends the lead to Telegram. Field
names and option values stay in canonical English (`Desk / workspace`,
`5,000 – 15,000 EGP`, …) while the visitor sees localised labels; the Telegram
message uses the same readable values.

### 1. Create the bot

1. Open [@BotFather](https://t.me/BotFather) in Telegram → `/newbot` → follow the prompts.
2. Copy the **HTTP API token** (looks like `123456789:AA...`).

### 2. Find your chat id

1. Put the token in `.env.local`:
   ```bash
   TELEGRAM_BOT_TOKEN=123456789:AA...
   ```
2. Open your new bot in Telegram and send it any message (e.g. `hi`).
3. Run:
   ```bash
   pnpm telegram:chat-id
   ```
   It prints the chat ids of everyone who recently messaged the bot. For a
   private chat with yourself, use your own numeric id. For a group or channel,
   add the bot to it (as admin for channels), send a message there, then use the
   `-100…` id. Alternatively message [@userinfobot](https://t.me/userinfobot)
   to get your personal id.

### 3. Configure `.env.local`

```bash
TELEGRAM_BOT_TOKEN=123456789:AA...
TELEGRAM_CHAT_ID=123456789
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

Restart `pnpm dev` after changing env variables. **Do not commit `.env.local`.**

### Demo mode (no bot yet)

Without real credentials the form still works end to end: `/api/contact`
validates the lead, prints it to the server console as
`[telegram:demo] Bot credentials are not configured — lead logged instead of sent`
and returns success. In development the success screen also shows a small
“Demo mode” note so it is obvious the lead was logged rather than delivered.

### How sending works

`src/lib/telegram.ts` formats the lead as an HTML message (name, contact,
project type, budget, message, Cairo timestamp) and calls:

```
POST https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/sendMessage
{ chat_id, text, parse_mode: "HTML", disable_web_page_preview: true }
```

If Telegram returns an error, the API responds with `502` and the form shows a
localised error message plus the `@northworkshopcairo` fallback. Validation
errors (`422`) are returned as canonical field keys and translated in the
browser. The route also includes a hidden honeypot field (`company`) and a
best-effort rate limit (5 requests / 10 minutes / IP) — for heavy traffic, swap
`src/lib/rate-limit.ts` for a shared store such as Upstash Redis.

> `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are server-only. Never prefix them
> with `NEXT_PUBLIC_`.

## Project structure

```
src/
  proxy.ts                 locale redirect (cookie → Accept-Language → en)
  app/
    [locale]/layout.tsx    fonts, localised metadata, hreflang, OG, providers
    [locale]/page.tsx      page assembly + localised JSON-LD
    api/contact/route.ts   POST endpoint → validation → Telegram
    global-not-found.tsx   localised 404
    sitemap.ts / robots.ts SEO routes
    globals.css            design tokens, base styles, textures, RTL/Arabic rules
    icon.png / apple-icon.png  favicon + touch icon (channel emblem)
  components/
    LocaleProvider.tsx     locale, dictionary and direction context
    Preloader.tsx          first-visit counter curtain
    SmoothScroll.tsx       Lenis + GSAP ticker + anchor handling
    CustomCursor.tsx       desktop cursor with “Drag” / “View” labels (light on dark sections)
    Header.tsx             sticky nav, language picker, scroll-spy, reading progress, mobile menu
    Hero.tsx               SplitText headline intro
    BlueprintCompare.tsx   draggable blueprint ↔ photo comparison (mirrored in RTL)
    Marquee / About / Services / Work (+ case modal) / Process /
    Materials / Faq / Contact / ContactForm / BlueprintDesk / Footer
    NorthMark.tsx / RotatingBadge.tsx / icons.tsx / ui/SectionTag.tsx
  content/                 localised copy & project data (see “Editing copy”)
  lib/                     validation, telegram, rate limit, scroll, site URL, utils
public/
  images/                  photos, blueprint, process visuals, logo-mark.png (channel emblem)
  og.jpg                   1200×630 social preview
```

## Deploying (Vercel)

1. Push the folder to a Git repository and import it in Vercel (framework preset: Next.js).
2. Add environment variables in **Project → Settings → Environment Variables**:
   `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `NEXT_PUBLIC_SITE_URL`.
3. Deploy. `NEXT_PUBLIC_SITE_URL` is used for canonical URLs, hreflang
   alternates, Open Graph, JSON-LD, `sitemap.xml` and `robots.txt`, so set it
   to the final domain (e.g. `https://northworkshop.eg`).

Once the real domain is known, update it in `.env.local` / Vercel as well.

## Research notes

`_scrape/` contains the scripts and raw data used to collect public posts and
photos from `t.me/s/northworkshopcairo` (88 posts, 194 images). It is ignored by
Git and is not part of the built site — keep it if you plan to refresh the
portfolio later, or delete it freely.
