# Saffet Education — website

Next.js 16 (App Router) + TypeScript + Tailwind CSS 4.

## Running

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

## Data

The site takes universities and programmes from `../turkey_universities/sitconnect_turkey/<city>/`.
A script compacts them into `src/data/*.json` (42 universities, 5,203 programmes).
After refreshing the data with the scraper, run:

```bash
npm run data
```

## Languages

Russian, Azerbaijani and English: paths `/ru/...`, `/az/...`, `/en/...`.

- `/` redirects to the language chosen before (cookie `NEXT_LOCALE`), otherwise to the browser language, otherwise to Russian (`src/proxy.ts`).
- All texts live in `src/i18n/dictionaries/{ru,az,en}.ts`. The Russian dictionary defines the structure: if a key is missing in `az.ts` or `en.ts`, TypeScript reports an error.
- In server components: `const { t, locale, href } = await getI18n()`. `href("/programs")` gives `/az/programs`.
- New language: add its code to `src/i18n/config.ts` and a dictionary file.
- University and programme names stay in English, as in the source data.

## Structure

```
src/
  app/[lang]/                 all pages inside the language segment
    page.tsx                  home page
    programs/page.tsx         programme search (filters in the URL)
    programs/[id]/page.tsx    programme page
    universities/page.tsx     university list
    universities/[slug]/      university page
    apply/page.tsx            consultation request
  i18n/                       languages: config, dictionaries, getI18n()
  proxy.ts                    redirect to the right language
  components/                 header, footer, cards, forms
  lib/
    data.ts                   data loading and search
    format.ts                 formatting of prices, dates, durations
    site.ts                   phone, WhatsApp, email, menu
    leads.ts                  sends form requests to the Google Sheet
  data/                       generated JSON
scripts/build-data.mjs        builds src/data from the scraped files
```

## Form requests

Both forms (`/form` — ad landing page, `/apply` — consultation) are saved to a Google Sheet.
Setup and the Apps Script code: [`google-sheets/README.md`](google-sheets/README.md).
The keys are set in environment variables (`.env.local` locally, Environment Variables on Vercel); the template is `.env.example`.

## Things to update

- `src/lib/site.ts`: phone, WhatsApp number, email, social links.
- Logo: `src/components/logo.tsx`.
- Colours and fonts: tokens in `src/app/globals.css` (the `@theme` block).
- University cover photos: see [`UNIVERSITY-PHOTOS.md`](UNIVERSITY-PHOTOS.md).
