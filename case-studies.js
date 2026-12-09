/* Renders the "Case studies" section on the archive page from case-studies.json. */
(function () {
  var list = document.getElementById("caseStudiesList");
  var section = document.getElementById("caseStudiesSection");
  if (!list || !section) return;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function renderCase(cs) {
    var card = el("article", "case-study");
    card.id = "case-study-" + cs.id;

    var head = el("div", "cs-head");
    var titleWrap = el("div", "cs-title");
    titleWrap.appendChild(el("h3", null, cs.company));
    if (cs.headline) titleWrap.appendChild(el("p", "cs-headline", cs.headline));
    head.appendChild(titleWrap);
    if (cs.status) head.appendChild(el("span", "cs-status", cs.status));
    card.appendChild(head);

    if (cs.category) card.appendChild(el("p", "cs-category", cs.category));
    if (cs.one_liner) card.appendChild(el("p", "cs-one-liner", cs.one_liner));

    if (cs.profile && cs.profile.length) {
      var profile = el("div", "cs-profile");
      cs.profile.forEach(function (row) {
        var kv = el("div", "cs-kv");
        kv.appendChild(el("span", "cs-k", row.label));
        kv.appendChild(el("span", "cs-v", row.value));
        profile.appendChild(kv);
      });
      card.appendChild(profile);
    }

    function block(heading, text) {
      if (!text) return;
      card.appendChild(el("h4", null, heading));
      card.appendChild(el("p", "cs-text", text));
    }
    block("What happened", cs.what_happened);
    block("Why the cuts", cs.why);

    if (cs.quote) {
      var q = el("blockquote", "cs-quote");
      q.appendChild(document.createTextNode("“" + cs.quote + "”"));
      if (cs.signatory) q.appendChild(el("cite", null, "— " + cs.signatory));
      card.appendChild(q);
    }

    if (cs.metrics && cs.metrics.length) {
      card.appendChild(el("h4", null, "By the numbers"));
      var table = el("table", "cs-metrics");
      var thead = el("thead");
      var hr = el("tr");
      hr.appendChild(el("th", null, "Measure"));
      hr.appendChild(el("th", null, "Before"));
      hr.appendChild(el("th", null, "Now"));
      thead.appendChild(hr);
      table.appendChild(thead);
      var tbody = el("tbody");
      cs.metrics.forEach(function (m) {
        var tr = el("tr");
        tr.appendChild(el("td", "cs-metric-label", m.label));
        tr.appendChild(el("td", "cs-metric-then", m.then));
        tr.appendChild(el("td", "cs-metric-now", m.now));
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      card.appendChild(table);
    }

    block("Their strategy", cs.strategy);

    if (cs.what_to_watch && cs.what_to_watch.length) {
      card.appendChild(el("h4", null, "What to watch"));
      var ul = el("ul", "cs-watch");
      cs.what_to_watch.forEach(function (w) { ul.appendChild(el("li", null, w)); });
      card.appendChild(ul);
    }

    if (cs.timeline && cs.timeline.length) {
      card.appendChild(el("h4", null, "Timeline"));
      var tl = el("ul", "cs-timeline");
      cs.timeline.forEach(function (t) {
        var li = el("li");
        li.appendChild(el("span", "cs-date", t.date));
        li.appendChild(el("span", "cs-event", t.event));
        tl.appendChild(li);
      });
      card.appendChild(tl);
    }

    if (cs.citations && cs.citations.length) {
      var cites = el("div", "cs-citations");
      cites.appendChild(el("span", "cs-cites-label", "Sources: "));
      cs.citations.forEach(function (c, i) {
        if (i) cites.appendChild(document.createTextNode(" · "));
        var a = document.createElement("a");
        a.href = c.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = c.title;
        cites.appendChild(a);
      });
      card.appendChild(cites);
    }

    if (cs.last_reviewed) {
      var reviewed = el("p", "cs-reviewed", "Last reviewed " + cs.last_reviewed);
      if (cs.review_cadence) reviewed.textContent += " · " + cs.review_cadence;
      card.appendChild(reviewed);
    }

    return card;
  }

  fetch("case-studies.json", { cache: "no-store" })
    .then(function (res) { return res.json(); })
    .then(function (cases) {
      if (!Array.isArray(cases) || !cases.length) return;
      cases.forEach(function (cs) { list.appendChild(renderCase(cs)); });
      section.hidden = false;
    })
    .catch(function () { /* leave the section hidden if data can't load */ });
})();
