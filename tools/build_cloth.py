"""
Makes the cloth again when the Gaza Health Ministry publishes a new list of names.

    pip install -r tools/requirements.txt
    python tools/build_cloth.py --date 2026-12-19

Downloads the list from Tech for Palestine and writes
    public/data/names.json        names, ages and the pattern of the cloth
    public/data/daily-names.json  366 children for the "name of the day" widget
    public/cloth.png              the cloth as a picture
and brings "names" in data/stats.json up to date.

The list also holds ID numbers and dates of birth. They are never written to this repository.
"""
import argparse
import json
import random
import urllib.request
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from patterns import BANDS, G, K, R, W

ROOT = Path(__file__).resolve().parent.parent
SOURCE = "https://data.techforpalestine.org/api/v3/killed-in-gaza.min.json"
NAKBA = "1948-05-14"
NO_AGE = 200
DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz"


def base36(n):
    text = ""
    while True:
        text = DIGITS[n % 36] + text
        n //= 36
        if n == 0:
            return text


def write_json(path, data, **options):
    path.write_text(json.dumps(data, ensure_ascii=False, **options), encoding="utf-8")


def read_people(records):
    """(age, born before the Nakba, sex, English name, Arabic name), youngest first."""
    people = []
    for r in records:
        born = r.get("dob") or ""
        age = NO_AGE if r.get("age") is None else r["age"]
        english = " ".join(r["en_name"].split()).replace("Abdullahallah", "Abdullah")
        people.append((age, "1900" < born < NAKBA, r["sex"], english, " ".join(r["name"].split())))
    return sorted(people, key=lambda p: p[0])


def pair_parts(english, arabic):
    """Splits a name into parts that match in both scripts, or keeps it whole if they do not."""
    e, a = english.split(), arabic.split()
    joined, i = [], 0
    while i < len(a):
        if len(a) > len(e) and i + 1 < len(a) and (a[i + 1] == "الله" or a[i] in ("ابو", "أبو")):
            joined.append(f"{a[i]} {a[i + 1]}")
            i += 2
        else:
            joined.append(a[i])
            i += 1
    if len(joined) == len(e):
        return list(zip(e, joined))
    if len(a) == len(e):
        return list(zip(e, a))
    return [(english, arabic)]


def encode_names(people):
    """Names repeat a lot, so each part is stored once and people point to it."""
    parts = [pair_parts(english, arabic) for *_, english, arabic in people]
    index = {part: i for i, (part, _) in enumerate(Counter(p for name in parts for p in name).most_common())}
    entries, ages = [], []
    for (age, elder, sex, *_), name in zip(people, parts):
        letter = "m" if sex == "m" else "f"
        entries.append((letter.upper() if elder else letter) + " ".join(base36(index[p]) for p in name))
        if ages and ages[-1][0] == age:
            ages[-1][1] += 1
        else:
            ages.append([age, 1])
    return {"ages": ages, "en": [e for e, _ in index], "ar": [a for _, a in index], "people": ";".join(entries)}


def weave(total, children, elders):
    """The pattern with exactly one stitch per person: red for children, green for people born before the Nakba."""
    rows = []
    for motif, height in BANDS:
        rows += [[motif(x, y, height) for x in range(W)] for y in range(height)]
        rows.append([0] * W)
    full = np.array(rows)

    # The lower edge is unfinished. Move it down until there are enough stitches, then unpick the surplus.
    for base in range(200, full.shape[0] - 28):
        random_edge = np.random.default_rng(7)
        wave = np.interp(np.arange(W), np.linspace(0, W, 41), random_edge.uniform(0, 1, 41))
        edge = base + np.round(wave * 26 + random_edge.uniform(0, 2, W)).astype(int)
        mask = np.arange(full.shape[0])[:, None] < edge[None, :]
        surplus = int(((full > 0) & mask).sum()) - total
        if surplus >= 0:
            break
    else:
        raise SystemExit("The cloth is too short for this many people. Add bands to BANDS in tools/patterns.py.")
    cloth = np.where(mask, full, 0)
    fray = np.random.default_rng(1948)
    near_edge = sorted(np.argwhere(cloth > 0).tolist(), key=lambda c: -(c[0] - edge[c[1]]) * 1000 + fray.integers(0, 999))
    for y, x in near_edge[:surplus]:
        cloth[y, x] = 0
    cloth = cloth[: int(np.argwhere(cloth > 0)[:, 0].max()) + 1]

    def recolour(old, new, count):
        cells = sorted((tuple(c) for c in np.argwhere(cloth == old)), key=lambda c: (-c[0], c[1]))
        for cell in cells[:count]:
            cloth[cell] = new

    green = int((cloth == G).sum())
    if green < elders:
        height = cloth.shape[0]
        beside = [
            (y, x)
            for y, x in map(tuple, np.argwhere(cloth == K))
            if any(0 <= y + a < height and 0 <= x + b < W and cloth[y + a, x + b] == G for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)))
        ]
        for cell in beside[: elders - green]:
            cloth[cell] = G
    else:
        recolour(G, K, green - elders)
    red = int((cloth == R).sum())
    recolour(R, K, red - children) if red > children else recolour(K, R, children - red)

    counts = [int((cloth == c).sum()) for c in (R, K, G)]
    if counts != [children, total - children - elders, elders]:
        raise SystemExit(f"The stitches do not match the people: {counts}")
    return cloth


def encode_pattern(cloth):
    flat, runs = cloth.reshape(-1).tolist(), []
    for value in flat:
        if runs and runs[-1][0] == value:
            runs[-1][1] += 1
        else:
            runs.append([value, 1])
    return {"width": W, "height": cloth.shape[0], "rle": "".join(".RKG"[v] + base36(n) for v, n in runs)}


def draw(cloth, path, size=6, scale=4):
    linen = (244, 244, 241)
    colours = {R: (206, 17, 38), K: (17, 17, 17), G: (0, 122, 61)}
    stitches = {}
    for key, colour in colours.items():
        n = size * scale
        image = Image.new("RGB", (n, n), linen)
        pen = ImageDraw.Draw(image)
        pen.rectangle([1, 1, n - 2, n - 2], fill=tuple(int(c * 0.86 + l * 0.14) for c, l in zip(colour, linen)))
        pen.line([(3, n - 4), (n - 4, 3)], fill=colour, width=9)
        pen.line([(3, 3), (n - 4, n - 4)], fill=tuple(min(255, int(c * 0.86 + 36)) for c in colour), width=8)
        stitches[key] = image.resize((size, size), Image.LANCZOS)
    picture = Image.new("RGB", (W * size, cloth.shape[0] * size), linen)
    for y, x in np.argwhere(cloth > 0):
        picture.paste(stitches[int(cloth[y, x])], (int(x) * size, int(y) * size))
    picture.quantize(64).save(path, optimize=True)


def main():
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("--date", required=True, help="date of the list, YYYY-MM-DD (see data.techforpalestine.org/updates)")
    options.add_argument("--file", type=Path, help="use a downloaded killed-in-gaza.min.json. Keep it outside the repository")
    args = options.parse_args()

    if args.file:
        records = json.loads(args.file.read_text(encoding="utf-8"))
    else:
        with urllib.request.urlopen(SOURCE, timeout=120) as response:
            records = json.load(response)
    people = read_people(records)
    children = [p for p in people if p[0] < 18]
    elders = sum(1 for p in people if p[1])

    stats_file = ROOT / "data/stats.json"
    stats = json.loads(stats_file.read_text(encoding="utf-8"))
    cloth = weave(stats["totals"]["killed"], len(children), elders)

    names = {"updated": args.date, "records": len(people), **encode_names(people), "pattern": encode_pattern(cloth)}
    write_json(ROOT / "public/data/names.json", names, separators=(",", ":"))
    chosen = random.Random(1948).sample([p for p in children if 3 <= len(p[3].split()) <= 5], 366)
    write_json(ROOT / "public/data/daily-names.json", [[p[3], p[4], p[0]] for p in chosen], separators=(",", ":"))
    draw(cloth, ROOT / "public/cloth.png")

    stats["names"] = {
        "date": args.date,
        "records": len(people),
        "children": len(children),
        "infants": sum(1 for p in people if p[0] == 0),
        "bornBefore1948": elders,
    }
    stats_file.write_text(json.dumps(stats, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(people)} names, {cloth.shape[1]} x {cloth.shape[0]} stitches. Now run: npm run validate")


if __name__ == "__main__":
    main()
