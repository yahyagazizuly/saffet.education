#!/usr/bin/env python3
"""Üsküdar University — international tuition fees page (all programs, grouped by faculty)."""
import re
from common import fetch, save_source, tables, clean, money, language_of, thesis_of, program, save

UNI = "uskudar"
URL = "https://international.uskudar.edu.tr/en/tuition-fee"
INFO = {"name": "Üsküdar University", "city": "Istanbul", "website": "https://uskudar.edu.tr",
        "international_office": "https://international.uskudar.edu.tr/en"}


def degree_for(section, name, is_graduate):
    s = section.lower()
    if "preparatory" in s or "language" in s or "course" in name.lower() or "preparatory" in name.lower():
        return "Preparatory/Course"
    if name.lower().startswith("ph.d") or "doctora" in name.lower():
        return "PhD"
    if is_graduate or "institute" in s:
        return "Master"
    if "vocational" in s:
        return "Associate"
    return "Bachelor"


def run():
    page = fetch(URL)
    save_source(UNI, "tuition-fee.html", page)
    year = (re.findall(r"20\d\d\s*[-–]\s*20\d\d", clean(re.sub(r"<[^>]+>", " ", page))) or [None])[0]
    programs = []
    for chunk in re.split(r'<div class="us">', page)[1:]:
        section = clean(re.sub(r"<[^>]+>", " ", chunk.split('<span class="n">')[0]))
        for t in tables(chunk)[:1]:
            head, *rows = t["rows"]
            h = [x.lower() for x in head]
            graduate = any("full program" in x for x in h)
            for r in rows:
                if len(r) < 3 or not r[0]:
                    continue
                cell = dict(zip(h, r))
                name = r[0]
                dur = cell.get("duration")
                fees = {"currency": "USD"}
                if graduate:
                    fees.update(whole_program=money(cell.get("full program")),
                                whole_program_advance_payment=money(cell.get("payment in advance")),
                                notes=f"installment: {cell.get('installment')}" if cell.get("installment") else None)
                else:
                    fees.update(per_year=money(cell.get("tuition fee / year")),
                                per_year_advance_payment=money(cell.get("payment in advance")),
                                per_term=money(cell.get("tuition fee / term")))
                    if fees["per_year"] is None and len(r) == 3:  # prep/course table: duration + one fee
                        fees["notes"] = f"fee: {r[2]}"
                        fees["per_term"] = money(r[2])
                lang = language_of(name)
                programs.append(program(
                    name=re.sub(r"\s*\((english|turkish)\)", "", name, flags=re.I).strip(),
                    degree=degree_for(section, name, graduate),
                    language=lang,
                    faculty=section,
                    duration=money(dur),
                    duration_unit=(re.sub(r"[\d.,\s]+", "", dur or "").lower() or None),
                    thesis=thesis_of(name),
                    fees=fees,
                    source_url=URL,
                    extra={"original_name": name, "academic_year": year},
                ))
    return save(UNI, INFO, programs, [URL], notes=f"Tuition fees for international students {year or ''}".strip())


if __name__ == "__main__":
    run()
