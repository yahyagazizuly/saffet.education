#!/usr/bin/env python3
"""Fenerbahçe University — international tuition fees page (+ program pages on the international site)."""
import re
from common import fetch, save_source, tables, clean, money, thesis_of, program, save

UNI = "fenerbahce"
BASE = "https://international.fbu.edu.tr"
URL = BASE + "/bilgi/28/tuition-fees-for-international-students?hl=en"
INFO = {"name": "Fenerbahçe University", "city": "Istanbul", "website": "https://www.fbu.edu.tr",
        "international_office": BASE + "/?hl=en"}

LANG = {"EN": "English", "ENG": "English", "TR": "Turkish"}


def lang_of(name):
    m = re.findall(r"\((ENG?|TR)\)", name, flags=re.I)
    return LANG.get(m[0].upper()) if m else None


def strip(name):
    return clean(re.sub(r"\((ENG?|TR|with thesis|without thesis|With Thesis|Without Thesis|PhD)\)", "", name, flags=re.I))


def run():
    page = fetch(URL)
    save_source(UNI, "tuition-fees.html", page)
    text = clean(re.sub(r"<[^>]+>", " ", re.sub(r"<script.*?</script>|<style.*?</style>", "", page, flags=re.S)))
    programs, extras = [], []
    for t in tables(page):
        rows = t["rows"]
        if not rows:
            continue
        if len(rows[0]) >= 4 and "DURATION" in " ".join(rows[0]).upper():
            section = rows[0]
            for r in rows:
                if len(r) < 4:
                    continue
                if "DURATION" in r[2].upper():  # a new header row inside the same table
                    section = r
                    continue
                group, name, dur, fee = r[0], r[1], r[2], r[3]
                sec = " ".join(section).upper()
                if re.search(r"(?<!UNDER)GRADUATE", sec):
                    degree = "PhD" if "doctor" in group.lower() or "phd" in name.lower() else "Master"
                elif "ASSOCIATE" in sec or "VOCATIONAL" in sec:
                    degree = "Associate"
                else:
                    degree = "Bachelor"
                per_program = "FOR PROGRAM" in sec
                programs.append(program(
                    name=strip(name), degree=degree, language=lang_of(name),
                    faculty=group if degree in ("Bachelor", "Associate") else ("Graduate Institute"),
                    duration=money(dur), duration_unit=re.sub(r"[\d.,\s]+", "", dur).lower() or None,
                    thesis=thesis_of(name),
                    fees={"currency": "USD", **({"whole_program": money(fee)} if per_program else {"per_year": money(fee)}),
                          "notes": "standard (list) fee"},
                    source_url=URL, extra={"original_name": name},
                ))
        else:
            extras.append([" | ".join(x for x in r if x) for r in rows])
    notes = {"page_title": "Tuition Fees for International Students", "other_fees": extras}
    m = re.search(r"(scholarship|discount)[^.]{0,300}\.", text, flags=re.I)
    if m:
        notes["discount_text"] = m.group(0)
    return save(UNI, INFO, programs, [URL], notes=notes)


if __name__ == "__main__":
    run()
