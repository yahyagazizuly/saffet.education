"""Shared helpers for the official-site scrapers.

Every university script builds a list of program dicts and calls `save(...)`, which writes
data/<uni>/programs.json, keeps a dated snapshot in data/<uni>/history/ and records what
changed since the previous run in data/<uni>/changes.json.
"""
import datetime, hashlib, html, json, os, re, subprocess, time, urllib.parse, urllib.request
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, "data")


# ---------------------------------------------------------------- HTTP
def fetch(url, binary=False, tries=5, timeout=60):
    url = urllib.parse.quote(url, safe=":/?&=%#+,;@!$'()*~")
    for k in range(tries):
        try:
            r = subprocess.run(["curl", "-sSL", "--fail", "-m", str(timeout), "-H", "Accept-Language: en,tr;q=0.8", url],
                               capture_output=True, check=True)
            body = r.stdout
            time.sleep(0.5)  # be polite
            return body if binary else body.decode("utf-8", errors="replace")
        except Exception as e:
            if k == tries - 1:
                raise RuntimeError(f"cannot download {url}: {getattr(e, "stderr", b"").decode(errors="replace").strip() or e}")
            time.sleep(3 * (k + 1))


def save_source(uni, name, content):
    """Keep a copy of every downloaded page/PDF so results can be checked by hand."""
    d = os.path.join(DATA, uni, "sources")
    os.makedirs(d, exist_ok=True)
    path = os.path.join(d, name)
    with open(path, "wb" if isinstance(content, bytes) else "w") as f:
        f.write(content)
    return path


def pdf_text(path):
    try:
        return subprocess.run(["pdftotext", "-layout", path, "-"], capture_output=True, text=True, check=True).stdout
    except FileNotFoundError:
        raise SystemExit("pdftotext не найден. Установите: brew install poppler")


# ---------------------------------------------------------------- HTML
class _Tables(HTMLParser):
    """Parses every <table> into a grid of strings, expanding rowspan/colspan.
    `heading` is the last text seen in a heading-like element before the table."""

    HEADING_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6"}

    def __init__(self, heading_classes=()):
        super().__init__(convert_charrefs=True)
        self.tables, self.stack = [], []
        self.heading_classes = set(heading_classes)
        self.last_heading, self._hbuf, self._hdepth = None, None, 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "table":
            self.stack.append({"rows": [], "row": None, "cell": None, "heading": self.last_heading})
        elif self.stack:
            t = self.stack[-1]
            if tag == "tr":
                t["row"] = []
            elif tag in ("td", "th") and t["row"] is not None:
                t["cell"] = {"text": [], "rs": int(a.get("rowspan") or 1), "cs": int(a.get("colspan") or 1)}
            elif tag == "br" and t["cell"] is not None:
                t["cell"]["text"].append(" ")
        if not self.stack and (tag in self.HEADING_TAGS or set((a.get("class") or "").split()) & self.heading_classes):
            self._hbuf, self._hdepth = [], 1
        elif self._hbuf is not None and tag not in ("br", "img", "input"):
            self._hdepth += 1

    def handle_endtag(self, tag):
        if self._hbuf is not None and not self.stack:
            self._hdepth -= 1
            if self._hdepth <= 0:
                txt = clean("".join(self._hbuf))
                if txt:
                    self.last_heading = txt
                self._hbuf = None
        if not self.stack:
            return
        t = self.stack[-1]
        if tag in ("td", "th") and t["cell"] is not None and t["row"] is not None:
            c = t["cell"]
            t["row"].append((clean("".join(c["text"])), c["rs"], c["cs"]))
            t["cell"] = None
        elif tag == "tr" and t["row"] is not None:
            t["rows"].append(t["row"])
            t["row"] = None
        elif tag == "table":
            self.stack.pop()
            self.tables.append({"heading": t["heading"], "rows": _expand(t["rows"])})

    def handle_data(self, d):
        if self.stack and self.stack[-1]["cell"] is not None:
            self.stack[-1]["cell"]["text"].append(d)
        elif self._hbuf is not None:
            self._hbuf.append(d)


def _expand(rows):
    grid, pending = [], {}  # pending[col] = [remaining_rows, text]
    for row in rows:
        out, col, cells = [], 0, list(row)
        while cells or any(c >= col and v[0] > 0 for c, v in pending.items()):
            if col in pending and pending[col][0] > 0:
                out.append(pending[col][1])
                pending[col][0] -= 1
                col += 1
                continue
            if not cells:
                break
            text, rs, cs = cells.pop(0)
            for _ in range(cs):
                out.append(text)
                if rs > 1:
                    pending[col] = [rs - 1, text]
                col += 1
        grid.append(out)
    return grid


def tables(page_html, heading_classes=()):
    p = _Tables(heading_classes)
    p.feed(page_html)
    return p.tables


def clean(s):
    return re.sub(r"\s+", " ", html.unescape(s or "")).strip()


def links(page_html, base):
    return [urllib.parse.urljoin(base, html.unescape(h)) for h in re.findall(r'href="([^"]+)"', page_html)]


# ---------------------------------------------------------------- values
def money(s):
    """'$ 24.000' -> 24000, '4.400 USD' -> 4400, '502.562,50 TL' -> 502562.5, '1,5' -> 1.5"""
    if s is None:
        return None
    m = re.search(r"\d[\d.,]*", str(s))
    if not m:
        return None
    n = m.group(0).rstrip(".,")
    if "," in n and "." in n:
        n = n.replace(".", "").replace(",", ".") if n.rfind(",") > n.rfind(".") else n.replace(",", "")
    elif "," in n:
        n = n.replace(",", ".") if len(n.split(",")[-1]) != 3 else n.replace(",", "")
    elif "." in n and len(n.split(".")[-1]) == 3:
        n = n.replace(".", "")
    v = float(n)
    return int(v) if v.is_integer() else v


def currency(s):
    s = str(s or "")
    if "$" in s or "USD" in s.upper():
        return "USD"
    if "€" in s or "EUR" in s.upper():
        return "EUR"
    if "TL" in s or "₺" in s or "TRY" in s.upper():
        return "TRY"
    return None


def language_of(name):
    n = name.lower()
    if re.search(r"30\s*%\s*english|%\s*30\s*ingilizce|70%\s*turkish", n):
        return "Turkish/English (30% EN)"
    if re.search(r"\(\s*(eng?|english|ingilizce)\s*\)|100%\s*english|english\)", n):
        return "English"
    if re.search(r"\(\s*(tr|turkish|türkçe)\s*\)", n):
        return "Turkish"
    return None


def thesis_of(name):
    n = name.lower()
    if re.search(r"non[- ]?thesis|without thesis|tezsiz", n):
        return False
    if re.search(r"thesis|tezli", n):
        return True
    return None


def program(**kw):
    """Uniform program record (missing fields -> None)."""
    base = {
        "name": None, "degree": None, "language": None, "faculty": None, "duration": None,
        "duration_unit": None, "thesis": None,
        "fees": {"currency": None, "per_year": None, "per_year_advance_payment": None, "per_term": None,
                 "whole_program": None, "whole_program_advance_payment": None, "notes": None},
        "audience": "international",
        "source_url": None,
        "extra": {},
    }
    fees = kw.pop("fees", {})
    base.update(kw)
    base["fees"].update({k: v for k, v in fees.items()})
    return base


def key(p):
    return "|".join(str(p.get(k) or "").lower() for k in ("degree", "faculty", "name", "language", "thesis", "audience"))


# ---------------------------------------------------------------- output + change tracking
def save(uni, info, programs, sources, notes=None):
    d = os.path.join(DATA, uni)
    os.makedirs(os.path.join(d, "history"), exist_ok=True)
    now = datetime.datetime.now().astimezone()
    out_path = os.path.join(d, "programs.json")
    old = None
    if os.path.exists(out_path):
        with open(out_path) as f:
            old = json.load(f)

    # make keys unique (same name can legitimately appear twice, e.g. two campuses)
    seen = {}
    for p in programs:
        k = key(p)
        seen[k] = seen.get(k, 0) + 1
        p["id"] = hashlib.sha1(f"{k}#{seen[k]}".encode()).hexdigest()[:12]

    result = {
        "university": info,
        "scraped_at": now.isoformat(timespec="seconds"),
        "sources": sources,
        "notes": notes,
        "count": len(programs),
        "programs": programs,
    }

    changes = {"checked_at": result["scraped_at"], "previous_run": old and old.get("scraped_at"),
               "added": [], "removed": [], "changed": []}
    if old:
        before = {p["id"]: p for p in old["programs"]}
        after = {p["id"]: p for p in programs}
        for i in after.keys() - before.keys():
            changes["added"].append(_label(after[i]))
        for i in before.keys() - after.keys():
            changes["removed"].append(_label(before[i]))
        for i in after.keys() & before.keys():
            a, b = after[i], before[i]
            diff = {}
            for f in ("duration", "duration_unit"):
                if a.get(f) != b.get(f):
                    diff[f] = {"was": b.get(f), "now": a.get(f)}
            for f in set(a["fees"]) | set(b["fees"]):
                if a["fees"].get(f) != b["fees"].get(f):
                    diff["fees." + f] = {"was": b["fees"].get(f), "now": a["fees"].get(f)}
            if diff:
                changes["changed"].append({**_label(a), "diff": diff})
        changes["summary"] = (f"+{len(changes['added'])} новых, -{len(changes['removed'])} удалённых, "
                              f"{len(changes['changed'])} изменённых")
    else:
        changes["summary"] = f"первый запуск: {len(programs)} программ"

    with open(out_path, "w") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    with open(os.path.join(d, "history", now.strftime("%Y-%m-%d_%H%M") + ".json"), "w") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    log_path = os.path.join(d, "changes.json")
    log = []
    if os.path.exists(log_path):
        with open(log_path) as f:
            log = json.load(f)
    log.insert(0, changes)
    with open(log_path, "w") as f:
        json.dump(log, f, ensure_ascii=False, indent=2)
    print(f"[{uni}] {len(programs)} программ · {changes['summary']}")
    return result


def _label(p):
    return {"name": p["name"], "degree": p["degree"], "language": p["language"], "faculty": p["faculty"],
            "fees": {k: v for k, v in p["fees"].items() if v is not None}}


DEGREE_WORDS = [
    (r"\bph\.?\s?d\b|doctora|doktora", "PhD"),
    (r"master|yüksek lisans|\bm\.?s\.?\b|\bmba\b", "Master"),
    (r"associate|vocational|ön ?lisans|meslek yüksekokulu|myo", "Associate"),
    (r"undergraduate|bachelor|lisans|faculty|fakülte", "Bachelor"),
]


def degree_from(text, default=None):
    t = (text or "").lower()
    for rx, d in DEGREE_WORDS:
        if re.search(rx, t):
            return d
    return default
