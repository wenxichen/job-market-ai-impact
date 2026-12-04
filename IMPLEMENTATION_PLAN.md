# Implementation plan

The owner-maintained [REQUIREMENTS.md](REQUIREMENTS.md) defines the product. This document tracks implementation decisions and work. Record completed changes in [CHANGELOG.md](CHANGELOG.md).

## Current release

**Status:** Implemented locally on December 3, 2026, following owner approval. Ready for review.

- Prioritize the website revamp over collecting new data. Provide the first four pages (Compare, Timeline, Archive, Dashboard) and both timeline views, using the existing collection as the foundation. Keep the archive and existing detail links usable.
- Start Compare with three to five sourced examples. Prioritize entry-level work, layoffs, and job creation where suitable evidence is available.
- Review the existing data labels before using them in navigation, filters, or totals. Include labor market and productivity observations alongside layoff observations, and distinguish announced cuts from measured job losses.
- History is deferred. When the owner approves that page, start with a small number of sourced historical examples. Expand the dataset after the page structure, visual design, and comparison experience are established.

## Current data inventory

The migration retains all 65 original entry IDs and their archived citations, adds one BLS observation and three further primary-source citations, and introduces four curated comparisons. The live archive now contains 66 entries (34 predictions, 27 observations, and 5 announcements) and 52 distinct sources. The obsolete CSV, previous flat JSON collection, and its schema have been removed. Research notes remain available as supporting material.

| File | Contents |
| --- | --- |
| `sources.json` / `sources-schema.json` | 52 source records and their schema |
| `entries.json` / `entries-schema.json` | 66 archive records and their schema |
| `comparisons.json` / `comparisons-schema.json` | Four curated comparisons and their schema |

## Pre-migration audit

Snapshot reviewed December 3, 2026. Counts describe the current repository, not independently verified real-world outcomes.

| File | Contents and role |
| --- | --- |
| `predictions.json` (removed) | Former live JSON array of 65 records (65 unique IDs) from 2023–2026. All 65 had a source URL, title, excerpt and retrieval date. The records referenced 48 distinct URL strings across 32 hostnames. |
| `predictions-schema.json` (removed) | Former JSON Schema for individual prediction records. It predated several fields and categories in the collection. |
| `collection-template.csv` (removed) | Earlier 26-row collection; all 26 IDs already appeared in the JSON. |
| `research-batch-2022plus.md`, `research-ceo-gaps.md`, `research-ceo-timelines.md` | Research notes and source leads; the website does not load these files as data. |

Existing source coverage includes the World Economic Forum, IMF, ILO/UN News, Goldman Sachs, BLS, SEC, Anthropic, OpenAI, OECD, PwC, Yale Budget Lab, CNBC, Reuters, Axios, and other news and layoff trackers. The Stanford study is presently represented through secondary reporting. Ten exact URLs are cited by more than one record; one Davos article supports five records.

## Data model review before migration

The current JSON is a useful archive, but it needs a more consistent structure for Compare and the two timeline views.

| Finding | Proposed treatment |
| --- | --- |
| `data_category` is absent from the schema and from 45 records. The other 20 are tagged observations (18 layoffs, one labor market, one productivity). Several untagged entries, including Anthropic usage, Stanford, PwC, and Yale research, describe observations. | Give each entry an explicit type: prediction, observation, or announcement. Retain subject tags separately. Review ambiguous and mixed claims individually. |
| Of the 65 records, 41 contain at least one enum value outside the declared schema: 28 have an unrecognized `prediction_type`, 35 an unrecognized `source_type`, and 5 an unrecognized `speaker_type` (counts overlap). The schema describes an object while the live file contains an array of objects. | Align the schema with the collection and use consistent controlled labels. Validate every record and the array structure after migration. |
| `source_type` mixes formats (article, report page, press release) with provenance (primary, secondary). Repeated URLs sometimes have different titles or types. | Store source metadata once, with a consistent format. Record the source's relationship to the claim on each citation. |
| 30 entries have no `target_year`, including explicit relative horizons. Seventeen statement dates are only precise to a year or month. Some observations use `target_year` for their measurement period. | Preserve source date precision. Separate statement date, forecast target window, and observed period; retain the original horizon text and flag derived dates. |
| `metric_hint` is free text and records have no explicit links to evidence or resolution criteria. | Add structured metrics only for comparable claims and link predictions to evidence through curated comparison records. |

### JSON structure

Use three small JSON collections with stable IDs. Keep the website static. No database or separate ingestion system is needed for the revamp.

| File | Content |
| --- | --- |
| `sources.json` | Shared catalog of specific articles, interviews, reports, filings, datasets, or tracker pages. Each source has one stable ID, title, URL, publisher, format and publication date when known. |
| `entries.json` | The existing 65 entries migrated with their IDs intact plus a BLS observation, using a common entry structure. Each entry references one or more sources. |
| `comparisons.json` | Curated comparisons linking a specific prediction to observations or announcements, with the resolution criteria, evidence relationship, status, and review date. |

Fields:

- **Source:** `id`, `title`, `url`, `publisher`, `format`, `published_at` (when known). Use one format vocabulary for all source documents, including those found through the additional trackers.
- **Entry:** `id`, `entry_type`, `text`, `sound_bite` (a short, faithful editorial summary of up to 140 characters), `speaker_name`, `speaker_type`, `organization`, `date_made`, `topic_tags`, `affected_group`, `geography_scope`, `country`, `citations`, and optional `forecast_type`, `target_window`, `observed_period`, `metrics`, `notes`. Preserve `metric_hint` and `time_horizon_text` during migration as source context.
- **Citation:** `source_id`, `excerpt`, `excerpt_type` (quote, paraphrase, unknown), `relationship` (primary, secondary, unknown), `retrieved_at`. Keep the excerpt and retrieval date with the individual citation because readers may retrieve the same page at different times and cite different passages.
- **Target window / observed period:** `start`, `end`, `as_stated`; for a forecast target, include whether the dates were derived. Allow partial dates and unknown bounds instead of inventing precision.
- **Metric (optional):** metric name, value or range, unit, population, geography, period and baseline when applicable. Use only for claims with identifiable metrics; keep detailed qualifiers.
- **Comparison:** `id`, `prediction_id`, `claim` (the particular part being evaluated), `resolution_criteria`, `evidence` (entry IDs with direct, interim, or contextual relationships and relevant limitations), `status`, `reviewed_at`.

For example, the two existing Anthropic Economic Index entries can share a source ID for `https://www.anthropic.com/news/the-anthropic-economic-index`. The research team's usage breakdown can be classified as an observation, while the forward-looking statement remains a prediction. Their excerpts and retrieval metadata remain attached to the relevant entries. A comparison can link these or other entries when the evidence is relevant, without assigning a blanket verdict to a source or speaker.

### Migration approach

1. Review data classifications, date semantics and shared source metadata. Preserve all original entry IDs and source excerpts; resolve inconsistent metadata with existing evidence where possible, and retain uncertainty where needed.
2. Define schemas for the collections. Migrate all existing records, deduplicating exact source URLs and preserving citation metadata. Make `entries.json` the sole live entry dataset after switching all consumers. Remove the obsolete CSV and prior JSON/schema as requested by the owner; keep research notes with potential future sources.
3. Update the static pages and `consolidate_tags.py` together. Consolidate shared rendering and data loading into `app.js`; remove superseded page scripts. Preserve existing `prediction.html?id=...` links.
4. Populate a few curated comparisons using the existing collection first. Keep missing evidence or uncertain forecasts visible. Avoid inferring causation or a verdict from shared tags or coincident dates.

## Implementation sequence

- [x] Obtain owner approval of the requirements and agree on the data model.
- [x] Normalize the source and entry schema, migrate the existing collection, and reconcile classification across pages.
- [x] Establish the shared navigation, typography, palette, layout, and responsive chart and comparison styles.
- [x] Build Compare as the homepage with four examples and source links.
- [x] Rework Timeline with publication/report dates and forecast target windows; include a year jump bar and undated forecasts.
- [x] Add a concise sound bite for every timeline entry, with its original full text available on expansion.
- [x] Preserve the searchable Archive and existing detail links.
- [x] Revamp Dashboard using available data, with clear units, periods, and source labels.
- [x] Check the four-page navigation and data consistency before release.

## Follow-up tasks

- [ ] Expand curated comparisons to cover every sufficiently measurable archived prediction. Link relevant evidence, define resolution criteria, record its limitations, and update the comparison status as evidence becomes available.

## Local verification

- Checked declared schema constraints, unique IDs and URLs, references between source, entry and comparison records, and preservation of every legacy citation. A standalone JSON Schema validator was unavailable; the checks covered the constraints used by these schemas.
- Opened all four pages in the browser and exercised both timeline modes, archive search, entry type filtering, reset, and a legacy detail URL. Confirmed no horizontal overflow at a 390-pixel viewport on the four pages.
- Data coverage is still limited to the existing archive and a few selectively verified sources. The four comparisons remain open, and contextual evidence cannot settle the forecasts. History remains deferred.

## Additional source candidates

These websites are research leads. Add specific cited publications or datasets to the same JSON source catalog when a record uses them. A general tracker page can be a source if an entry directly cites it. Prefer its original evidence where available, and label product-specific usage data appropriately.

| Source | Potential use |
| --- | --- |
| [How fast is AI?](https://howfastis.ai/predictions) | AI predictions and documented outcomes |
| [Report AI — Forecast Scoreboard](https://report-ai.org/reports/ai-predictions-scoreboard/) | Forecasts, evaluation criteria and evidence |
| [Selekoa — Predictions on Record](https://selekoa.org/predictions/predictions-on-record) | Historical AI predictions |
| [Stanford AI Economic Indicators](https://digitaleconomy.stanford.edu/project/indicators/) | Employment trends by worker group and AI exposure |
| [Anthropic Economic Index](https://www.anthropic.com/economic-index#us-usage) | Claude usage by geography and occupation, automation and augmentation |
| [U.S. Bureau of Labor Statistics](https://www.bls.gov/) and [U.S. Census Business Trends and Outlook Survey](https://www.census.gov/hfp/btos.html) | Labor market indicators and business AI adoption |

## Deferred History research

| Source | Potential use |
| --- | --- |
| [Bank of England — Historical macroeconomic data](https://www.bankofengland.co.uk/statistics/research-datasets) | Historical British economic trends |
| [Cambridge University — Economies Past](https://www.economiespast.org/) | Historical occupational structure |
| [NBER — Historical Technology Adoption](https://www.nber.org/research/data/historical-cross-country-technology-adoption-hccta-dataset) and [New Frontiers](https://www.nber.org/papers/w30389) | Technology diffusion and emerging occupations |
| [Our World in Data — Working Hours](https://ourworldindata.org/working-more-than-ever) | Long-term changes in working hours |
