"use strict";

const ENTRY_TYPES = ["prediction", "observation", "announcement"];
const LABELS = {
  prediction: "Prediction",
  observation: "Observation",
  announcement: "Announcement",
  ceo: "CEO",
  institution_leader: "Institution leader",
  "job-displacement": "Job displacement",
  "job-transformation": "Job transformation",
  "automation-ai-exposure": "Automation & AI exposure",
  "productivity-augmentation": "Productivity & augmentation",
  "job-creation": "Job creation",
  "labor-market-shifts": "Labor market shifts",
  "skills-retraining": "Skills & retraining",
  "ai-adoption": "AI adoption",
  "future-work-policy": "Future of work & policy",
  "global-labor-market": "Global labor market",
  "agi-superintelligence": "AGI & superintelligence",
  still_open: "Still open",
  met: "Met",
  missed: "Missed",
  insufficient_evidence: "Insufficient evidence",
  direct: "Direct evidence",
  interim: "Interim reading",
  contextual: "Related evidence",
};

const $ = (id) => document.getElementById(id);
const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
});
const monthFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric", month: "short", timeZone: "UTC",
});

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function label(value) {
  if (LABELS[value]) return LABELS[value];
  return String(value || "").replace(/[_-]/g, " ").replace(/^\w/, (char) => char.toUpperCase());
}

function formatDate(value) {
  if (!value) return "Date not specified";
  if (/^\d{4}$/.test(value)) return value;
  const isMonth = /^\d{4}-\d{2}$/.test(value);
  const fullDate = isMonth ? value + "-01" : value;
  const date = new Date(fullDate + "T00:00:00Z");
  if (Number.isNaN(date.getTime())) return value;
  return (isMonth ? monthFormatter : dateFormatter).format(date);
}

function yearOf(date) {
  return date ? date.slice(0, 4) : "";
}

function newestFirst(a, b) {
  return (b.date_made || "").localeCompare(a.date_made || "");
}

function unique(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => label(a).localeCompare(label(b)));
}

function windowLabel(window) {
  if (!window?.end) {
    return window?.start ? "From " + formatDate(window.start) + " · no stated deadline" : "No stated deadline";
  }
  if (window.start && window.start !== window.end) {
    return formatDate(window.start) + " – " + formatDate(window.end);
  }
  return "By " + formatDate(window.end);
}

function targetLabel(entry) {
  return windowLabel(entry.target_window) + (entry.target_window?.derived ? " (derived)" : "");
}

function byline(entry) {
  const organization = entry.organization;
  return escapeHtml(entry.speaker_name) +
    (organization && !entry.speaker_name.toLowerCase().includes(organization.toLowerCase()) ? " · " + escapeHtml(organization) : "");
}

function detailUrl(entry) {
  return "prediction.html?id=" + encodeURIComponent(entry.id);
}

function archiveUrl(filters = {}) {
  const query = new URLSearchParams(filters).toString();
  return "archive.html" + (query ? "?" + query : "");
}

function kindBadge(type) {
  return '<span class="kind kind-' + escapeHtml(type) + '">' + escapeHtml(label(type)) + '</span>';
}

function legend(types = ENTRY_TYPES) {
  return types.map((type) =>
    '<span class="legend-item"><span class="legend-dot dot-' + type + '" aria-hidden="true"></span>' +
    escapeHtml(label(type)) + '</span>'
  ).join("");
}

function sourceLink(source, linkText = source?.publisher) {
  if (!source) return "";
  const url = new URL(source.url);
  if (!["http:", "https:"].includes(url.protocol)) return "";
  return '<a href="' + escapeHtml(url.href) + '" target="_blank" rel="noopener noreferrer" title="' +
    escapeHtml(source.title) + '">' + escapeHtml(linkText) + ' <span aria-hidden="true">↗</span></a>';
}

function sourceFor(entry, data, metric) {
  return data.sourcesById.get(metric?.source_id || entry.citations[0]?.source_id);
}

function sourceLinks(entry, data, metric, includeDetail = true) {
  const source = sourceFor(entry, data, metric);
  return '<div class="source-links">' + sourceLink(source) +
    (includeDetail ? '<a href="' + detailUrl(entry) + '">Entry details →</a>' : "") + '</div>';
}

function renderCitations(entry, data) {
  return '<div class="citation-list">' + entry.citations.map((citation) => {
    const source = data.sourcesById.get(citation.source_id);
    const excerptLabel = { quote: "Quotation", paraphrase: "Paraphrase", unknown: "Archived excerpt" }[citation.excerpt_type];
    return '<div class="citation">' + sourceLink(source, source?.title) +
      '<p>' + escapeHtml(source?.publisher) + ' · ' + escapeHtml(label(source?.format)) +
      ' · ' + escapeHtml(label(citation.relationship)) + ' source' +
      (source?.published_at ? ' · Published ' + formatDate(source.published_at) : "") +
      ' · Retrieved ' + formatDate(citation.retrieved_at) + '</p>' +
      (citation.reported_title ? '<p>Original archive citation title: ' + escapeHtml(citation.reported_title) + '</p>' : "") +
      (citation.excerpt ? '<p><strong>' + excerptLabel + ':</strong> ' + escapeHtml(citation.excerpt) + '</p>' : "") +
      '</div>';
  }).join("") + '</div>';
}

function renderTags(entry) {
  return '<div class="tag-list">' + entry.topic_tags.map((tag) =>
    '<a class="tag" href="' + escapeHtml(archiveUrl({ topic: tag })) + '">' + escapeHtml(label(tag)) + '</a>'
  ).join("") + '</div>';
}

function metricValue(metric) {
  const format = (value) => {
    if (Math.abs(value) >= 1000000 && ["jobs", "FTEs"].includes(metric.unit)) return numberFormat.format(value / 1000000) + "M";
    return numberFormat.format(value);
  };
  const value = typeof metric.value === "number" ? format(metric.value) :
    format(metric.value.min) + "–" + format(metric.value.max);
  if (metric.unit === "percent") return value + "%";
  if (metric.unit === "percentage_points") return value + " pp";
  return value;
}

function metricHeadline(metric) {
  if (!metric) return "";
  const suffix = ["percent", "percentage_points"].includes(metric.unit) ? "" :
    '<span class="metric-unit"> ' + escapeHtml(metric.unit) + '</span>';
  return '<p class="metric-value">' + escapeHtml(metricValue(metric)) + suffix + '</p>' +
    '<p class="metric-name">' + escapeHtml(metric.name) + '</p>' +
    '<p class="metric-context">' + escapeHtml(metric.geography) + ' · ' + escapeHtml(metric.period) + '</p>';
}

function metricById(entry, metricId) {
  return (entry.metrics || []).find((metric) => metric.id === metricId);
}

function renderOverview(data, page) {
  const count = (type) => data.entries.filter((entry) => entry.entry_type === type).length;
  const items = page === "compare" ? [
    [data.comparisons.length, "Curated comparisons"],
    [new Set(data.comparisons.map((comparison) => comparison.prediction_id)).size + " / " + count("prediction"), "Archived predictions covered"],
    [data.entries.length, "Archive records"],
    [data.sources.length, "Cited sources"],
  ] : [
    [data.entries.length, "Archive records"],
    [count("prediction"), "Predictions"],
    [count("observation"), "Observations"],
    [count("announcement"), "Announcements"],
  ];
  $("overview").innerHTML = items.map(([value, text]) =>
    '<div class="overview-item"><strong>' + (typeof value === "number" ? numberFormat.format(value) : escapeHtml(value)) + '</strong><span>' + text + '</span></div>'
  ).join("");
}

function renderRangeComparison(predictionMetric, evidence, data) {
  const interim = evidence.find((item) => item.relationship === "interim" || item.relationship === "direct");
  if (!predictionMetric || !interim || predictionMetric.unit !== "percent" ||
      typeof predictionMetric.value === "number") return "";
  const actualMetric = metricById(data.entriesById.get(interim.entry_id), interim.metric_id);
  if (!actualMetric || actualMetric.id !== predictionMetric.id || actualMetric.unit !== predictionMetric.unit ||
      actualMetric.geography !== predictionMetric.geography || typeof actualMetric.value !== "number") return "";
  const { min, max } = predictionMetric.value;
  if (min < 0 || actualMetric.value < 0 || max <= 0) return "";
  const ceiling = Math.ceil(Math.max(max, actualMetric.value) / 5) * 5;
  const pct = (value) => (value / ceiling * 100).toFixed(3) + "%";
  return '<div class="range-comparison"><figure>' +
    '<figcaption>' + escapeHtml(actualMetric.name) + ' · ' + escapeHtml(actualMetric.period) + ': ' + escapeHtml(metricValue(actualMetric)) +
    ' · Forecast range: ' + escapeHtml(metricValue(predictionMetric)) + '</figcaption>' +
    '<div class="range-axis" aria-hidden="true" style="--start:' + pct(min) + ';--end:' + pct(max) + ';--actual:' +
    pct(actualMetric.value) + '"><span class="range-band"></span><span class="range-dot"></span></div>' +
    '<div class="range-ticks" aria-hidden="true"><span>0%</span><span>' + ceiling + '%</span></div>' +
    '<div class="legend"><span class="legend-item"><span class="legend-dot dot-forecast-direction"></span>Scenario range</span>' +
    '<span class="legend-item"><span class="legend-dot dot-observation"></span>Observed reading</span></div></figure></div>';
}

function renderCompare(data) {
  renderOverview(data, "compare");
  const search = $("comparisonSearch");
  const direction = $("comparisonDirection");
  const status = $("comparisonStatus");
  const totalPredictions = data.entries.filter((entry) => entry.entry_type === "prediction").length;
  const directions = ["positive", "negative", "mixed", "neutral"];
  function renderCard(comparison) {
    const entry = data.entriesById.get(comparison.prediction_id);
    const forecastMetric = metricById(entry, comparison.prediction_metric_id);
    const evidence = comparison.evidence.map((item) => {
      const observed = data.entriesById.get(item.entry_id);
      const metric = metricById(observed, item.metric_id);
      return '<div class="evidence-row"><span class="evidence-label evidence-label-' + escapeHtml(item.relationship) +
        '">' + escapeHtml(label(item.relationship)) + '</span><p class="byline"><strong>' +
        byline(observed) + '</strong> · ' + formatDate(observed.date_made) + '</p>' +
        (metric ? metricHeadline(metric) : '<p class="claim-text">' + escapeHtml(observed.text) + '</p>') +
        '<p class="evidence-note">' + escapeHtml(item.note) + '</p>' + sourceLinks(observed, data, metric) + '</div>';
    }).join("");
    const outlook = directions.includes(comparison.direction) ? comparison.direction : "neutral";
    return '<article class="comparison direction-' + outlook + '" id="comparison-' + escapeHtml(comparison.id) + '">' +
      '<header class="comparison-header"><div><h3>' + escapeHtml(comparison.title) + '</h3>' +
      '<p class="byline"><strong>' + byline(entry) + '</strong> · ' + formatDate(entry.date_made) + '</p></div>' +
      '<span class="status status-' + escapeHtml(comparison.status) + '">' + escapeHtml(label(comparison.status)) + '</span></header>' +
      '<div class="comparison-columns"><div class="compare-side forecast-side"><div class="forecast-heading"><p class="side-heading">What was predicted</p>' +
      '<span class="direction-badge direction-' + outlook + '">' + escapeHtml(label(outlook) + " · " + (comparison.direction_label || "Direction unclear")) + '</span></div>' +
      metricHeadline(forecastMetric) + '<p class="claim-text">' + escapeHtml(comparison.claim) + '</p>' +
      '<p class="target-caption">Target: ' + escapeHtml(targetLabel(entry)) + '</p>' +
      sourceLinks(entry, data, forecastMetric) + '</div>' +
      '<div class="compare-side evidence-side"><p class="side-heading">What we have observed</p>' +
      (evidence || '<p class="evidence-note">No comparable evidence in the archive yet.</p>') + '</div></div>' +
      renderRangeComparison(forecastMetric, comparison.evidence, data) +
      '<div class="comparison-footer"><details open><summary>What would settle this forecast?</summary><p>' +
      escapeHtml(comparison.resolution_criteria) + '</p></details><p class="review-date">Reviewed ' +
      formatDate(comparison.reviewed_at) + '</p></div></article>';
  }
  function update() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const comparisons = data.comparisons.filter((comparison) => {
      if (direction.value && comparison.direction !== direction.value) return false;
      if (status.value && comparison.status !== status.value) return false;
      const entry = data.entriesById.get(comparison.prediction_id);
      const haystack = [comparison.title, comparison.claim, comparison.direction_label, entry.speaker_name,
        entry.organization, entry.geography_scope, ...entry.topic_tags.map(label)].join(" ").toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
    const covered = new Set(comparisons.map((comparison) => comparison.prediction_id)).size;
    $("comparisonCount").textContent = comparisons.length + " of " + data.comparisons.length +
      " comparisons · " + covered + " of " + totalPredictions + " predictions covered";
    $("comparisonList").innerHTML = comparisons.map(renderCard).join("") ||
      '<p class="empty">No comparisons match these filters. Try another search or reset the filters.</p>';
  }
  search.addEventListener("input", update);
  direction.addEventListener("change", update);
  status.addEventListener("change", update);
  $("comparisonReset").addEventListener("click", () => {
    search.value = direction.value = status.value = "";
    update();
  });
  update();
}

function fillSelect(select, values) {
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label(value);
    select.appendChild(option);
  });
}

function entryTime(entry) {
  if (entry.entry_type === "prediction") return "Target: " + targetLabel(entry);
  if (entry.observed_period?.as_stated) {
    return (entry.entry_type === "announcement" ? "Announcement context: " : "Period: ") + entry.observed_period.as_stated;
  }
  return "";
}

function archiveEntry(entry, data) {
  const time = entryTime(entry);
  return '<article class="archive-entry"><div class="entry-identity">' + kindBadge(entry.entry_type) +
    '<strong>' + escapeHtml(entry.speaker_name) + '</strong>' +
    (entry.organization && entry.organization !== entry.speaker_name ? '<span class="muted">' + escapeHtml(entry.organization) + '</span>' : "") +
    '<span class="muted">' + formatDate(entry.date_made) + '</span></div><div>' +
    '<p class="archive-claim">' + escapeHtml(entry.text) + '</p>' +
    (entry.context_note ? '<p class="evidence-note">' + escapeHtml(entry.context_note) + '</p>' : "") +
    '<p class="entry-time">' + escapeHtml(entry.geography_scope) + (time ? " · " + escapeHtml(time) : "") + '</p>' +
    renderTags(entry) + sourceLinks(entry, data) +
    '<details><summary>Source details</summary>' + renderCitations(entry, data) + '</details></div></article>';
}

function renderArchive(data) {
  const form = $("archiveFilters");
  const search = $("searchInput");
  const type = $("entryTypeFilter");
  const topic = $("topicFilter");
  const speaker = $("speakerTypeFilter");
  const geography = $("geographyFilter");
  const year = $("yearFilter");
  const sort = $("sortFilter");
  const params = new URLSearchParams(window.location.search);

  fillSelect(type, ENTRY_TYPES);
  fillSelect(topic, unique(data.entries.flatMap((entry) => entry.topic_tags)));
  fillSelect(speaker, unique(data.entries.map((entry) => entry.speaker_type)));
  fillSelect(geography, unique(data.entries.map((entry) => entry.geography_scope)));
  fillSelect(year, unique(data.entries.map((entry) => yearOf(entry.date_made))).reverse());
  const fields = [type, topic, speaker, geography, year, sort];
  fields.forEach((field) => {
    const value = params.get(field.name);
    if (value && [...field.options].some((option) => option.value === value)) field.value = value;
  });
  search.value = params.get("q") || "";

  const searchText = new Map(data.entries.map((entry) => [
    entry.id,
    [entry.text, entry.speaker_name, entry.organization, entry.geography_scope,
      ...entry.topic_tags.map(label),
      ...entry.citations.flatMap((citation) => {
        const source = data.sourcesById.get(citation.source_id);
        return [source?.title, source?.publisher, citation.excerpt];
      })].filter(Boolean).join(" ").toLowerCase(),
  ]));

  function update() {
    const query = search.value.trim().toLowerCase();
    const entries = data.entries.filter((entry) =>
      (!query || searchText.get(entry.id).includes(query)) &&
      (!type.value || entry.entry_type === type.value) &&
      (!topic.value || entry.topic_tags.includes(topic.value)) &&
      (!speaker.value || entry.speaker_type === speaker.value) &&
      (!geography.value || entry.geography_scope === geography.value) &&
      (!year.value || yearOf(entry.date_made) === year.value)
    );
    const comparator = sort.value === "oldest" ? (a, b) => newestFirst(b, a) :
      sort.value === "speaker" ? (a, b) => a.speaker_name.localeCompare(b.speaker_name) || newestFirst(a, b) : newestFirst;
    entries.sort(comparator);
    $("resultsCount").textContent = entries.length + " of " + data.entries.length + " records";
    $("archiveList").innerHTML = entries.map((entry) => archiveEntry(entry, data)).join("") ||
      '<p class="empty">No entries match the current filters.</p>';
    const next = new URLSearchParams();
    for (const [name, value] of new FormData(form)) {
      if (value && !(name === "sort" && value === "newest")) next.set(name, value);
    }
    window.history.replaceState(null, "", archiveUrl(Object.fromEntries(next)));
  }

  form.addEventListener("submit", (event) => { event.preventDefault(); update(); });
  form.addEventListener("change", update);
  search.addEventListener("input", update);
  form.addEventListener("reset", (event) => {
    event.preventDefault();
    search.value = "";
    fields.forEach((field) => { field.selectedIndex = 0; });
    update();
  });
  update();
}

function renderTimeline(data) {
  const type = $("timelineType");
  const topic = $("timelineTopic");
  const buttons = [...document.querySelectorAll("[data-view]")];
  let view = new URLSearchParams(window.location.search).get("view") === "expected" ? "expected" : "reported";
  fillSelect(type, ENTRY_TYPES);
  fillSelect(topic, unique(data.entries.flatMap((entry) => entry.topic_tags)));

  function update() {
    const byTarget = view === "expected";
    $("timelineTypeField").hidden = byTarget;
    buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.view === view)));
    $("timelineDescription").textContent = byTarget
      ? "Forecasts grouped by the year their target window ends. Ranges retain their stated precision; derived dates are identified. Forecasts without an end date appear last."
      : "Statements and reported events grouped by the date recorded in the archive. Month- and year-only dates retain their original precision.";
    $("timelineLegend").innerHTML = legend(byTarget ? ["prediction"] : ENTRY_TYPES);

    const entries = data.entries.filter((entry) =>
      (byTarget ? entry.entry_type === "prediction" : !type.value || type.value === entry.entry_type) &&
      (!topic.value || entry.topic_tags.includes(topic.value))
    );
    entries.sort((a, b) => {
      if (!byTarget) return newestFirst(a, b);
      const aEnd = a.target_window?.end || "9999";
      const bEnd = b.target_window?.end || "9999";
      return aEnd.localeCompare(bEnd) || newestFirst(a, b);
    });

    const groups = new Map();
    for (const entry of entries) {
      const year = yearOf(byTarget ? entry.target_window?.end : entry.date_made) ||
        (byTarget ? "No stated deadline" : "Date not specified");
      if (!groups.has(year)) groups.set(year, []);
      groups.get(year).push(entry);
    }
    const groupId = (year) => "year-" + year.replaceAll(" ", "-").toLowerCase();
    $("timelineCount").textContent = entries.length + (byTarget ? " predictions" : " records");
    $("yearJump").innerHTML = [...groups.keys()].map((year) =>
      '<a href="#' + escapeHtml(groupId(year)) + '">' + escapeHtml(year) + '</a>'
    ).join("");
    $("yearJump").hidden = !groups.size;
    $("timelineList").innerHTML = [...groups.entries()].map(([year, group]) =>
      '<section class="timeline-year" id="' + escapeHtml(groupId(year)) + '"><div class="year-heading"><h2>' +
      escapeHtml(year) + '</h2><span class="muted">' + group.length + (group.length === 1 ? " record" : " records") +
      '</span></div>' + group.map((entry) => {
        const time = byTarget ? "Said " + formatDate(entry.date_made) + " · As stated: " + (entry.target_window?.as_stated || "Not specified") : entryTime(entry);
        const date = byTarget ? targetLabel(entry) : formatDate(entry.date_made);
        const headline = entry.sound_bite || entry.text;
        const fullEntry = entry.sound_bite && entry.sound_bite !== entry.text ?
          '<details class="timeline-details"><summary>Read full entry</summary><p class="timeline-text">' + escapeHtml(entry.text) + '</p>' +
          (entry.context_note ? '<p class="evidence-note">' + escapeHtml(entry.context_note) + '</p>' : "") + '</details>' : "";
        return '<article class="timeline-row"><div class="timeline-date">' + escapeHtml(date) + '</div>' +
          '<div class="timeline-spine" aria-hidden="true"><span class="legend-dot dot-' + escapeHtml(entry.entry_type) + '"></span></div>' +
          '<div class="timeline-card"><div class="row-meta">' + kindBadge(entry.entry_type) +
          '<strong>' + byline(entry) + '</strong></div><h3 class="timeline-headline">' + escapeHtml(headline) + '</h3>' +
          (time ? '<p class="entry-time">' + escapeHtml(time) + '</p>' : "") + fullEntry + sourceLinks(entry, data) +
          '</div></article>';
      }).join("") + '</section>'
    ).join("") || '<p class="empty">No entries match the current filters.</p>';
    const query = view === "expected" ? "?view=expected" : "";
    const hash = window.location.hash;
    const retainedHash = hash && document.getElementById(hash.slice(1)) ? hash : "";
    window.history.replaceState(null, "", "timeline.html" + query + retainedHash);
  }

  buttons.forEach((button) => button.addEventListener("click", () => {
    view = button.dataset.view;
    update();
  }));
  type.addEventListener("change", update);
  topic.addEventListener("change", update);
  update();
}

function renderMetricCard(entry, metric, data) {
  return '<article class="metric-card">' + kindBadge(entry.entry_type) + metricHeadline(metric) +
    '<p class="metric-context">' + escapeHtml(metric.population) + '</p>' +
    (metric.note ? '<p class="evidence-note">' + escapeHtml(metric.note) + '</p>' : "") +
    sourceLinks(entry, data, metric) + '</article>';
}

function barSegment(count, max, kind, url, description) {
  if (!count) return "";
  return '<a class="bar-segment segment-' + kind + '" style="--width:' + (100 * count / max).toFixed(2) +
    '%" href="' + escapeHtml(url) + '" title="' + escapeHtml(description) + '" aria-label="' + escapeHtml(description) + '"></a>';
}

function renderBarChart(container, items) {
  const max = Math.max(1, ...items.map((item) => item.count));
  container.innerHTML = items.map((item) =>
    '<div class="chart-row"><a class="chart-label" href="' + escapeHtml(item.url) + '">' + escapeHtml(item.label) +
    '</a><div class="bar-track">' + barSegment(item.count, max, item.kind, item.url, item.label + ": " + item.count + " records") +
    '</div><span class="chart-value">' + item.count + '</span></div>'
  ).join("");
}

function renderDashboard(data) {
  renderOverview(data, "dashboard");
  const observations = [...data.entries].filter((entry) => entry.entry_type !== "prediction").sort(newestFirst);
  $("dashboardMetrics").innerHTML = observations.flatMap((entry) =>
    (entry.metrics || []).map((metric) => renderMetricCard(entry, metric, data))
  ).join("") || '<p class="empty">No structured economic indicators are available yet.</p>';

  const years = unique(data.entries.map((entry) => yearOf(entry.date_made)));
  const counts = years.map((year) => ({ year, entries: data.entries.filter((entry) => yearOf(entry.date_made) === year) }));
  const max = Math.max(1, ...counts.map((group) => group.entries.length));
  $("dashboardLegend").innerHTML = legend();
  $("yearChart").innerHTML = counts.map(({ year, entries }) =>
    '<div class="chart-row"><a class="chart-label" href="' + escapeHtml(archiveUrl({ year })) + '">' + year +
    '</a><div class="bar-track">' + ENTRY_TYPES.map((type) => {
      const count = entries.filter((entry) => entry.entry_type === type).length;
      return barSegment(count, max, type, archiveUrl({ year, type }), year + " " + label(type) + ": " + count + " records");
    }).join("") + '</div><span class="chart-value">' + entries.length + '</span></div>'
  ).join("");

  renderBarChart($("typeChart"), ENTRY_TYPES.map((type) => ({
    label: label(type),
    count: data.entries.filter((entry) => entry.entry_type === type).length,
    kind: type, url: archiveUrl({ type }),
  })));

  const topicCounts = new Map();
  for (const entry of data.entries) {
    for (const topic of entry.topic_tags) topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
  }
  renderBarChart($("topicChart"), [...topicCounts.entries()].sort((a, b) => b[1] - a[1]).map(([topic, count]) => ({
    label: label(topic), count, kind: "topic", url: archiveUrl({ topic }),
  })));
}

function renderDetail(data) {
  const id = new URLSearchParams(window.location.search).get("id");
  const entry = data.entriesById.get(id);
  if (!entry) {
    $("entryDetail").innerHTML = '<p class="empty">' + (id ? "Entry not found." : "No entry selected.") + '</p>';
    return;
  }
  document.title = entry.speaker_name + " · AI Job Market Predictions";
  const facts = [
    ["Said or reported", formatDate(entry.date_made)],
    ["Speaker type", label(entry.speaker_type)],
    ["Geography", entry.geography_scope],
    ["Affected group", entry.affected_group],
    ...(entry.entry_type === "prediction" ? [["Target window", targetLabel(entry)], ["Horizon as stated", entry.target_window?.as_stated]] :
      entry.observed_period ? [["Period as stated", entry.observed_period.as_stated]] : []),
  ];
  const comparisons = data.comparisons.filter((item) => item.prediction_id === id || item.evidence.some((evidence) => evidence.entry_id === id));
  const related = data.entries.filter((item) => item.id !== id && item.speaker_name === entry.speaker_name).sort(newestFirst).slice(0, 4);

  $("entryDetail").innerHTML = '<header class="detail-header">' + kindBadge(entry.entry_type) +
    '<h1>' + escapeHtml(entry.text) + '</h1><p class="byline">' + byline(entry) + '</p>' + renderTags(entry) + '</header>' +
    '<dl class="detail-facts">' + facts.filter(([, value]) => value).map(([name, value]) =>
      '<div><dt>' + escapeHtml(name) + '</dt><dd>' + escapeHtml(value) + '</dd></div>'
    ).join("") + '</dl>' +
    (entry.context_note ? '<p class="context-box">' + escapeHtml(entry.context_note) + '</p>' : "") +
    (entry.metrics?.length ? '<section><h2>Reported figures</h2><div class="metric-grid">' +
      entry.metrics.map((metric) => renderMetricCard(entry, metric, data)).join("") + '</div></section>' : "") +
    '<section><h2>Sources</h2>' + renderCitations(entry, data) + '</section>' +
    (comparisons.length ? '<section><h2>Related comparisons</h2><ul class="related-list">' + comparisons.map((item) =>
      '<li><a href="index.html#comparison-' + encodeURIComponent(item.id) + '">' + escapeHtml(item.title) + ' →</a></li>'
    ).join("") + '</ul></section>' : "") +
    (related.length ? '<section><h2>More from this speaker</h2><ul class="related-list">' + related.map((item) =>
      '<li><a href="' + detailUrl(item) + '"><span class="muted">' + formatDate(item.date_made) + '</span><br />' +
      escapeHtml(item.text) + '</a></li>'
    ).join("") + '</ul></section>' : "");
}

async function loadData() {
  const read = async (filename) => {
    const response = await fetch(filename);
    if (!response.ok) throw new Error("Could not load " + filename);
    return response.json();
  };
  const [entries, sources, comparisons] = await Promise.all([
    read("entries.json"), read("sources.json"), read("comparisons.json"),
  ]);
  return {
    entries, sources, comparisons,
    entriesById: new Map(entries.map((entry) => [entry.id, entry])),
    sourcesById: new Map(sources.map((source) => [source.id, source])),
  };
}

async function init() {
  try {
    const data = await loadData();
    const latest = data.entries.flatMap((entry) => entry.citations.map((citation) => citation.retrieved_at)).filter(Boolean).sort().at(-1);
    if (latest) {
      $("lastUpdated").textContent = "Latest source retrieval: " + formatDate(latest);
      if ($("pageMeta")) $("pageMeta").innerHTML = "Latest source retrieval<strong>" + formatDate(latest) + "</strong>";
    }
    const page = document.body.dataset.page;
    const pages = { compare: renderCompare, timeline: renderTimeline, archive: renderArchive, dashboard: renderDashboard, detail: renderDetail };
    pages[page](data);
    $("pageContent").hidden = false;
    if (window.location.hash) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) target.scrollIntoView();
    }
  } catch (error) {
    console.error(error);
    $("loadError").textContent = "The archive could not be loaded. Try refreshing the page, or start the local HTTP server if you opened this file directly.";
    $("loadError").hidden = false;
  } finally {
    $("loading").hidden = true;
  }
}

init();
