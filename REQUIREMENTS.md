# Website revamp requirements

This document is maintained by the project owner. Agents may use it as a reference and suggest changes for the owner to apply. See [AGENTS.md](AGENTS.md) for the editing rule.

## Goal

Help readers answer three questions about AI and the job market: 
- What did people predict?
- When did they expect it to happen? 
- What has happened so far?

Place these developments in the historical context of technological revolutions and examine how changes in technology affect workers, productivity, wages, the distribution of economic gains, and social stability.

## Site navigation

| Page | Purpose | Requirements |
| --- | --- | --- |
| Compare | Follow individual forecasts against the evidence. This is the homepage. | Show a curated set of comparisons with the speaker, claim, date made, target window, and current status. Put the prediction and evidence side by side on wide screens and stack them on narrow screens. Link to the original claim and the evidence. Explain what would settle the forecast when there is a measurable test. |
| Timeline | Browse when claims and observations appeared and when forecasts come due. | Offer **When it was said or reported** and **When it was expected** views. Group entries by year, provide year jump links, and distinguish forecasts from observations with text labels. The target view shows forecasts, preserves date ranges, and includes a **No stated deadline** group. |
| Archive | Search the full source record. | Keep all existing entries available, including observations and claims without measurable outcomes. Keep search and filters for topics, speakers or speaker types, geography, dates, and entry type. Entry details show the original source and quote or faithful paraphrase. |
| Dashboard | Explore patterns across the collection and available economic evidence. | Keep the dashboard as a separate page in primary navigation. Summarize entries by year, category, and topic. Label archive counts as counts of records. Present available labor market and AI adoption indicators with their source, geography, unit, and reporting period. |
| History (TODO) | Compare the AI revolution with earlier technological revolutions. | Begin with the British Industrial Revolution. Explore technology adoption, occupational change, productivity, real wages, and the distribution of gains between labor and capital. Use sourced historical examples and charts where comparable data is available. Expand to later revolutions over time. |

Use consistent navigation links for all implemented pages throughout the site. Keep existing entry detail URLs working.

## Visual direction

- Take inspiration from [How fast is AI?](https://howfastis.ai/ai): a chart-focused research publication with question-based headings, concise explanations, clear sources, and visible update dates.
- Develop an original visual identity around technology, labor, and capital. Use a warm off-white background, serif headings, clean sans-serif body text, generous spacing, and a consistent visual hierarchy.
- Use blue for predictions and technological progress, teal for observed labor market outcomes, and amber for capital, investment, and economic returns. Reinforce colors with text labels and chart annotations.
- Make timelines, comparisons, and charts easy to scan on desktop and mobile. Keep the navigation and visual language consistent across all implemented pages.

## Historical comparisons

>NOTE: Leave it blank, do not add the history page for now

- Start with a focused comparison between the British Industrial Revolution and the AI revolution. Consider later additions covering electrification and mass production, computing, and the internet.
- Ask how quickly technologies spread, which occupations changed, how productivity and real wages evolved, and who received the economic gains.
- Preserve the geography, period, metric definitions, and limitations of historical evidence. Use indexed charts with an explicit baseline only where the series support a meaningful comparison. Present historical parallels as context for interpreting current developments.

## Evidence and editorial rules

- Preserve the claim's original meaning, qualifications, date, and source. Distinguish a forecast, a company announcement, and a measured observation.
- Store the date a claim was made, its target window, and the date or period covered by the evidence as separate fields. Preserve the source's date precision and label any derived window.
- Link each comparison to specific evidence. Label evidence that directly measures the claim separately from context or interim readings. Prefer original interviews, research, filings, and official statistics.
- Compare values directly when the metric, population, geography, and period align. Describe the limits of the evidence alongside the result, including whether it establishes that AI caused the change.
- Use **Still open** while a forecast window is open, **Met** or **Missed** when the evidence supports that conclusion under the stated test, and **Insufficient evidence** when the result cannot be determined. Keep claims without a clear test in the archive and label them accordingly wherever they appear in Compare.
