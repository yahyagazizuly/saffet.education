#!/usr/bin/env python3
"""Export SIT Connect (sitconnect.net) universities + programs for a Turkish city to JSON.

Usage: python3 scrape.py OUT_DIR [CITY]   (CITY default: Istanbul; use ALL for all of Turkey)
Resumable: raw API responses are cached in OUT_DIR/raw/.
"""
import json, os, re, sys, time, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor

API = "https://sitconnect.net/api/catalogue/"
SITE = "https://sitconnect.net"
TURKEY_ID = "cmpn2knyq0041a1d1hgmqyk8o"
OUT = sys.argv[1]
CITY = sys.argv[2] if len(sys.argv) > 2 else "Istanbul"
RAW = os.path.join(OUT, "raw")
os.makedirs(os.path.join(RAW, "programs"), exist_ok=True)


def get(endpoint, params, tries=8):
    url = API + endpoint + "?" + urllib.parse.urlencode(params)
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={"Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode())
        except Exception as e:
            wait = min(60, 3 * (k + 1))
            print(f"  retry {k+1} {endpoint} {params} ({e}); sleep {wait}s", flush=True)
            time.sleep(wait)
    raise RuntimeError(f"failed: {url}")


def cached(path, fn):
    if os.path.exists(path):
        with open(path) as f:
            return json.load(f)
    data = fn()
    with open(path, "w") as f:
        json.dump(data, f, ensure_ascii=False)
    return data


def num(v):
    if v is None or v == "":
        return None
    if isinstance(v, (int, float)):
        return v
    s = str(v).strip().replace(",", "")
    try:
        f = float(s)
        return int(f) if f.is_integer() else f
    except ValueError:
        return v


def text(v):
    return v if v not in ("", [], {}) else None


# ---------- 1. universities ----------
uni_params = {"country": "Turkey"}
if CITY != "ALL":
    uni_params["city"] = CITY
unis = []
page = 1
while True:
    j = cached(os.path.join(RAW, f"universities_p{page}.json"),
               lambda: get("universities", {**uni_params, "page": page}))
    unis += j["data"]
    if page >= j["totalPages"]:
        break
    page += 1
uni_ids = {u["id"] for u in unis}
print(f"universities: {len(unis)}", flush=True)

# ---------- 2. program list (search) ----------
sp = {"locale": "en", "country": TURKEY_ID, "pageSize": 24}
if CITY != "ALL":
    sp["cityName"] = CITY
listing = []
page = 1
while True:
    j = cached(os.path.join(RAW, f"search_p{page}.json"),
               lambda: (time.sleep(0.3), get("program-search", {**sp, "page": page}))[1])
    listing += j["data"]
    if page % 20 == 0:
        print(f"search page {page}/{j['totalPages']}", flush=True)
    if page >= j["totalPages"]:
        break
    page += 1
listing = list({p["id"]: p for p in listing}.values())
print(f"programs in search: {len(listing)}", flush=True)

# ---------- 3. program details ----------
def detail(pid):
    path = os.path.join(RAW, "programs", pid + ".json")
    if os.path.exists(path):
        with open(path) as f:
            return json.load(f)
    time.sleep(0.25)
    d = get("program", {"slug": pid})
    with open(path, "w") as f:
        json.dump(d, f, ensure_ascii=False)
    return d

details = {}
with ThreadPoolExecutor(max_workers=3) as ex:
    for i, d in enumerate(ex.map(detail, [p["id"] for p in listing]), 1):
        details[d.get("id") or d.get("programId")] = d
        if i % 200 == 0:
            print(f"details {i}/{len(listing)}", flush=True)
print(f"details: {len(details)}", flush=True)


# ---------- 4. normalize ----------
def slugify(s):
    s = s.lower()
    for a, b in {"ı": "i", "ş": "s", "ğ": "g", "ü": "u", "ö": "o", "ç": "c", "İ": "i", "&": "and"}.items():
        s = s.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def norm_program(lst, d):
    tp = d.get("tuitionPricing") or {}
    disp = tp.get("display") or {}
    off = tp.get("official") or {}
    av = d.get("availability") or {}
    official = num(off.get("amount") or d.get("officialTuition") or lst.get("officialTuition"))
    current = num(disp.get("amount") or d.get("displayTuition") or lst.get("effectiveTuition"))
    uni = d.get("university") or lst.get("university") or {}
    return {
        "id": lst["id"],
        "name": d.get("displayName") or d.get("name") or lst.get("name"),
        "original_name": (d.get("sourceExtra") or {}).get("originalName"),
        "url": f"{SITE}/programs/{slugify(lst.get('name') or d.get('name'))}--{lst['id']}",
        "university": {"id": uni.get("id"), "name": uni.get("name"), "slug": uni.get("slug")},
        "city": (lst.get("city") or {}).get("name") or uni.get("city"),
        "degree": (d.get("degree") or lst.get("degree") or {}).get("name"),
        "language": (d.get("languageRel") or lst.get("language") or {}).get("name"),
        "faculty": (d.get("faculty") or lst.get("faculty") or {}).get("name"),
        "field": (d.get("specialty") or lst.get("specialty") or {}).get("name"),
        "study_areas": lst.get("studyAreas") or [],
        "duration_years": num(d.get("studyYears") or lst.get("studyYears")),
        "education_type": d.get("educationType"),
        "delivery_mode": d.get("deliveryMode"),
        "credits": num(d.get("credits")),
        "tuition": {
            "currency": disp.get("currency") or off.get("currency") or d.get("tuitionCurrency"),
            "period": disp.get("period") or off.get("period") or d.get("tuitionPeriod") or "per_year",
            "official": official,
            "current": current,
            "current_label": disp.get("label"),
            "saving": (official - current) if isinstance(official, (int, float)) and isinstance(current, (int, float)) and official > current else None,
            "discount_percent": round((official - current) / official * 100, 1) if isinstance(official, (int, float)) and isinstance(current, (int, float)) and official > current else None,
            "usd_per_year": num(d.get("effectiveTuitionUsd") or lst.get("effectiveTuitionUsd")),
            "tuition_in_advance": d.get("tuitionInAdvance"),
            "offers": [
                {k: (num(o.get(k)) if k in ("amount", "discountPercentage") else o.get(k))
                 for k in ("name", "offerType", "amount", "currency", "period", "discountPercentage",
                           "paymentMode", "isConditional", "conditionSummary", "nationalities",
                           "validFrom", "validUntil", "installments")}
                for o in (tp.get("offers") or [])
            ],
        },
        "application": {
            "accepting_applications": av.get("canApply"),
            "status": av.get("effectiveStatus"),
            "status_message": av.get("displayMessage"),
            "opens_at": av.get("opensAt"),
            "deadline_at": av.get("deadlineAt") or d.get("applicationDeadline"),
            "intakes": d.get("intakeLabel"),
            "next_intake": d.get("nextIntake"),
            "intake_offerings": text(d.get("intakeOfferings")),
            "application_fee": num(d.get("applicationFee")),
            "application_fee_currency": d.get("applicationFeeCurrency"),
            "deposit_amount": num(d.get("depositAmount")),
            "scholarship_chance": d.get("scholarshipChance"),
            "has_scholarship": lst.get("hasScholarship"),
            "has_discount": lst.get("hasDiscount"),
        },
        "requirements": {
            "entry": d.get("entryRequirements"),
            "english": d.get("englishRequirement"),
            "language": d.get("languageRequirements"),
            "special": d.get("specialRequirements"),
            "required_documents": d.get("requiredDocuments"),
            "gpa_min": num(d.get("gpaRequirement")),
            "ielts": num(d.get("scoreIelts")),
            "toefl": num(d.get("scoreToefl")),
            "duolingo": num(d.get("scoreDuolingo")),
            "pte": num(d.get("scorePte")),
            "languagecert": num(d.get("scoreLanguageCert")),
            "min_age": num(d.get("minAge")),
            "max_age": num(d.get("maxAge")),
            "exam_required": d.get("examRequired"),
            "interview_required": d.get("interviewRequired"),
            "gre_required": d.get("greRequired"),
            "gmat_required": d.get("gmatRequired"),
            "work_experience_required": d.get("workExperienceRequired"),
            "supervisor_letter_needed": d.get("supervisorLetterNeeded"),
            "other": text(d.get("requirements")),
        },
        "description": d.get("description"),
        "overview": d.get("overview"),
        "curriculum": d.get("curriculum") or [],
        "career_prospects": d.get("careerProspects") or [],
        "faqs": [{"q": f.get("question"), "a": f.get("answer")} for f in (d.get("faqs") or [])],
        "updated_at": d.get("updatedAt"),
    }


def norm_uni(u, progs):
    def rng(vals):
        vals = [v for v in vals if isinstance(v, (int, float))]
        return {"min": min(vals), "max": max(vals)} if vals else None
    by = lambda key: {k: sum(1 for p in progs if p[key] == k) for k in sorted({p[key] for p in progs if p[key]})}
    usd = [p["tuition"]["usd_per_year"] for p in progs]
    return {
        "id": u["id"],
        "name": u["name"],
        "alternate_name": u.get("alternateName"),
        "slug": u["slug"],
        "url": f"{SITE}/universities/{u['slug']}",
        "city": u.get("city"),
        "province": text(u.get("province")),
        "address": text(u.get("address")),
        "latitude": num(u.get("latitude")),
        "longitude": num(u.get("longitude")),
        "type": u.get("universityType"),
        "category": u.get("institutionCategory"),
        "founded": num(u.get("foundedYear")),
        "students": num(u.get("studentCount")),
        "international_students": num(u.get("intlStudentCount")),
        "ranking": text(u.get("ranking")),
        "qs_ranking": text(u.get("qsRanking")),
        "website": text(u.get("website")),
        "contact": {"email": text(u.get("contactEmail")), "phone": text(u.get("contactPhone")),
                    "whatsapp": text(u.get("contactWhatsapp"))},
        "description": u.get("description"),
        "living_cost_estimate": u.get("livingCostEstimate"),
        "intake_dates": u.get("intakeDates") or [],
        "accommodation": {
            "available": u.get("accommodationAvailable"),
            "types": u.get("accommodationTypes"),
            "fee_range": u.get("accommodationFeeRange"),
            "features": u.get("accommodationFeatures") or [],
            "description": u.get("accommodationDescription"),
        },
        "features": u.get("features") or [],
        "media": {"logo": u.get("logoUrl"), "banner": u.get("bannerUrl"), "cover": u.get("coverPhotoUrl"),
                  "video": text(u.get("videoUrl")), "brochure": u.get("brochureUrl"),
                  "virtual_tour": u.get("virtualTourUrl"), "gallery": u.get("galleryImages") or []},
        "stats": {
            "programs_total_on_site": num((u.get("_count") or {}).get("programs") or u.get("programCount")),
            "programs_active": len(progs),
            "by_degree": by("degree"),
            "by_language": by("language"),
            "by_field": by("field"),
            "tuition_usd_per_year": rng(usd),
            "accepting_applications_now": sum(1 for p in progs if p["application"]["accepting_applications"]),
        },
    }


programs = []
for lst in listing:
    d = details.get(lst["id"]) or {}
    programs.append(norm_program(lst, d))
programs.sort(key=lambda p: (p["university"]["name"] or "", p["name"] or "", p["degree"] or "", p["language"] or ""))

progs_by_uni = {}
for p in programs:
    progs_by_uni.setdefault(p["university"]["id"], []).append(p)

universities = sorted((norm_uni(u, progs_by_uni.get(u["id"], [])) for u in unis), key=lambda u: u["name"])
orphans = [p for p in programs if p["university"]["id"] not in uni_ids]

meta = {
    "source": SITE,
    "scope": f"Turkey / {CITY}",
    "scraped_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
    "universities": len(universities),
    "programs": len(programs),
    "notes": "Tuition amounts are per year in the given currency; 'official' = list price, 'current' = price shown on the site (SIT discount). usd_per_year is the site's USD conversion.",
}

def dump(name, data):
    with open(os.path.join(OUT, name), "w") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

dump("universities.json", {"meta": meta, "universities": universities})
dump("programs.json", {"meta": meta, "programs": programs})
dump("full.json", {"meta": meta, "universities": [
    {**u, "programs": progs_by_uni.get(u["id"], [])} for u in universities]})
os.makedirs(os.path.join(OUT, "by_university"), exist_ok=True)
for u in universities:
    with open(os.path.join(OUT, "by_university", u["slug"] + ".json"), "w") as f:
        json.dump({**u, "programs": progs_by_uni.get(u["id"], [])}, f, ensure_ascii=False, indent=2)
if orphans:
    dump("programs_without_listed_university.json", orphans)
print(json.dumps(meta, ensure_ascii=False, indent=1))
print("orphans:", len(orphans))
