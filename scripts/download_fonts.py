# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""Download the latin subsets of the three UI fonts and emit a CSS manifest.

Run with: uv run scripts/download_fonts.py
Licences: Inter OFL-1.1, Instrument Serif OFL-1.1, JetBrains Mono OFL-1.1.
"""

from __future__ import annotations

import re
import urllib.request
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "fonts"
UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
)

FAMILIES = [
    # Sturdier, wider UI face: Plus Jakarta Sans is a humanist geometric with a
    # generous x-height, which reads better than Inter at 13–15 px on warm paper.
    ("Plus Jakarta Sans", "Plus+Jakarta+Sans:wght@400..700", "PlusJakartaSans"),
    # Display serif with real weight and optical size, so headlines are not hairline.
    ("Fraunces", "Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700", "Fraunces"),
    ("JetBrains Mono", "JetBrains+Mono:wght@400..600", "JetBrainsMono"),
]

BLOCK = re.compile(r"@font-face\s*\{(.*?)\}", re.S)
FIELD = re.compile(r"([a-z-]+)\s*:\s*([^;]+);")
LATIN = re.compile(r"U\+0000-00FF")


def parse_css(css: str) -> list[dict[str, str]]:
    out: list[dict[str, str]] = []
    for body in BLOCK.findall(css):
        face = {k.strip(): v.strip() for k, v in FIELD.findall(body)}
        if "src" in face:
            url = re.search(r"url\(([^)]+)\)", face["src"])
            if url:
                face["url"] = url.group(1)
        out.append(face)
    return out


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    manifest: list[str] = []
    for family, api, slug in FAMILIES:
        req = urllib.request.Request(
            f"https://fonts.googleapis.com/css2?family={api}&display=swap",
            headers={"User-Agent": UA},
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            css = resp.read().decode()
        faces = [f for f in parse_css(css) if LATIN.search(f.get("unicode-range", ""))]
        if not faces:
            raise SystemExit(f"no latin face for {family}")
        for face in faces:
            style = face.get("font-style", "normal")
            weight = face.get("font-weight", "400").replace(" ", "-")
            name = f"{slug}-{style}-{weight}.woff2"
            target = OUT / name
            urllib.request.urlretrieve(face["url"], target)
            manifest.append(f"{family} {style} {weight} -> {name} ({target.stat().st_size} B)")
            print(manifest[-1])

    (OUT / "MANIFEST.txt").write_text(
        "Downloaded from Google Fonts (latin subset). Licence: SIL OFL 1.1.\n"
        + "\n".join(manifest)
        + "\n"
    )


if __name__ == "__main__":
    main()
