#!/usr/bin/env python3
"""Build a small, self-contained Playground review ZIP without publishing it.

Run: python3 scripts/build_playground_preview.py
Uses the same asset inliner as the full-portfolio preview. No dependencies.
"""
from pathlib import Path
import re
import zipfile

import build_preview as preview


class PlaygroundPage(preview.InlinePage):
    def handle_starttag(self, tag, attrs, self_closing=False):
        if tag == "a":
            attrs = [
                (key, "https://j3278wan.github.io/landscape-portfolio/"
                 if key == "href" and value == "index.html" else value)
                for key, value in attrs
            ]
        super().handle_starttag(tag, attrs, self_closing)


def main():
    preview.ASSETS.clear()
    preview.ASSET_KEYS.clear()
    document = PlaygroundPage(preview.DIST / "playground.html").document()

    def embed(match):
        asset = preview.ASSETS[match.group(1)]
        return f"data:{asset['mime']};base64,{asset['base64']}"

    document = re.sub(r"__JESSIE_(?:DATA|LINK)_(\d+)__", embed, document)
    document = re.sub(r"<title>.*?</title>", "<title>Unpublished Playground Preview — Jessie Wang</title>", document, count=1)
    output = preview.ROOT / "build"
    output.mkdir(exist_ok=True)
    html = output / "playground-studio-preview.html"
    html.write_text(document, encoding="utf-8")
    archive = output / "playground-studio-preview.zip"
    with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as bundle:
        bundle.write(html, html.name)
        bundle.write(preview.ROOT / "tests/fixtures/synthetic-backyard.png", "sample-backyard.png")
        bundle.writestr("START-HERE.txt", """Unpublished Planting Playground preview

1. Unzip this folder and open playground-studio-preview.html in a modern browser.
2. Try the Sample garden, or select Use my backyard photo.
3. Choose sample-backyard.png for a synthetic test garden, or your own local photo.
4. Search the shared library, select a plant, and click or tap the canvas.
5. Try AI plant finder: the default is a clearly labelled local demo, not a live AI model.

Photos stay in your browser. Refreshing clears the session.
This ZIP does not publish anything or change the live portfolio.
Back to portfolio opens the existing live website.
""")
    print(f"Created {html.relative_to(preview.ROOT)} ({html.stat().st_size:,} bytes)")
    print(f"Created {archive.relative_to(preview.ROOT)} ({archive.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
