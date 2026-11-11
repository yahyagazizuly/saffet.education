#!/usr/bin/env python3
"""İstanbul Kent University — 'Programs & Tuition Fees' page of the international office."""
import re
from common import fetch, save_source, tables, money, thesis_of, program, save

UNI = "kent"
URL = "https://international.kent.edu.tr/programs-tuition-fees/"
INFO = {"name": "İstanbul Kent University", "city": "Istanbul", "website": "https://www.kent.edu.tr",
        "international_office": "https://international.kent.edu.tr/"}


def run():
    page = fetch(URL)
    save_source(UNI, "programs-tuition-fees.html", page)
    programs = []
    for t in tables(page):
        head, *rows = t["rows"]
        h = [x.upper() for x in head]
        if not h or "PROGRAM" not in h[0]:
            continue
        semesters = any("SEMESTER" in x for x in h)
        section = None
        for r in rows:
            if not r or not r[0]:
                continue
            if all(not x for x in r[1:]) and r[0].isupper():
                section = r[0].title()
                continue
            cell = dict(zip(h, r))
            name, language, dur = r[0], r[1] if len(r) > 1 else None, r[2] if len(r) > 2 else ""
            if semesters:
                degree = "PhD" if "doctorate" in name.lower() else "Master"
                fee_txt = cell.get("PROGRAM FEE", "")
                # "Nutrition (Thesis / Non-thesis) | 4 / 3 | 3.500 USD / 2.500 USD" -> two programs
                variants = re.search(r"\((Thesis)\s*/\s*(Non-thesis)\)", name, re.I)
                fees = [money(x) for x in fee_txt.split("/")]
                durs = [money(x) for x in dur.split("/")]
                base = re.sub(r"\s*\((Thesis|Non-thesis|Thesis\s*/\s*Non-thesis|Doctorate)\)", "", name, flags=re.I).strip()
                if variants:
                    for j, th in enumerate((True, False)):
                        programs.append(program(
                            name=base, degree=degree, language=language, faculty="Graduate Education Institute",
                            duration=durs[min(j, len(durs) - 1)], duration_unit="semesters", thesis=th,
                            fees={"currency": "USD", "whole_program": fees[min(j, len(fees) - 1)]},
                            source_url=URL, extra={"original_name": name, "original_fee": fee_txt}))
                else:
                    programs.append(program(
                        name=base, degree=degree, language=language, faculty="Graduate Education Institute",
                        duration=durs[0], duration_unit="semesters",
                        thesis=None if degree == "PhD" else thesis_of(name),
                        fees={"currency": "USD", "whole_program": fees[0] if fees else None},
                        source_url=URL, extra={"original_name": name, "original_fee": fee_txt}))
            else:
                degree = "Associate" if section and "VOCATIONAL" in section.upper() else "Bachelor"
                annual = money(cell.get("ANNUAL TUITION FEE"))
                disc_col = next((k for k in cell if k.startswith("DISCOUNTED")), None)
                all_col = next((k for k in cell if k.startswith("PROGRAM FEE FOR ALL")), None)
                programs.append(program(
                    name=name, degree=degree, language=language, faculty=section,
                    duration=money(dur), duration_unit="years",
                    fees={"currency": "USD", "per_year": annual,
                          "per_year_advance_payment": money(cell.get(disc_col)) if disc_col else None,
                          "whole_program": money(cell.get(all_col)) if all_col else None,
                          "notes": (disc_col.title() if disc_col else None)},
                    source_url=URL, extra={"original_name": name}))
    return save(UNI, INFO, programs, [URL],
                notes="Empty fee cells on the site = fee not published (ask the international office).")


if __name__ == "__main__":
    run()
