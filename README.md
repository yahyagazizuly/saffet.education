# Saffet Education — project handover

Everything produced for Saffet Education in one place: the website, marketing materials, the report, QR codes, promo videos and the data on Turkish universities.

## What is where

| Folder | Contents |
|---|---|
| [`content/report/`](content/report) | **Report**: `Отчёт.pdf` (Russian) and `Rapor.pdf` (Turkish) |
| [`content/`](content) | One-month content plan (`Контент-план на месяц.pdf` in Russian, `Aylık İçerik Planı.pdf` in Turkish), post ideas (`ideas/`), HTML sources and build scripts in `build/` |
| [`print/`](print) | Print materials: questionnaire (`Анкета-для-печати.pdf`), poster with the questionnaire QR (`Постер-анкета-QR.pdf`), poster with the website QR (`Постер-сайт-QR.pdf`) |
| [`print/qr-codes/`](print/qr-codes) | **QR codes** as PNG: to the website (`saffet-education.png`) and to the questionnaire (`form-ru.png`); SVG versions are in `print/build/` |
| [`video/out/`](video/out) | Finished promo videos: `saffet-promo-ru.mp4`, `saffet-promo-tr.mp4`, `saffet-promo-tr-v2.mp4` |
| [`video/`](video) | Video sources (Remotion): `src/`, `public/`, page-capture scripts |
| [`screenshots/`](screenshots) | Website screenshots (PNG and JPG) |
| [`website/`](website) | The website (Next.js). See [`website/README.md`](website/README.md) |
| [`website/google-sheets/`](website/google-sheets) | Code that saves form requests to a Google Sheet (`leads.gs`) and setup guide |
| [`turkey_universities/`](turkey_universities) | Scrapers and collected data on universities and programmes (Istanbul, Ankara, Izmir, Antalya, Trabzon + official websites of 5 universities) |

The report, content plan and print materials are written for the audience in Russian and Turkish, so those files keep their original names and language.

## Keys and access — not included

This repository contains **no secret values**. The file `website/.env.local` was deliberately left out.
The new owner connects their own Google Sheet in about 5 minutes:

1. Create a Google Sheet → **Extensions → Apps Script** → paste the code from [`website/google-sheets/leads.gs`](website/google-sheets/leads.gs).
2. Run the `setup` function — the execution log prints your own `SHEETS_TOKEN=…`.
3. Deploy it as a web app (execute as "Me", access "Anyone") → copy the URL ending in `/exec`.
4. Copy `website/.env.example` to `website/.env.local` and fill in `SHEETS_WEBHOOK_URL` and `SHEETS_TOKEN` (on Vercel: Project → Settings → Environment Variables).

Full guide: [`website/google-sheets/README.md`](website/google-sheets/README.md).

Handed over separately (not in this repository): access to the Vercel hosting, the domain and the Google account that owns the requests sheet.

## Running locally

```bash
cd website && npm install && npm run dev     # website at http://localhost:3000
cd video && npm install && npm run dev       # video editor (Remotion Studio)
```

## Branches

- `main` — the website only; Vercel deploys the live site from it. Do not merge `handover` into `main`: the extra folders would break the website build.
- `handover` — this full archive.
