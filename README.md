# India Trade Atlas

[Explore the atlas](https://satishchandravat.github.io/india-trade-atlas/) or serve this directory with `python3 -m http.server 8790` and open http://localhost:8790/. This is the static Pages edition. The separate research workspace has its own Python server.

Run `python3 .github/verify.py` for offline consistency checks. With Chrome and Playwright installed, run `node .github/check.cjs http://localhost:8790/` for desktop and mobile tests. The news test needs a recent successful snapshot or network access.

[Priorities](IMPROVEMENT_TRACKER.md) · [Sources](DATA_SOURCES.md) · [Changes](CHANGELOG.md)

The news workflow targets 08:15, 14:15 and 20:15 IST. GitHub may delay runs. Inspect the [run history](https://github.com/satishchandravat/india-trade-atlas/actions/workflows/news.yml) or use Run workflow to retry. The browser checks for newer snapshots every 15 minutes. Editorial coverage and legal status need separate review.
