#!/usr/bin/env python3
"""Build a collapsible Markdown overview (city > university > degree > programs) from */full.json."""
import glob, json, os, sys

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "universities_turkey.md")

DEGREE_ORDER = ["Associate Degree", "Bachelor's Degree", "Master's Degree", "PhD / Doctorate",
                "Foundation", "Language Course"]
DEGREE_LABEL = {"Associate Degree": "Associate Degree (2 years)"}
TYPE_LABEL = {"Private": "private", "Public": "public", "Foundation": "foundation"}
SYM = {"USD": "$", "EUR": "€", "GBP": "£", "TRY": "₺"}


def money(v, cur):
    if not isinstance(v, (int, float)):
        return "—"
    s = SYM.get(cur)
    n = f"{v:,.0f}".replace(",", " ")
    return f"{s}{n}" if s else f"{n} {cur or ''}".strip()


def fmt(v):
    return f"{v:,}".replace(",", " ") if isinstance(v, (int, float)) else str(v)


def cell(s):
    return str(s).replace("|", "\\|").replace("\n", " ") if s not in (None, "") else "—"


def price(p):
    t = p["tuition"]
    cur, off, now = t["currency"], t["official"], t["current"]
    if isinstance(off, (int, float)) and isinstance(now, (int, float)) and off > now:
        return f"~~{money(off, cur)}~~ **{money(now, cur)}** (−{t['discount_percent']:.0f}%)"
    return money(now if now is not None else off, cur)


def deadline(p):
    a = p["application"]
    if not a["accepting_applications"]:
        return "closed"
    d = (a["deadline_at"] or "")[:10]
    return f"open until {d}" if d else "open"


cities = []
for f in sorted(glob.glob(os.path.join(BASE, "*", "full.json"))):
    with open(f) as fh:
        data = json.load(fh)
    unis = [u for u in data["universities"] if u["programs"]]
    if unis:
        cities.append((data["meta"]["scope"].split("/")[-1].strip(), unis))
cities.sort(key=lambda c: -sum(len(u["programs"]) for u in c[1]))

total_u = sum(len(u) for _, u in cities)
total_p = sum(len(x["programs"]) for _, u in cities for x in u)
L = []
w = L.append
w("# Universities in Türkiye and their programmes")
w("")
w(f"Source: [sitconnect.net](https://sitconnect.net) · cities: **{len(cities)}** · "
  f"universities: **{total_u}** · programmes: **{total_p}**")
w("")
w("Prices are per year of study: the full price is struck through, the SIT discounted price is in bold. "
  "Click a city, university or degree level to expand it.")
w("")
w("| City | Universities | Programmes | Accepting now |")
w("|---|---:|---:|---:|")
for city, unis in cities:
    ps = [p for u in unis for p in u["programs"]]
    w(f"| {city} | {len(unis)} | {len(ps)} | {sum(1 for p in ps if p['application']['accepting_applications'])} |")
w("")

for city, unis in cities:
    ps_city = sum(len(u["programs"]) for u in unis)
    w("<details>")
    w(f"<summary><b>🏙️ {city}</b> — universities: {len(unis)} · programmes: {ps_city}</summary>")
    w("")
    for u in sorted(unis, key=lambda u: u["name"]):
        progs = u["programs"]
        rng = u["stats"]["tuition_usd_per_year"]
        rng_s = f" · ${rng['min']:,.0f}–${rng['max']:,.0f}/year".replace(",", " ") if rng else ""
        w("<blockquote><details>")
        w(f"<summary><b>🎓 {u['name']}</b> — programmes: {len(progs)}{rng_s}</summary>")
        w("")
        facts = []
        if u.get("type"): facts.append(f"Type: {TYPE_LABEL.get(u['type'], u['type'])}")
        if u.get("founded"): facts.append(f"Founded: {u['founded']}")
        if u.get("students"): facts.append(f"Students: {fmt(u['students'])}")
        if u.get("international_students"): facts.append(f"International students: {fmt(u['international_students'])}")
        if facts: w("**" + " · ".join(facts) + "**")
        w("")
        if u.get("ranking"): w(f"- Ranking: {u['ranking']}")
        if u.get("living_cost_estimate"): w(f"- Living costs in the city: {u['living_cost_estimate']}")
        langs = ", ".join(f"{k}: {v}" for k, v in u["stats"]["by_language"].items())
        if langs: w(f"- Languages of instruction: {langs}")
        links = [f"[SIT Connect page]({u['url']})"]
        if u.get("website"): links.append(f"[official website]({u['website']})")
        w("- " + " · ".join(links))
        if u.get("description"): w(f"\n> {u['description']}")
        w("")
        by_deg = {}
        for p in progs:
            by_deg.setdefault(p["degree"] or "Other", []).append(p)
        for deg in sorted(by_deg, key=lambda d: DEGREE_ORDER.index(d) if d in DEGREE_ORDER else 99):
            items = sorted(by_deg[deg], key=lambda p: (p["name"] or "", p["language"] or ""))
            w("<details>")
            w(f"<summary>{DEGREE_LABEL.get(deg, deg)} — {len(items)}</summary>")
            w("")
            w("| Programme | Language | Years | Price per year | Admission |")
            w("|---|---|:-:|---|---|")
            for p in items:
                w(f"| [{cell(p['name'])}]({p['url']}) | {cell(p['language'])} | {cell(p['duration_years'])} "
                  f"| {price(p)} | {deadline(p)} |")
            w("")
            w("</details>")
            w("")
        w("</details></blockquote>")
        w("")
    w("</details>")
    w("")

with open(OUT, "w") as f:
    f.write("\n".join(L))
print(OUT, len(cities), total_u, total_p)
