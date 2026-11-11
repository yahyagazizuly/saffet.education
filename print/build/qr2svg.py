"""Turns a QR code PNG into a crisp vector SVG (one rect per dark module) for print."""
import sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("L")
w, h = im.size
px = im.load()
dark = lambda x, y: px[x, y] < 128
xs = [x for x in range(w) for y in range(0, h, 4) if dark(x, y)]
ys = [y for y in range(h) for x in range(0, w, 4) if dark(x, y)]
x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
# The top-left finder pattern is 7 modules wide: measure its first dark run
run = 0
while dark(x0 + run, y0 + 3):
    run += 1
mod = run / 7
n = round((x1 - x0 + 1) / mod)
# One path segment per horizontal run of dark modules, so there are no seams between modules
d = []
for r in range(n):
    c = 0
    while c < n:
        if dark(int(x0 + (c + 0.5) * mod), int(y0 + (r + 0.5) * mod)):
            start = c
            while c < n and dark(int(x0 + (c + 0.5) * mod), int(y0 + (r + 0.5) * mod)):
                c += 1
            d.append(f"M{start} {r}h{c - start}v1h-{c - start}z")
        else:
            c += 1
open(dst, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}"><path fill="#0b1630" d="{"".join(d)}"/></svg>')
print(src, "modules:", n)
