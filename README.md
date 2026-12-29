# India Trade Atlas

[Explore the atlas](https://satishchandravat.github.io/india-trade-atlas/) or serve this directory with `python3 -m http.server 8790` and open http://localhost:8790/. This is the static Pages edition. The separate research workspace has its own Python server.

Run `python3 .github/verify.py` for offline consistency checks. With Chrome and Playwright installed, run `node .github/check.cjs http://localhost:8790/` for desktop and mobile tests. The news test needs a recent successful snapshot or network access.

[Priorities](IMPROVEMENT_TRACKER.md) · [Sources](DATA_SOURCES.md) · [Changes](CHANGELOG.md)

The news workflow targets 08:15, 14:15 and 20:15 IST. GitHub may delay runs. Inspect the [run history](https://github.com/satishchandravat/india-trade-atlas/actions/workflows/news.yml) or use Run workflow to retry. The browser checks for newer snapshots every 15 minutes. Editorial coverage and legal status need separate review.

The revised site uses index.html, atlas.css, atlas.js and history.json alongside the existing assets. Serve all files from the same directory. A direct comparison example is `?first=Singapore&second=ASEAN#compare` and a profile example is `?profile=Singapore#tracker`. See DATA_SOURCES.md for historical data rebuild steps. Browser checks use clipboard permissions on localhost.

### Release checks

After editing history.json, atlas.js or atlas.css run `python3 .github/assets.py` to refresh the content hashes, then `python3 .github/verify.py`. Version checks do not modify files. Include all three assets and index.html together in any approved release.

Run the same independent Playwright cases against both targets. A failing case produces a nonzero exit after the other cases run.

```sh
node .github/audit.cjs http://localhost:8790/
node .github/audit.cjs https://satishchandravat.github.io/india-trade-atlas/
```

## Writing for the Journal

Open the local site at `#studio` to write an article or thought. Choose a country or bloc to include it under Further reading in its guide. Leave the partner as General for cross-cutting pieces. Use blank lines between paragraphs and put headings on their own line starting with `## `. Add a blank line after each heading. Links in the source field must use HTTPS.

The local form remembers one draft in that browser on that exact origin. Download a backup before clearing browser data. The exported writing.json contains the new entry followed by the collection loaded when you opened the page. Review byline, date, sources and changes before merging it with the latest repository copy. Keep existing IDs stable for shared links. Run `python3 .github/assets.py` and `python3 .github/verify.py` and preview again. Replacing the file does not deploy the site. Test the local form with `node .github/journal-check.cjs http://localhost:8790/`.

The 18 guide pages are generated from the agreement register and research files. The two initial pieces carry the India Trade Atlas byline.
