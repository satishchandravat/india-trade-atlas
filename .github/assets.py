"""Refresh static asset fingerprints in dependency order, or validate with --check."""
import argparse
from hashlib import sha256
from pathlib import Path
import re

parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
for source, asset in [('journal.js','writing.json'), ('index.html','journal.js'), ('index.html','land.json'), ('atlas.js','history.json'), ('index.html','atlas.css'), ('index.html','atlas.js')]:
    path = root/source
    version = sha256((root/asset).read_bytes()).hexdigest()[:12]
    before = path.read_text()
    after, count = re.subn((r'(?<=\./)' if asset=='writing.json' else '')+re.escape(asset)+r"""(?:\?v=[a-f0-9]+)?(?=['"])""", asset+'?v='+version, before)
    if count != 1:
        raise SystemExit(f'Expected one reference to {asset} in {source}')
    if before != after:
        if args.check:
            raise SystemExit(f'Stale {asset} reference. Run python3 .github/assets.py')
        path.write_text(after)
    print(asset,version)
