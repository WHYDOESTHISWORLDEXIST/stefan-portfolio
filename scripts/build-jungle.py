"""
Pixel-art jungle for the site, drawn from code with a fixed seed so it comes
out the same every run. Writes into public/:

  jungle.png         320x180 scene for the intro and the 404 page
  jungle-canopy.png  leaves and vines hanging down, tiles across the top of a page
  jungle-floor.png   ferns and grass growing up, tiles across the bottom of a page
  og.png             1200x630 card for link previews
  favicon.svg        a pixel mountain

The images are tiny on purpose: the browser scales them up with
image-rendering: pixelated, which keeps the hard square pixels.

Run with:  python scripts/build-jungle.py
"""

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "public"

C = {
    "sky0": (222, 234, 182), "sky1": (196, 220, 156), "sky2": (166, 200, 132),
    "far0": (128, 168, 114), "far1": (112, 152, 104),
    "mid0": (70, 120, 74), "mid1": (56, 102, 62), "midhi": (104, 150, 84),
    "trunk0": (98, 74, 50), "trunk1": (74, 55, 38),
    "near0": (34, 76, 46), "near1": (24, 58, 36), "nearhi": (64, 112, 58),
    "vine": (76, 126, 54), "vinehi": (120, 166, 74),
    "amber": (227, 163, 59), "red": (204, 92, 64), "birch": (246, 241, 228),
    "dirt0": (98, 70, 44), "dirt1": (78, 56, 36), "moss": (91, 122, 58),
}


def put(px, w, h, x, y, c):
    if 0 <= x < w and 0 <= y < h:
        px[x, y] = c


def blob(px, w, h, cx, cy, r, c, hi=None, rnd=None):
    """A canopy blob: a ragged disc, lit a little from the top left."""
    for y in range(int(cy - r - 2), int(cy + r + 3)):
        for x in range(int(cx - r - 2), int(cx + r + 3)):
            d = math.hypot(x - cx, (y - cy) * 1.15)
            edge = r + (rnd.random() - 0.5) * 2.2
            if d < edge:
                lit = hi and (x - cx) + (y - cy) < -r * 0.55 and rnd.random() < 0.75
                put(px, w, h, x, y, hi if lit else c)


def leaf(px, w, h, x0, y0, ang, length, width, c, rib, rnd):
    """A long pointed leaf with a midrib, like a banana or palm frond."""
    for s in range(int(length)):
        t = s / length
        half = width * math.sin(math.pi * min(1, t * 1.15)) * (1 - t * 0.35)
        cx = x0 + math.cos(ang) * s
        cy = y0 + math.sin(ang) * s + t * t * length * 0.25  # droops at the tip
        nx, ny = -math.sin(ang), math.cos(ang)
        for k in range(-int(half), int(half) + 1):
            if abs(k) == int(half) and rnd.random() < 0.4:
                continue
            put(px, w, h, round(cx + nx * k), round(cy + ny * k), c)
        put(px, w, h, round(cx), round(cy), rib)


def vine(px, w, h, x, y0, length, rnd, leafy=True):
    y = y0
    xf = float(x)
    while y < y0 + length:
        xf += (rnd.random() - 0.5) * 0.9
        put(px, w, h, round(xf), y, C["vine"])
        if leafy and rnd.random() < 0.22:
            side = 1 if rnd.random() < 0.5 else -1
            put(px, w, h, round(xf) + side, y, C["vinehi"])
            put(px, w, h, round(xf) + side * 2, y + 1, C["vine"])
        y += 1
    return round(xf), y


def fern(px, w, h, x, base, height, rnd, c, hi):
    """A fern: a curved stem with short leaflets on both sides."""
    lean = (rnd.random() - 0.5) * 1.4
    for s in range(height):
        t = s / height
        cx = x + lean * s * t
        cy = base - s
        put(px, w, h, round(cx), cy, c)
        if s % 2 == 0 and s > 1:
            n = max(1, int((1 - t) * 4))
            for k in range(1, n + 1):
                put(px, w, h, round(cx) - k, cy + (k > 2), hi if k == 1 else c)
                put(px, w, h, round(cx) + k, cy + (k > 2), hi if k == 1 else c)


def scene(w=320, h=180, seed=7):
    rnd = random.Random(seed)
    img = Image.new("RGB", (w, h))
    px = img.load()
    # Sky haze, dithered between bands.
    for y in range(h):
        t = y / h
        a, b, f = ("sky0", "sky1", t / 0.45) if t < 0.45 else ("sky1", "sky2", (t - 0.45) / 0.55)
        for x in range(w):
            px[x, y] = C[b] if ((x + y) % 2 == 0 and rnd.random() < f) or rnd.random() < f * 0.6 else C[a]
    # Light shafts from the top right.
    for y in range(h):
        for x in range(w):
            u = (x + y * 0.55) % 70
            if u < 6 and rnd.random() < 0.35 * (1 - y / h):
                r, g, b = px[x, y]
                px[x, y] = (min(255, r + 14), min(255, g + 14), min(255, b + 8))
    # Far trees.
    for i in range(16):
        cx = i * 22 + rnd.randint(-6, 6)
        top = rnd.randint(40, 70)
        for y in range(top, h):
            for dx in range(-1, 2):
                put(px, w, h, cx + dx, y, C["far1"])
        for _ in range(3):
            blob(px, w, h, cx + rnd.randint(-12, 12), top + rnd.randint(-6, 6), rnd.randint(9, 15), C["far0"], C["sky2"], rnd)
    # Middle trees with trunks.
    for i in range(9):
        cx = i * 38 + rnd.randint(-8, 8)
        top = rnd.randint(18, 48)
        tw = rnd.randint(3, 5)
        for y in range(top, h):
            for dx in range(tw):
                put(px, w, h, cx + dx, y, C["trunk1"] if dx == 0 or (y + dx) % 7 == 0 else C["trunk0"])
        for _ in range(4):
            blob(px, w, h, cx + rnd.randint(-16, 16), top + rnd.randint(-10, 8), rnd.randint(10, 17), C["mid1"], C["midhi"], rnd)
        blob(px, w, h, cx + 2, top - 4, 12, C["mid0"], C["midhi"], rnd)
    # Hanging vines across the canopy.
    for i in range(22):
        x = rnd.randint(0, w - 1)
        end = vine(px, w, h, x, 0, rnd.randint(30, 110), rnd)
        if rnd.random() < 0.3:
            put(px, w, h, end[0], end[1], C["amber"] if rnd.random() < 0.6 else C["red"])
    # Ground and ferns.
    for y in range(int(h * 0.82), h):
        for x in range(w):
            px[x, y] = C["near1"] if (x * 3 + y * 5) % 11 < 2 else C["near0"]
    for i in range(70):
        fern(px, w, h, rnd.randint(0, w), h - rnd.randint(0, 8), rnd.randint(10, 26), rnd, C["mid1"], C["nearhi"])
    # Big leaves framing the edges.
    for side in (0, 1):
        x0 = 0 if side == 0 else w - 1
        for _ in range(9):
            y0 = rnd.randint(-10, h)
            ang = (rnd.uniform(-0.6, 0.5) if side == 0 else math.pi + rnd.uniform(-0.5, 0.6))
            leaf(px, w, h, x0, y0, ang, rnd.randint(28, 58), rnd.randint(5, 9), C["near0"], C["nearhi"], rnd)
    for _ in range(6):
        x0 = rnd.randint(0, w)
        leaf(px, w, h, x0, -4, math.pi / 2 + rnd.uniform(-0.7, 0.7), rnd.randint(22, 40), rnd.randint(4, 7), C["near1"], C["near0"], rnd)
    # A few flowers.
    for _ in range(14):
        x, y = rnd.randint(0, w - 1), rnd.randint(int(h * 0.7), h - 2)
        c = C["amber"] if rnd.random() < 0.6 else C["red"]
        for dx, dy in ((0, 0), (1, 0), (0, 1), (-1, 0), (0, -1)):
            put(px, w, h, x + dx, y + dy, c if (dx or dy) else C["birch"])
    return img


def canopy(w=256, h=44, seed=11):
    rnd = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = img.load()
    edge = [0] * w
    y = 9.0
    for x in range(w):
        y += (rnd.random() - 0.5) * 2.4
        y = max(5, min(14, y))
        edge[x] = int(y)
    # Wrap the edge so the strip tiles without a seam.
    for x in range(12):
        t = x / 12
        edge[w - 12 + x] = round(edge[w - 12 + x] * (1 - t) + edge[0] * t)
    for x in range(w):
        for yy in range(edge[x]):
            px[x, yy] = C["near1"] + (255,) if (x + yy) % 5 else C["near0"] + (255,)
        px[x, edge[x]] = C["nearhi"] + (255,)
    for i in range(30):
        cx = rnd.randint(4, w - 5)
        blob(px, w, h, cx, rnd.randint(2, 9), rnd.randint(3, 6), C["near0"] + (255,), C["nearhi"] + (255,), rnd)
    for i in range(14):
        x = rnd.randint(2, w - 3)
        vine(px, w, h, x, edge[x], rnd.randint(8, h - edge[x] - 2), rnd)
    for i in range(10):
        x = rnd.randint(2, w - 3)
        leaf(px, w, h, x, edge[x] - 1, math.pi / 2 + rnd.uniform(-0.8, 0.8), rnd.randint(8, 16), rnd.randint(2, 3), C["near0"] + (255,), C["nearhi"] + (255,), rnd)
    return img


def floor(w=256, h=40, seed=5):
    rnd = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = img.load()
    for y in range(h - 6, h):
        for x in range(w):
            px[x, y] = (C["dirt1"] if (x * 7 + y * 3) % 9 < 3 else C["dirt0"]) + (255,)
    for x in range(w):
        px[x, h - 7] = C["moss"] + (255,)
        if rnd.random() < 0.5:
            px[x, h - 8] = C["nearhi"] + (255,)
    for i in range(34):
        x = rnd.randint(3, w - 4)
        fern(px, w, h, x, h - 7, rnd.randint(8, 26), rnd, C["near0"] + (255,), C["nearhi"] + (255,))
    for i in range(10):
        x = rnd.randint(3, w - 4)
        c = C["amber"] if rnd.random() < 0.6 else C["red"]
        yy = h - rnd.randint(10, 20)
        for dx in range(0, 1):
            for s in range(h - 7 - yy):
                put(px, w, h, x, yy + s, C["vine"] + (255,))
        for dx, dy in ((0, 0), (1, 0), (0, 1), (-1, 0), (0, -1)):
            put(px, w, h, x + dx, yy + dy, (c if (dx or dy) else C["birch"]) + (255,))
    return img


def og():
    base = scene(400, 210, seed=3).resize((1200, 630), Image.NEAREST)
    d = ImageDraw.Draw(base, "RGBA")
    d.rounded_rectangle((70, 150, 760, 480), radius=48, fill=(246, 241, 228, 238), outline=(31, 59, 44, 255), width=6)
    font_dir = Path("C:/Windows/Fonts")
    big = ImageFont.truetype(str(font_dir / "georgia.ttf"), 96)
    mid = ImageFont.truetype(str(font_dir / "georgia.ttf"), 38)
    small = ImageFont.truetype(str(font_dir / "georgiab.ttf"), 26)
    d.text((118, 190), "Stefan Cutler", font=big, fill=(31, 59, 44))
    d.text((122, 312), "Engineering student, Olin College", font=mid, fill=(91, 122, 58))
    d.rounded_rectangle((120, 386, 520, 438), radius=26, fill=(31, 59, 44))
    d.text((146, 397), "A résumé you can climb", font=small, fill=(246, 241, 228))
    base.save(OUT / "og.png", optimize=True)


def favicon():
    # 16x16 pixel mountain: pine tile, snow cap, a trail, a sun.
    grid = [
        "................",
        "............aa..",
        "............aa..",
        "................",
        ".......ww.......",
        "......wwww......",
        ".....wwrwww.....",
        "....swwwrwss....",
        "...sssssrssss...",
        "..ssssssrsssss..",
        ".gsssssrssssssg.",
        "ggggsssrsssggggg",
        "ggggggrggggggggg",
        "gGgggrgggGggggGg",
        "gGGgrgggGGGggGGG",
        "GGGGGGGGGGGGGGGG",
    ]
    colours = {"a": "#e3a33b", "w": "#f6f1e4", "s": "#8a9a8c", "r": "#c0603a", "g": "#5b7a3a", "G": "#2f5232"}
    rects = []
    for y, row in enumerate(grid):
        for x, ch in enumerate(row):
            if ch in colours:
                rects.append(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{colours[ch]}"/>')
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 18 18" shape-rendering="crispEdges">'
        '<rect x="-1" y="-1" width="18" height="18" rx="3" fill="#cfe3c0"/>' + "".join(rects) + "</svg>\n"
    )
    (OUT / "favicon.svg").write_text(svg, encoding="utf-8")


if __name__ == "__main__":
    scene().save(OUT / "jungle.png", optimize=True)
    canopy().save(OUT / "jungle-canopy.png", optimize=True)
    floor().save(OUT / "jungle-floor.png", optimize=True)
    og()
    favicon()
    print("wrote jungle.png, jungle-canopy.png, jungle-floor.png, og.png, favicon.svg")
