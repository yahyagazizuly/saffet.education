# Form requests in a Google Sheet

Both website forms write requests to one Google Sheet, each to its own tab:

| Form | Tab |
|---|---|
| `/form` — ad landing page questionnaire | **Анкеты (реклама)** ("Questionnaires (ads)") |
| `/apply` — consultation request | **Заявки с сайта** ("Website requests") |

The tab names, column headers and statuses are in Russian because the managers who work with the sheet read Russian. They are set in `leads.gs` and can be renamed there.

The site sends a request to its own server (`src/lib/leads.ts`), which passes it on to the sheet's script (`leads.gs`).
The script URL and the secret token are kept in environment variables, never in the code.

## Setup (once, ~5 minutes)

1. Create a Google Sheet (sheets.new) and name it, e.g. "Saffet — requests".
2. **Extensions → Apps Script**. Delete everything in `Code.gs` and paste the contents of `leads.gs`. Save (Cmd + S).
3. At the top, select the **`setup`** function → **Run**. Google asks for access to the sheet: "Review permissions" → your account → "Advanced" → "Go to project (unsafe)" → "Allow".
   The script creates and styles both tabs. The "Execution log" at the bottom shows a line `SHEETS_TOKEN=…` — copy the value.
4. **Deploy → New deployment** → type "Web app":
   - Execute as: **Me**
   - Who has access: **Anyone**

   "Deploy" → copy the **Web app URL** (it ends in `/exec`).
5. Put both values in:
   - **locally** — the file `website/.env.local` (template: `.env.example`), then restart `npm run dev`;
   - **on Vercel** — Project → Settings → Environment Variables: `SHEETS_WEBHOOK_URL` and `SHEETS_TOKEN`, then Redeploy.

## Daily use

- New requests appear at the bottom of the tab with the status **Новая** (New).
- The status is changed from a drop-down: Новая (New) → В работе (In progress) → Связались (Contacted) → Поступил (Enrolled) / Отказ (Declined); each has its own colour.
- The header filter is already on — you can show, for example, only new requests.
- The menu **Saffet → Оформить листы** ("Style sheets") reapplies the styling if something gets messed up. It does not touch the data.

## After changing `leads.gs`

Apps Script → **Deploy → Manage deployments** → pencil icon → Version: "New version" → "Deploy". The URL stays the same.
