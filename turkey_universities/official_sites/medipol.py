#!/usr/bin/env python3
"""İstanbul Medipol University — international tuition fee PDFs.

The fee page links one PDF per intake year; the newest English list and the Master/PhD list are used.
"""
import os, re, urllib.parse
from common import fetch, save_source, links, pdf_text, money, program, save

UNI = "medipol"
PAGE = "https://mio.medipol.edu.tr/node/15"
INFO = {"name": "İstanbul Medipol University", "city": "Istanbul", "website": "https://www.medipol.edu.tr",
        "international_office": "https://mio.medipol.edu.tr"}


def pick_pdfs(page):
    pdfs = [u for u in links(page, PAGE) if u.lower().endswith(".pdf")]
    def year(u):
        y = re.findall(r"(20\d\d)\s*-\s*20\d\d", urllib.parse.unquote(u))
        return int(y[0]) if y else 0
    fee_lists = [u for u in pdfs if "tuition fee list" in urllib.parse.unquote(u).lower()]
    newest = max(year(u) for u in fee_lists)
    current = [u for u in fee_lists if year(u) == newest]
    english = [u for u in current if re.search(r"_EN|english", urllib.parse.unquote(u), re.I)] or current
    grad = [u for u in pdfs if re.search(r"master|ph\.?d", urllib.parse.unquote(u), re.I)]
    return english[0], (grad[0] if grad else None), f"{newest}-{newest + 1}"


def lang(name):
    if re.search(r"30%\s*English", name, re.I):
        return "Turkish/English (30% EN)"
    if re.search(r"100%\s*English", name, re.I):
        return "English"
    return "Turkish"


def section_degree(section):
    s = section.lower()
    if "vocational" in s:
        return "Associate"
    if "foundation" in s:
        return "Preparatory/Course"
    return "Bachelor"


def parse_undergrad(text, url, year):
    out, section = [], "MAIN PROGRAMS"
    for line in text.splitlines():
        s = line.strip()
        if not s or "TUITION FEE" in s.upper() or s.upper().startswith(("ISTANBUL MEDIPOL", "PROGRAMS")):
            continue
        m = re.match(r"(.+?)\s{2,}\$\s*([\d.,]+)\s*$", s)
        if m:
            name = m.group(1).strip()
            out.append(program(
                name=re.sub(r"\s*(100%\s*English|30%\s*English\s*&?\s*70%\s*Turkish)\s*", " ", name, flags=re.I).strip(),
                degree=section_degree(section), language=lang(name), faculty=section.title(),
                fees={"currency": "USD", "per_year": money(m.group(2)), "notes": "list tuition fee (before discounts)"},
                source_url=url, extra={"original_name": name, "academic_year": year}))
        elif s.isupper() and not re.search(r"\$|\d", s):
            section = s
        elif out and "same amount" in s.lower():
            out[-1]["fees"]["notes"] = s
    # "Other Programs  /  Same amount as the annual tuition fee" spans lines in the foundation block
    if "Other Programs" in text:
        out.append(program(name="English Foundation School — Other Programs", degree="Preparatory/Course",
                           language="English", faculty="English Foundation School",
                           fees={"currency": "USD", "notes": "same amount as the annual tuition fee of the program"},
                           source_url=url, extra={"academic_year": year}))
    return out


def parse_grad(text, url):
    out, section = [], None
    lines = [l for l in text.splitlines() if l.strip()]
    deg_rx = re.compile(r"(?:^|\s)(M\.S\.|Ph\.D\.)\s+(Thesis|Non-Thesis|Doctorate)\b")
    lead = lambda l: re.split(r"\s{2,}", l)[0].strip() if l and not l.startswith(" ") else ""
    for i, line in enumerate(lines):
        if re.match(r"^\s+[A-Z &'–-]+PROGRAMS\s*$", line):
            section = line.strip()
            continue
        m = deg_rx.search(line)
        if not m:
            continue
        prev = lines[i - 1] if i else ""
        nxt = lines[i + 1] if i + 1 < len(lines) else ""
        name = line[:m.start()].strip()
        if not name and not deg_rx.search(prev):
            name = lead(prev)
        j = i + 1
        while j < len(lines) and lines[j].startswith(" ") and not deg_rx.search(lines[j]) and j < i + 3:
            j += 1
        cont = lead(lines[j]) if j < len(lines) else ""
        nxt2 = lines[j + 1] if j + 1 < len(lines) else ""
        owned_by_next = bool(deg_rx.search(nxt2)) and not nxt2[:deg_rx.search(nxt2).start()].strip()
        if cont and j < len(lines) and not deg_rx.search(lines[j]) and not owned_by_next and not cont.startswith(("Graduate", "Natural", "Sciences", "-")):
            name = f"{name} {cont}"
        window = [prev, line, nxt]
        price = next((p for p in (re.search(r"([\d.]+)\s*USD", w) for w in [line, nxt, prev]) if p), None)
        after = line[m.end():]
        lm = re.search(r"Turkish and 30%|Turkish|English", after) or next(
            (x for x in (re.search(r"Turkish and 30%|Turkish|English", w[m.end() - 12:m.end() + 40]) for w in window) if x), None)
        language = None if not lm else ("Turkish/English (30% EN)" if "30%" in lm.group(0) else lm.group(0))
        area = (section or "").split("–")[0].strip().title().replace("&", "&")
        out.append(program(
            name=name, degree="PhD" if m.group(1) == "Ph.D." else "Master", language=language,
            faculty=f"Graduate School of {area}" if area else None,
            thesis=None if m.group(2) == "Doctorate" else (m.group(2) == "Thesis"),
            fees={"currency": "USD", "whole_program": money(price.group(1)) if price else None,
                  "notes": "international students price (program)"},
            source_url=url, extra={"section": section}))
    return out


def run():
    page = fetch(PAGE)
    save_source(UNI, "tuition-fees.html", page)
    ug_url, grad_url, year = pick_pdfs(page)
    programs, sources = [], [PAGE, ug_url]
    path = save_source(UNI, os.path.basename(urllib.parse.unquote(ug_url)), fetch(ug_url, binary=True))
    programs += parse_undergrad(pdf_text(path), ug_url, year)
    if grad_url:
        sources.append(grad_url)
        path = save_source(UNI, os.path.basename(urllib.parse.unquote(grad_url)), fetch(grad_url, binary=True))
        programs += parse_grad(pdf_text(path), grad_url)
    return save(UNI, INFO, programs, sources,
                notes=f"{year} intake. Fees are list prices; the site mentions 10% off for advance lump-sum payment "
                      "and other discounts (family, partner schools, SAT).")


if __name__ == "__main__":
    run()
