#!/usr/bin/env python3
"""Run every university script, then build data/all_universities.json and CHANGES.md.

    python3 run_all.py              # all universities
    python3 run_all.py medipol kent # only some of them
"""
import importlib, json, os, sys, traceback, datetime

UNIS = ["uskudar", "fenerbahce", "medipol", "kent", "kultur"]
ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
DATA = os.path.join(ROOT, "data")


def main(selected):
    status = {}
    for u in selected:
        try:
            importlib.import_module(u).run()
            status[u] = "ok"
        except Exception as e:
            traceback.print_exc()
            status[u] = f"error: {e}"
            print(f"[{u}] NOT UPDATED — previous data kept")

    combined, report = [], ["# Changes on university websites", "",
                            f"Checked: {datetime.datetime.now():%Y-%m-%d %H:%M}", ""]
    for u in UNIS:
        path = os.path.join(DATA, u, "programs.json")
        if not os.path.exists(path):
            continue
        with open(path) as f:
            d = json.load(f)
        combined.append(d)
        with open(os.path.join(DATA, u, "changes.json")) as f:
            last = json.load(f)[0]
        report.append(f"## {d['university']['name']} — {d['count']} programmes")
        report.append(f"Status: {status.get(u, 'not run this time')} · {last['summary']} · data from {d['scraped_at'][:16]}")
        report.append("")
        for title, k in (("New", "added"), ("Removed", "removed")):
            if last[k]:
                report.append(f"**{title}:**")
                report += [f"- {p['name']} ({p['degree']}, {p['language']})" for p in last[k]]
                report.append("")
        if last["changed"]:
            report.append("**Changed:**")
            for p in last["changed"]:
                diff = "; ".join(f"{k}: {v['was']} → {v['now']}" for k, v in p["diff"].items())
                report.append(f"- {p['name']} ({p['degree']}, {p['language']}): {diff}")
            report.append("")
    with open(os.path.join(DATA, "all_universities.json"), "w") as f:
        json.dump({"generated_at": datetime.datetime.now().astimezone().isoformat(timespec="seconds"),
                   "universities": combined}, f, ensure_ascii=False, indent=2)
    with open(os.path.join(ROOT, "CHANGES.md"), "w") as f:
        f.write("\n".join(report) + "\n")
    print("\nDone:", ", ".join(f"{k}: {v}" for k, v in status.items()))
    print("Change report: CHANGES.md · combined file: data/all_universities.json")


if __name__ == "__main__":
    main([a for a in sys.argv[1:] if a in UNIS] or UNIS)
