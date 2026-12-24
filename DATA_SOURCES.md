# Sources and limits

- Agreement dates and notes are a register snapshot. Follow the numbered links in the site's Sources section and the treaty links for each entry. ICEGATE codes are lookup aids.
- EU chapters use chapters.json and SHA-256 named PDFs. The EU schedule rows in research.json link to European Commission CIRCABC PDFs by direction and page. Negotiated rates are scenarios.
- [UK Treaty Series 30/2026](https://www.gov.uk/government/publications/ukindia-comprehensive-economic-and-trade-agreement-ts-no302026) provides the India schedule in volumes 1–3 and grouped UK entries in volume 3, PDF pages 414–439. UK search includes 12,090 numbered Indian entries with two additional split rows and 246 UK groups. UK groups have no inferred base rate. Page numbers are PDF positions. Eligibility, amendments, quotas and product exceptions require the underlying texts.
- To rebuild from the research workspace, download the first three URLs in .github/uk.txt as sources/uk1of4.pdf through sources/uk3of4.pdf. Copy the URL list to sources/uk.txt. With PyMuPDF installed, run extract_uk.py once per volume with argument 1, 2 or 3, then build_uk.py. The scripts assume the Pages checkout at github-pages/india-trade-atlas. Headerless page handling is specific to this edition.
- UN Comtrade 2024 merchandise values are in US dollars. Bars compare exports and imports for the same partner. These values do not measure the impact of a treaty.
- Automated links in headlines.json come from Google News RSS and publisher feeds listed in .github/refresh.py. Coverage depends on availability and keyword matching. Timestamps report checks, not publication dates. Curated articles and public statements are separate.

## Annual merchandise series and composition

Retrieved 24 December 2026 IST from [UN Comtrade](https://comtradeplus.un.org/). API base `https://comtradeapi.un.org/public/v1/preview/C/A/HS`. Annual totals use `?period=2023&reporterCode=699&cmdCode=TOTAL&flowCode=X%2CM` with one request per year for 2019–2023. The 2024 series uses the unchanged research.json. For composition use `?period=2024&reporterCode=699&cmdCode=AG2&partnerCode=702&flowCode=X%2CM` for each partner code listed in .github/history.py. Use current USD primaryValue, India as reporter, customs C00, all transport modes and no second partner.

Save totals as atlasYYYY and chapters as hsNNN (unpadded partner number) alongside the research workspace's partners.json and hs.json. Run `python3 .github/history.py PATH_TO_INPUTS` from the Pages directory then `python3 .github/verify.py`. Source revisions may produce different totals. Responses at the preview limit are rejected. Each country's chapter sums must reproduce both published 2024 flows to within USD 1. Shares use reported two-way flows and HS section chapter ranges, with special codes outside 01–97 grouped separately. These are commodity groups, not industry output.

The comparison uses the full calendar years immediately before and after a dated implementation, excluding the start year even for January starts. It does not use renewal dates or impute missing observations. Changes are descriptive.
