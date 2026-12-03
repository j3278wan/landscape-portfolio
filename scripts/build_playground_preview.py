#!/usr/bin/env python3
"""Package an offline Home + About + Contact + Playground review without publishing.
Run: python3 scripts/build_playground_preview.py
Images, styles and scripts are embedded. Other portfolio links open the live site.
"""
from html import escape
from urllib.parse import urlsplit
import re
import zipfile
import build_preview as preview

LIVE = 'https://j3278wan.github.io/landscape-portfolio/'
REVIEW_PAGES = ('index.html', 'about.html', 'contact.html', 'playground.html')

class ReviewPage(preview.InlinePage):
    def handle_starttag(self, tag, attrs, self_closing=False):
        if tag == 'a':
            values = dict(attrs)
            href = values.get('href', '')
            resource = preview.local_path(href, self.path) if href else None
            if resource:
                relative = resource.relative_to(preview.DIST).as_posix()
                suffix = '#' + urlsplit(href).fragment if urlsplit(href).fragment else ''
                values['href'] = (relative if relative in REVIEW_PAGES else LIVE + relative) + suffix
            serialized = ''.join(f' {key}' if value is None else f' {key}="{escape(value, quote=True)}"' for key, value in values.items())
            self.parts.append(f'<a{serialized}>')
            return
        super().handle_starttag(tag, attrs, self_closing)

    def append_scripts(self):
        if not self.inserted_scripts:
            self.parts.extend(preview.script_element(source) for source in self.scripts)
            self.inserted_scripts = True


def main():
    preview.ASSETS.clear()
    preview.ASSET_KEYS.clear()
    documents = {name: ReviewPage(preview.DIST / name).document() for name in REVIEW_PAGES}
    def embed(match):
        asset = preview.ASSETS[match.group(1)]
        return f"data:{asset['mime']};base64,{asset['base64']}"
    output = preview.ROOT / 'build' / 'portfolio-studio-preview'
    output.mkdir(parents=True, exist_ok=True)
    for name, document in documents.items():
        document = re.sub(r'__JESSIE_(?:DATA|LINK)_(\d+)__', embed, document)
        document = document.replace('<title>', '<title>Unpublished preview · ', 1)
        (output / name).write_text(document, encoding='utf-8')
    archive = output.parent / 'portfolio-studio-preview.zip'
    with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as bundle:
        for name in documents:
            bundle.write(output / name, name)
        bundle.write(preview.DIST / 'assets/playground/example-backyard.png', 'sample-backyard.png')
        bundle.write(preview.DIST / 'assets/REACT-BITS-LICENSE.txt', 'REACT-BITS-LICENSE.txt')
        bundle.write(preview.DIST / 'vendor/THREE-LICENSE.txt', 'THREE-LICENSE.txt')
        bundle.writestr('START-HERE.txt', '''Unpublished Home + About + Contact + Planting Playground preview

1. Unzip this folder and open index.html. This is the NEW homepage preview.
2. A few white particles drift along the JESSIE WANG letter edges. Move over the name for local movement and a gentle spring return. Reduced-motion mode keeps it still.
3. Open About. Drag the graduation photo card beyond its original column, tap it to flip, or use Reset to return it to its starting position. If 3D is unavailable, the ordinary portrait remains visible.
4. Open Contact for email, phone, LinkedIn and GitHub links. These links open the relevant app or external website.
5. Practice in Example backyard, or select Use my backyard photo.
6. sample-backyard.png is an AI-generated example based on a supplied reference, not a client project photograph.
7. Watch 50s guide opens the real interface recording, with playback controls.
8. Surprise me applies the finished design to Example backyard. Edit the plants or use Undo to restore your previous example layout. Your own photo is kept separately.
9. Plant finder defaults to a labelled local demo, not a live AI model.

Keep index.html, about.html, contact.html and playground.html together.
Home, About, Contact and Playground links stay in this preview.
Back to portfolio returns to its homepage. Project links open the existing live portfolio.
The live website does not include these unpublished changes yet.
Photos you select in Playground stay in your browser. Refreshing clears the session.
React Bits and Three.js license notices are included in this folder.
''')
    print(f'Created {output.relative_to(preview.ROOT)}/: {", ".join(documents)}')
    print(f'Created {archive.relative_to(preview.ROOT)} ({archive.stat().st_size:,} bytes)')

if __name__ == '__main__':
    main()
