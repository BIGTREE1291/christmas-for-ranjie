"""Build the small, self-hosted webfont set used by the Christmas letter.

What it does
------------
1. Downloads the LXGW WenKai Screen webfont package from npm and keeps only
   the unicode-range slices that contain glyphs actually used by the page.
2. Fetches tiny, text-subsetted Ma Shan Zheng / Cormorant Garamond / Caveat
   files from Google Fonts, so Chinese calligraphy and Latin display type work
   offline and without a third-party request at runtime.
3. Writes ``assets/fonts/fonts.css`` plus the .woff2 files and their licenses.

Usage
-----
    python tools/prepare_fonts.py

The network is only needed when rebuilding fonts (not when viewing the site).
"""

from __future__ import annotations

import hashlib
import re
import shutil
import string
import tarfile
import tempfile
import urllib.parse
import urllib.request
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
FONT_DIR = ROOT / "assets" / "fonts"
CACHE = Path(tempfile.gettempdir()) / "christmas-font-work"
NPM_TARBALL = (
    "https://registry.npmjs.org/lxgw-wenkai-screen-webfont/-/"
    "lxgw-wenkai-screen-webfont-1.7.0.tgz"
)
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)


def fetch(url: str, *, binary: bool = False, cache_name: str | None = None):
    """Small urllib wrapper. Optionally cache the response under CACHE."""
    cached = CACHE / cache_name if cache_name else None
    if cached and cached.exists() and cached.stat().st_size > 0:
        data = cached.read_bytes()
    else:
        request = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(request, timeout=90) as response:
            data = response.read()
        if cached:
            cached.parent.mkdir(parents=True, exist_ok=True)
            cached.write_bytes(data)
    return data if binary else data.decode("utf-8")


class VisibleText(HTMLParser):
    """Collect the words a visitor can actually see (or hear)."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []

    def handle_data(self, data):
        self.parts.append(data)

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in {"aria-label", "title", "alt", "placeholder"} and value:
                self.parts.append(value)


def visible_copy() -> str:
    source = (ROOT / "index.html").read_text(encoding="utf-8")
    parser = VisibleText()
    parser.feed(source)
    parts = parser.parts

    # Dynamic copy lives in JS strings. Pull double quoted and template strings,
    # ignoring comments. (The WISHES list and aria labels are all here.)
    js = (ROOT / "js" / "main.js").read_text(encoding="utf-8")
    for literal in re.findall(r'"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`', js):
        # Only the character inventory matters here; escaped quotes are fine.
        parts.append(literal)

    # A few pieces of copy come from CSS generated content.
    parts.append("✦—“”·…→↺↑")
    return "\n".join(parts)


def google_font_css(family: str, text: str) -> tuple[str, str]:
    """Return (css, cache-key). Keeps a cached copy to allow offline rebuilds."""
    query = urllib.parse.urlencode({"family": family, "text": text, "display": "swap"})
    url = f"https://fonts.googleapis.com/css2?{query}"
    # The cache key includes the requested text, so edits to the copy never
    # reuse a stale subset.
    digest = hashlib.sha256(text.encode("utf-8")).hexdigest()[:10]
    key = "google-" + re.sub(r"[^a-z0-9]+", "-", family.lower()).strip("-") + f"-{digest}.css"
    return fetch(url, cache_name=key), key


def local_faces_from_google(css: str, *, family: str, slug: str) -> list[str]:
    """Download each woff2 in a Google CSS reply and return local @font-face blocks."""
    faces: list[str] = []
    for index, block in enumerate(re.findall(r"@font-face\s*\{([^}]+)\}", css)):
        # Google's text-subset URLs are long /l/font?kit=… links; they do not
        # necessarily end in ".woff2" even though the format is woff2.
        url_match = re.search(r"url\((https://[^)]+)\)\s*format\(['\"]woff2['\"]\)", block)
        if not url_match:
            continue
        weight = (re.search(r"font-weight:\s*([^;]+);", block) or [None, "400"])[1].strip()
        style = (re.search(r"font-style:\s*([^;]+);", block) or [None, "normal"])[1].strip()
        suffix = f"{slug}-{weight}-{style}.woff2"
        digest = hashlib.sha256(url_match.group(1).encode("utf-8")).hexdigest()[:12]
        data = fetch(url_match.group(1), binary=True, cache_name=f"google-font-{digest}.woff2")
        (FONT_DIR / suffix).write_bytes(data)
        # Recreate a compact, local face. Ma Shan Zheng has only one; the Latin
        # families have a normal and italic cut.
        faces.append(
            "@font-face {\n"
            f'  font-family: "{family}";\n'
            f"  font-style: {style};\n"
            f"  font-weight: {weight};\n"
            "  font-display: swap;\n"
            f'  src: url("./{suffix}") format("woff2");\n'
            "}\n"
        )
    if not faces:
        raise RuntimeError(f"Google Fonts returned no woff2 for {family}")
    return faces


def prepare_lxgw(text: str) -> list[str]:
    tarball = CACHE / "lxgw-wenkai.tgz"
    if not tarball.exists():
        print("  downloading LXGW WenKai Screen package…")
        tarball.write_bytes(fetch(NPM_TARBALL, binary=True))

    extract_dir = CACHE / "lxgw-pkg"
    package = extract_dir / "package"
    if not (package / "lxgwwenkaiscreen.css").exists():
        extract_dir.mkdir(parents=True, exist_ok=True)
        with tarfile.open(tarball) as archive:
            archive.extractall(extract_dir)

    css = (package / "lxgwwenkaiscreen.css").read_text(encoding="utf-8")
    blocks = re.findall(r"@font-face\s*\{([^}]+)\}", css)

    faces = []
    for block in blocks:
        src = (re.search(r"url\('\./files/([^']+)'\)", block) or [None, ""])[1]
        # The final declaration in these blocks has no trailing semicolon.
        range_match = re.search(r"unicode-range:\s*([^;}]+)", block)
        if not src or not range_match:
            continue
        ranges = []
        for part in range_match.group(1).split(","):
            part = part.strip().lower()
            if "-" in part:
                start, end = part[2:].split("-", 1)
                ranges.append((int(start, 16), int(end, 16)))
            elif part.startswith("u+"):
                point = int(part[2:], 16)
                ranges.append((point, point))
        faces.append((src, ranges, block))

    # Every visible codepoint -> the slice that contains its glyph.
    wanted: set[str] = set(text) | set(string.printable[:94]) | {" "}
    needed: set[str] = set()
    missing: list[str] = []
    for ch in sorted(wanted, key=ord):
        point = ord(ch)
        if point < 0x20 or point == 0x7F:
            continue
        if ch in "\r\n\t":
            continue
        for src, ranges, _block in faces:
            if any(start <= point <= end for start, end in ranges):
                needed.add(src)
                break
        else:
            missing.append(f"{ch!r} U+{point:04X}")

    out_faces = []
    for src, _ranges, block in faces:
        if src not in needed:
            continue
        shutil.copyfile(package / "files" / src, FONT_DIR / src)
        # Rewrite the path if needed and keep the original unicode-range.
        cleaned = "\n".join(line.strip() for line in block.strip().splitlines())
        cleaned = re.sub(r"url\('\./files/([^']+)'\)", lambda m: f'url("./{m.group(1)}")', cleaned)
        out_faces.append(f"@font-face {{{cleaned}\n}}\n")

    shutil.copyfile(package / "OFL.txt", FONT_DIR / "OFL-LXGWWenKai.txt")
    # Drop slices that became unnecessary after a copy edit.
    for old_slice in FONT_DIR.glob("lxgwwenkaiscreen-subset-*.woff2"):
        if old_slice.name not in needed:
            old_slice.unlink()
    print(f"  LXGW WenKai: {len(needed)} slices cover {len(wanted)} requested characters")
    if missing:
        print(f"  not in font (browser fallback will handle): {', '.join(missing[:18])}")
    return out_faces


def main() -> None:
    FONT_DIR.mkdir(parents=True, exist_ok=True)
    CACHE.mkdir(parents=True, exist_ok=True)
    print("Preparing fonts…")
    text = visible_copy()

    lxgw_faces = prepare_lxgw(text)
    print("  fetching Google Fonts subsets (Ma Shan Zheng, Cormorant Garamond, Caveat)…")

    # Chinese calligraphy: include all visible characters so any future copy
    # tweak keeps its brush style. Google returns one small woff2.
    # The calligraphy cut is only used for Chinese display text, so asking for
    # non-ASCII glyphs keeps the request (and the resulting woff2) small.
    msz_text = "".join(
        ch for ch in sorted(set(text), key=ord) if ord(ch) > 0x7F and not ch.isspace()
    )
    msz_css, _ = google_font_css("Ma Shan Zheng", msz_text)
    msz_faces = local_faces_from_google(msz_css, family="Ma Shan Zheng", slug="mashanzheng")

    latin_chars = "".join(sorted(set(string.printable[:94]) | set("·—–…“”‘’−×"))).strip()
    corm_css, _ = google_font_css(
        "Cormorant Garamond:ital,wght@0,600;1,600", latin_chars
    )
    corm_faces = local_faces_from_google(
        corm_css, family="Cormorant Garamond", slug="cormorant-garamond"
    )

    caveat_css, _ = google_font_css("Caveat:wght@600", "P.S.")
    caveat_faces = local_faces_from_google(caveat_css, family="Caveat", slug="caveat")

    header = (
        '@charset "UTF-8";\n'
        "/* Self-hosted webfonts · built by tools/prepare_fonts.py\n"
        "   LXGW WenKai Screen © LXGW, SIL OFL 1.1 · Ma Shan Zheng © Ma Shan Zheng,\n"
        "   SIL OFL 1.1 · Cormorant Garamond © Christian Thalmann, SIL OFL 1.1 ·\n"
        "   Caveat © Impallari Type, SIL OFL 1.1.\n"
        "   Subset files are distributed under the same licenses (see OFL-*.txt). */\n\n"
    )
    (FONT_DIR / "fonts.css").write_text(
        header + "\n".join(lxgw_faces + msz_faces + corm_faces + caveat_faces),
        encoding="utf-8",
        newline="\n",
    )
    print("  wrote assets/fonts/fonts.css")
    print("Done.")


if __name__ == "__main__":
    main()
