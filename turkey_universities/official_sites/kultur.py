#!/usr/bin/env python3
"""İstanbul Kültür University.

The main site and the international office (iku.edu.tr, oidb.iku.edu.tr) are behind a Cloudflare
check / "Access denied", so they cannot be read by a script. What is collected instead:
  1. aday.iku.edu.tr (official candidate site, open): every department page — description, who it is for,
     careers, and the YKS table (program code, scholarship type, language, quota, last score/rank).
  2. aday.iku.edu.tr/katki-payi-ve-odeme: official tuition in TL for students admitted via YKS (Turkish system).
  3. International-student prices for Kültür from the SIT Connect catalogue (sitconnect.net), marked as such.
"""
import json, re, time, urllib.parse
from common import fetch, save_source, tables, clean, money, program, save, thesis_of


def slugify(s):
    s = s.lower()
    for a, b in {"ı": "i", "ş": "s", "ğ": "g", "ü": "u", "ö": "o", "ç": "c", "&": "and"}.items():
        s = s.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

UNI = "kultur"
ADAY = "https://aday.iku.edu.tr/"
FEES = ADAY + "katki-payi-ve-odeme"
SIT_API = "https://sitconnect.net/api/catalogue/program-search"
SIT_UNI_ID = "cmqwkfzmx00g5nwqokfkgzbxv"
TURKEY_ID = "cmpn2knyq0041a1d1hgmqyk8o"
INFO = {"name": "İstanbul Kültür University", "city": "Istanbul", "website": "https://www.iku.edu.tr",
        "candidate_site": ADAY}

SIT_DEGREE = {"Associate Degree": "Associate", "Bachelor's Degree": "Bachelor", "Master's Degree": "Master",
              "PhD / Doctorate": "PhD"}
LEVEL = {"lisans": "Bachelor", "önlisans": "Associate", "ön lisans": "Associate"}
LANG = {"ingilizce": "English", "türkçe": "Turkish", "almanca": "German"}


def low(x):
    return (x or "").replace("İ", "i").replace("I", "ı").lower()


def text_blocks(chunk):
    s = re.sub(r"<script.*?</script>|<style.*?</style>", "", chunk, flags=re.S)
    return [clean(x) for x in re.sub(r"<[^>]+>", "\n", s).split("\n") if clean(x)]


def department(url):
    page = fetch(url)
    slug = url.rstrip("/").split("/")[-1]
    save_source(UNI, f"bolum_{slug}.html", page)
    i = page.find('class="course-title"')
    head = page[i:page.find("Bölüm Hakkında", i)] if i >= 0 else ""
    hb = text_blocks("<x " + head)
    rest = [x for x in hb[1:6] if not x.startswith("<!--")]
    title = hb[0] if hb else slug
    faculty = rest[0] if rest else None
    level = next((LEVEL[low(x)] for x in rest if low(x) in LEVEL), None)
    lang = next((LANG[low(x)] for x in rest if low(x) in LANG), None)
    score_type = rest[1] if len(rest) > 1 else None
    body = page[page.find("Bölüm Hakkında", i): page.find("Kontenjan ve Başarı Sırası", i)] if i >= 0 else ""
    blocks = text_blocks(body)
    sections, cur = {}, "Bölüm Hakkında"
    for b in blocks:
        if b in ("Bölüm Hakkında", "Kimler Tercih Etmeli?", "Mezunların Çalışma Alanları") or (len(b) < 40 and b.endswith("?")):
            cur = b
            sections.setdefault(cur, [])
            continue
        if sections.get(cur) and sections[cur][-1] == b:
            continue
        sections.setdefault(cur, []).append(b.replace("Bölüm Hakkında -->", "").strip())
    yks = []
    for t in tables(page):
        if t["rows"] and "Program Kodu" in t["rows"][0]:
            h = t["rows"][0]
            yks += [dict(zip(h, r)) for r in t["rows"][1:] if len(r) >= len(h) - 1]
    return {"url": url, "title": title, "faculty": faculty, "level": level, "language": lang,
            "score_type": score_type,
            "about": " ".join(sections.get("Bölüm Hakkında", [])) or None,
            "who_should_choose": sections.get("Kimler Tercih Etmeli?"),
            "careers": " ".join(sections.get("Mezunların Çalışma Alanları", [])) or None,
            "yks": yks}


def tl_fees():
    page = fetch(FEES)
    save_source(UNI, "katki-payi-ve-odeme.html", page)
    out = {}
    for t in tables(page):
        if not t["rows"] or "Program Kodu" not in t["rows"][0]:
            continue
        h = t["rows"][0]
        for r in t["rows"][1:]:
            row = dict(zip(h, r))
            code = row.get("Program Kodu")
            if code and code.isdigit():
                out[code] = row
    return out


def sit_international():
    """International prices for Kültür from SIT Connect (official site does not publish them openly)."""
    res, page = [], 1
    while True:
        q = urllib.parse.urlencode({"locale": "en", "country": TURKEY_ID, "q": "Istanbul Kultur University",
                                    "page": page, "pageSize": 24})
        for k in range(6):
            try:
                j = json.loads(fetch(f"{SIT_API}?{q}"))
                break
            except Exception:
                time.sleep(5 * (k + 1))
        else:
            raise RuntimeError("SIT Connect is unavailable")
        res += [p for p in j.get("data", []) if (p.get("university") or {}).get("id") == SIT_UNI_ID]
        if page >= (j.get("totalPages") or 0):
            break
        page += 1
    return res


def run():
    home = fetch(ADAY + "bolumler")
    save_source(UNI, "bolumler.html", home)
    slugs = sorted(set(re.findall(r'href="(?:https://aday\.iku\.edu\.tr/|/)?(bolum/[^"#?]+)"', home)))
    fees = tl_fees()
    programs = []
    for s in slugs:
        d = department(ADAY + s)
        rows = d["yks"] or [{}]
        for r in rows:
            code = r.get("Program Kodu")
            f = fees.get(code, {})
            name = r.get("Bölüm Adı") or r.get("Program Adı") or d["title"]
            lang = (LANG.get(low(r.get("Eğitim Dili"))) or ("English" if "(İngilizce)" in name else None)
                    or d["language"])
            fee_cols = {k: v for k, v in f.items() if k.startswith("2026") or re.match(r"20\d\d", k)}
            first = next(iter(fee_cols.values()), None)
            programs.append(program(
                name=re.sub(r"\s*\((İngilizce|Türkçe|Almanca)\)", "", name).strip(),
                degree=d["level"], language=lang, faculty=next((v for k, v in r.items() if k.endswith("Adı") and k not in ("Bölüm Adı", "Program Adı")), None) or d["faculty"],
                fees={"currency": "TRY" if money(first) else None,
                      "per_year": money(first) if money(first) else None,
                      "notes": "Turkish students (YKS) — " + "; ".join(f"{k}: {v}" for k, v in fee_cols.items())
                      if fee_cols else None},
                audience="turkish_students_yks",
                source_url=d["url"],
                extra={"program_code": code, "scholarship_type": r.get("Burs Tipi") or f.get("Burs Türü"),
                       "score_type": r.get("Puan Türü") or d["score_type"],
                       "quota": money(next((v for k, v in r.items() if "Kontenjan" in k), None)),
                       "min_score_last_year": next((v for k, v in r.items() if "Puanı" in k), None),
                       "min_rank_last_year": next((v for k, v in r.items() if "Sırası" in k), None),
                       "about": d["about"], "who_should_choose": d["who_should_choose"], "careers": d["careers"]}))
    sit = sit_international()
    for p in sit:
        card = (p.get("tuitionCard") or {}).get("display") or {}
        programs.append(program(
            name=p["name"], degree=SIT_DEGREE.get((p.get("degree") or {}).get("name"), (p.get("degree") or {}).get("name")),
            language=(p.get("language") or {}).get("name"), faculty=(p.get("faculty") or {}).get("name"),
            duration=money(p.get("studyYears")), duration_unit="years",
            fees={"currency": p.get("tuitionCurrency"), "per_year": money(p.get("officialTuition")),
                  "per_year_advance_payment": None,
                  "notes": f"SIT Connect price: {card.get('amount')} {card.get('currency')} ({card.get('label')})"
                  if card.get("amount") else None},
            audience="international (source: SIT Connect)",
            thesis=thesis_of(p["name"]),
            source_url=f"https://sitconnect.net/programs/{slugify(p['name'])}--{p['id']}",
            extra={"sitconnect_id": p["id"], "sit_price": money(card.get("amount")),
                   "accepting_applications": p.get("activeApplications")}))
    return save(UNI, INFO, programs, [ADAY + "bolumler", FEES, "https://sitconnect.net (international prices)"],
                notes="iku.edu.tr and the international office are blocked for scripts (Cloudflare / Access denied). "
                      "audience='turkish_students_yks' = official data for Turkish YKS admission (TL); "
                      "audience='international (source: SIT Connect)' = prices for foreigners from SIT Connect.")


if __name__ == "__main__":
    run()
