# Universities in Türkiye — data

```
turkey_universities/
├── sitconnect_turkey/   data from sitconnect.net (42 universities, 5 cities, 5,203 programmes)
└── official_sites/      data from the official websites of 5 universities (refreshed by a script)
```

## 1. sitconnect_turkey

- `istanbul/`, `ankara/`, `izmir/`, `antalya/`, `trabzon/`: each folder holds `universities.json`, `programs.json`, `full.json` and `by_university/`.
- `universities_turkey.md`: a collapsible overview (city → university → degree level → programmes).

How to refresh (from the `sitconnect_turkey` folder):

```bash
python3 scrape.py ./istanbul Istanbul    # likewise for Ankara, Izmir, Antalya, Trabzon
python3 make_md.py                       # rebuild universities_turkey.md
```

Delete the city's `raw/` folder before re-running. Otherwise the script reuses the responses it already downloaded instead of fetching fresh ones.

## 2. official_sites

The scripts take programmes and prices directly from the universities' websites:

| University | Script | Data source |
|---|---|---|
| Üsküdar | `uskudar.py` | international.uskudar.edu.tr/en/tuition-fee |
| Fenerbahçe | `fenerbahce.py` | international.fbu.edu.tr → Tuition Fees |
| Medipol | `medipol.py` | mio.medipol.edu.tr → price-list PDF (the script picks the most recent year itself) |
| Kent | `kent.py` | international.kent.edu.tr/programs-tuition-fees |
| Kültür | `kultur.py` | aday.iku.edu.tr (programmes, quotas, prices in TL) + international prices from SIT Connect |

Run (from the `official_sites` folder):

```bash
python3 run_all.py              # all 5 universities
python3 run_all.py medipol      # one university only
```

Requires Python 3 and `pdftotext` (for the Medipol PDF). If `pdftotext` is missing, install it with `brew install poppler`.

Output of a run:
- `data/<university>/programs.json`: current programmes.
- `data/<university>/changes.json`: what changed since the previous run (new programmes, removed ones, changed prices).
- `data/<university>/history/`: a data snapshot for each date.
- `data/<university>/sources/`: downloaded pages and PDFs, for manual checking.
- `data/all_universities.json`: all 5 universities in one file.
- `CHANGES.md`: a readable report of the changes in the latest run.

One programme looks like this:

```json
{
  "name": "Computer Engineering", "degree": "Bachelor", "language": "English",
  "faculty": "Faculty of Engineering and Natural Sciences", "duration": 4, "duration_unit": "years",
  "thesis": null,
  "fees": {"currency": "USD", "per_year": 10000, "per_year_advance_payment": null, "per_term": null,
           "whole_program": null, "whole_program_advance_payment": null, "notes": "..."},
  "audience": "international",
  "source_url": "...", "extra": {...}
}
```

`per_year` is the price per year. `whole_program` is the price for the whole programme: universities usually quote master's and PhD prices this way.

Notes per university:
- **Kültür.** The main website and the international office page block scripts (Cloudflare protection and "Access denied"). So Kültür data has two kinds of records:
  - `audience: "turkish_students_yks"`: official data for Turkish applicants under the YKS system (quotas, cut-off scores, prices in TL, programme descriptions);
  - `audience: "international (source: SIT Connect)"`: prices for international students from SIT Connect.
- **Medipol.** Prices are list prices, before discounts. Discounts (10% for paying in advance and others) are listed in the `notes` field.
- **Kent.** Some programmes have no price on the website (for example, Computer Engineering). Their price is `null` in the data.
- **If a university changes its website layout**, that university's script fails or returns fewer programmes. The other universities still update as usual, and the broken one keeps the data from the previous run.
