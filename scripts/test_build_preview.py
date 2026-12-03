"""Regression checks for assets, routes, and SVGs in the offline preview.

Run: python3 scripts/test_build_preview.py
Uses only Python's standard library; it does not change website files.
"""
import base64
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import xml.etree.ElementTree as ET

import build_preview as preview
from build_preview import DIST, InlinePage


def structure(element):
    # HTMLParser normalizes SVG tag/attribute casing; browsers restore it.
    return (
        element.tag.lower(),
        sorted((key.lower(), value) for key, value in element.attrib.items()),
        (element.text or "").strip(),
        [structure(child) for child in element],
    )


class PreviewSVGTests(unittest.TestCase):
    def round_trip(self, svg, page):
        parser = InlinePage(page)
        parser.feed(svg)
        parser.close()
        return ET.fromstring("".join(parser.parts))

    def test_self_closing_shapes_remain_siblings(self):
        svg = '<svg><g><path d="M0 0L2 2"/><circle cx="3" cy="3" r="1"/><path d="M4 4L6 6"/></g></svg>'
        result = self.round_trip(svg, DIST / "playground.html")
        self.assertEqual([child.tag for child in result[0]], ["path", "circle", "path"])
        self.assertTrue(all(len(child) == 0 for child in result[0]))

    def test_all_website_inline_svgs_preserve_structure(self):
        count = 0
        for page in DIST.rglob("*.html"):
            for index, svg in enumerate(re.findall(r"<svg\b[^>]*>.*?</svg>", page.read_text(), re.S)):
                with self.subTest(page=page.name, svg=index):
                    self.assertEqual(structure(ET.fromstring(svg)), structure(self.round_trip(svg, page)))
                count += 1
        self.assertGreater(count, 10, "Check the actual garden and page icons, not just a fixture.")


class PreviewCatalogTests(unittest.TestCase):
    def test_catalog_svg_is_embedded_in_standalone_output_with_routes(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            dist = root / "dist"
            (dist / "playground").mkdir(parents=True)
            (dist / "assets/plants").mkdir(parents=True)
            (dist / "projects").mkdir(parents=True)
            svg = '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 2L1 0L2 2"/></svg>'
            (dist / "assets/plants/fern.svg").write_text(svg, encoding="utf-8")
            (dist / "assets/playground").mkdir()
            bed_svg = '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0Q2 1 0 2Z"/></svg>'
            (dist / "assets/playground/bed-left.svg").write_text(bed_svg, encoding="utf-8")
            (dist / "playground/photo-editor.js").write_text("const bed = {asset:'assets/playground/bed-left.svg'}; const photo = 'blob:null/local-photo';", encoding="utf-8")
            catalog = '''window.PlaygroundPlants = [
{id:'fern', asset:'assets/plants/fern.svg', defaultWidth:0.18},
{"asset":"assets/plants/fern.svg"}, {'asset':'assets/plants/fern.svg'}
];'''
            catalog_path = dist / "playground/plant-catalog.js"
            catalog_path.write_text(catalog, encoding="utf-8")
            pages = {
                "home": "index.html",
                "poolside": "projects/pool-garden.html",
                "playground": "playground.html",
            }
            for filename in pages.values():
                (dist / filename).write_text('<html><head><title>Fixture</title></head><body></body></html>')
            (dist / "playground.html").write_text('''<html><head><title>Playground</title></head><body>
<img src="assets/plants/fern.svg" alt="Fern">
<script src="playground/plant-catalog.js"></script>
<script src="playground/photo-editor.js"></script>
<a href="index.html">Home</a><a href="projects/pool-garden.html#design">Poolside</a>
<a href="mailto:Jessie.wg718@Gmail.com">Email</a>
</body></html>''')
            routes = {str((dist / filename).resolve()): route for route, filename in pages.items()}
            with patch.multiple(preview, DIST=dist, PAGE_FILES=pages, ROUTES=routes, ASSETS={}, ASSET_KEYS={}):
                output = root / "preview.html"
                self.assertEqual(preview.build(output), (3, 2))

            # Inspect the actual single-file payload, not just the substitution
            # helper: it must include the SVG bytes and a token usable by the
            # existing browser-local URL expansion, with no dist/ dependency.
            document = output.read_text(encoding="utf-8")
            payload = re.search(r"const pages = (.*);\nconst assets = (.*);", document)
            self.assertIsNotNone(payload)
            bundled_pages, assets = map(json.loads, payload.groups())
            playground = bundled_pages["playground"]["html"]
            self.assertEqual(assets["0"]["mime"], "image/svg+xml")
            self.assertEqual(base64.b64decode(assets["0"]["base64"]).decode(), svg)
            self.assertIn("asset:'__JESSIE_DATA_0__'", playground)
            self.assertIn('"asset":"__JESSIE_DATA_0__"', playground)
            self.assertIn("'asset':'__JESSIE_DATA_0__'", playground)
            self.assertIn('src="__JESSIE_DATA_0__"', playground)
            self.assertNotIn("assets/plants/fern.svg", playground)
            self.assertNotIn("assets/playground/bed-left.svg", playground)
            self.assertIn("asset:'__JESSIE_DATA_1__'", playground)
            self.assertEqual(base64.b64decode(assets["1"]["base64"]).decode(), bed_svg)
            self.assertIn("'blob:null/local-photo'", playground)
            self.assertIn('href="#/home" data-preview-route="home"', playground)
            self.assertIn('data-preview-route="poolside" data-preview-section="design"', playground)
            self.assertIn('href="mailto:Jessie.wg718@Gmail.com"', playground)
            self.assertEqual(catalog_path.read_text(encoding="utf-8"), catalog)

    def test_only_known_local_asset_definitions_are_rewritten(self):
        with TemporaryDirectory() as directory:
            dist = Path(directory)
            (dist / "playground").mkdir()
            catalog_path = dist / "playground/plant-catalog.js"
            source = '''window.PlaygroundPlants = [
{asset: 'blob:null/photo-picker'},
{"asset": "data:image/svg+xml;base64,PHN2Zy8+"},
{'asset': 'https://example.com/fern.svg'}
];'''
            catalog_path.write_text(source, encoding="utf-8")
            other_script = dist / "playground/editor.js"
            other_source = "const example = {asset:'assets/plants/not-a-catalog-entry.svg'};"
            other_script.write_text(other_source, encoding="utf-8")
            with patch.multiple(preview, DIST=dist, ASSETS={}, ASSET_KEYS={}):
                self.assertEqual(preview.script_source(catalog_path, dist / "playground.html"), source)
                self.assertEqual(preview.script_source(other_script, dist / "playground.html"), other_source)
                self.assertEqual(preview.ASSETS, {})


if __name__ == "__main__":
    unittest.main()
