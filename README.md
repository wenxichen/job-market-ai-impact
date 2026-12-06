# AI Job Market Predictions

A public archive of forecasts, observations, and announcements about AI and work, with curated comparisons against dated evidence.

## Project documents

- [Requirements](REQUIREMENTS.md) — owner-maintained product specification
- [Implementation plan](IMPLEMENTATION_PLAN.md) — engineering decisions and research leads
- [Changelog](CHANGELOG.md) — completed updates
- [Agent instructions](AGENTS.md) — rules for working on the project

## Website pages

- `index.html` — Compare, the homepage
- `timeline.html` — chronology by reported date or forecast target
- `archive.html` — searchable collection
- `dashboard.html` — economic indicators and archive statistics
- `prediction.html?id=...` — existing entry detail links

The site uses shared `styles.css` and `app.js`, with no build step.

## Data

- `sources.json` ([schema](sources-schema.json)) — cited publications, interviews, reports, and datasets
- `entries.json` ([schema](entries-schema.json)) — predictions, observations, and announcements with citations to source IDs
- `comparisons.json` ([schema](comparisons-schema.json)) — curated forecast evaluations referencing entry and metric IDs

Use stable IDs when adding records. Retain the original wording or an identified paraphrase and its source. Include a faithful `sound_bite` of up to 140 characters for the timeline. Keep forecast windows and observed periods distinct. Source candidates and research notes are supporting material for future collection.

For comparisons, record a forecast's `direction` and descriptive `direction_label` separately from its review `status`. A positive direction indicates growth or other beneficial labor-market effects; a negative direction indicates job loss or other adverse effects (including rising unemployment). Mixed or neutral claims should not be forced into either category.

## Local preview

From this folder, run:

```bash
python3 -m http.server 4173
```

Open <http://127.0.0.1:4173/>. Use the navigation links to browse all four pages.
