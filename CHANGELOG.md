# Changelog

Record completed project changes in reverse chronological order. Describe the date, what changed, and any material limitations. Future work belongs in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

## 2026-12-03 — Compare forecast direction and coverage

- Added positive, negative, mixed, and neutral direction labels and colors to the forecast side of comparison cards, independently of their review status. Kept teal for evidence and the existing blue forecast type on other pages.
- Added search and direction/status filters with coverage counts to keep the expanded Compare page navigable.
- Expanded from four to 42 comparisons covering all 34 archived predictions. Split several multi-claim forecasts, including four BLS occupational projections, into independently assessable items. Preserved the original comparison and entry IDs.
- Added ten selectively sourced observations and their ten source records (76 archive entries and 62 sources in total), and structured relevant existing metrics. The 2023–2025 BLS interim occupational comparisons use different projection vintages; other evidence often differs in geography, denominator or measure. Documented scope and limits on each card.
- Thirteen comparisons remain open and 29 have insufficient evidence for a verdict. No unsupported met/missed outcomes were assigned. The owner-maintained requirements and deferred History page are unchanged.

## 2026-12-03 — Timeline sound bites

- Added a concise editorial sound bite for each of the 66 entries and made it the prominent headline in both timeline modes. Full entry text remains available on expansion, with source links and entry detail URLs preserved.
- Added `sound_bite` to the entry schema and documented it for future entries.

## 2026-12-03 — Four-page website revamp

- Made Compare the homepage, added a searchable Archive, redesigned the two timeline views, and retained Dashboard with economic indicators and archive counts. Introduced the shared research publication design, navigation, and responsive layout.
- Migrated the 65 legacy records to `entries.json`, `sources.json`, and `comparisons.json` with matching schemas. Preserved all legacy IDs, URLs, excerpts, citation titles, retrieval dates, and notes. Normalized entry types, source formats, topics, and time windows.
- Added one BLS observation and primary citations from Axios, Stanford, and Gartner. Corrected the Amodei unemployment range from the original interview, retained the previous citation, and curated four open comparisons. The archive contains 66 records and cites 52 sources.
- Removed the obsolete CSV, previous flat JSON collection and schema, old page scripts, unused avatar, and superseded site structure document. Updated the tag utility and README to use the new data structure.
- Checked record references, schema constraints, archive filters, both timeline views, legacy detail links, and desktop/mobile layouts. History remains deferred. Changes are local for owner review.

## 2026-12-03 — Requirements and planning

- Recorded the owner's revised requirements, including social stability as a subject of interest and deferring the History page. Moved source references and release planning into `IMPLEMENTATION_PLAN.md`.
- Reviewed the existing 65-entry JSON collection, source metadata, CSV, and schema. Documented data inconsistencies and a proposed normalized model for sources, entries, and comparisons.
- Added this changelog and linked the planning and history documents from the project instructions.
- Documentation only. Website code and data remain unchanged pending review.
