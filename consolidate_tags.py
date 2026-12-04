#!/usr/bin/env python3
"""Consolidate topic_tags into a clean set of ~10 canonical categories."""

import json
import re
from collections import Counter
from pathlib import Path

# Maps original (messy) tags → canonical tag. None = drop entirely.
# Tags not in this map are converted to lowercase, hyphenated topic keys.
TAG_MAP = {
    # ── Job Displacement ───────────────────────────────────
    "job displacement":     "job-displacement",
    "displacement":          "job-displacement",
    "unemployment":          "job-displacement",
    "post-work":             "job-displacement",

    # ── Job Transformation ─────────────────────────────────
    "job transformation":   "job-transformation",
    "task transformation":   "job-transformation",
    "job complementarity":   "job-transformation",
    "back-office work":      "job-transformation",
    "white-collar work":     "job-transformation",
    "us labor market":       "job-transformation",

    # ── Automation & AI Exposure ────────────────────────────
    "automation":            "automation-ai-exposure",
    "automation-risk":       "automation-ai-exposure",
    "automation exposure":   "automation-ai-exposure",
    "task exposure":         "automation-ai-exposure",

    # ── Productivity & Augmentation ─────────────────────────
    "productivity":           "productivity-augmentation",
    "augmentation":           "productivity-augmentation",
    "human augmentation":     "productivity-augmentation",

    # ── Labor Market Shifts (net employment, wages, inequality) ──
    "job creation":           "job-creation",
    "job-creation":           "job-creation",
    "wages":                  "labor-market-shifts",
    "inequality":             "labor-market-shifts",
    "sectoral-shift":          "labor-market-shifts",
    "global":                  "labor-market-shifts",
    "global labor market":     "global-labor-market",
    "labor-market":           "labor-market-shifts",

    # ── Skills & Retraining ─────────────────────────────────
    "skills":                 "skills-retraining",
    "skills-gap":             "skills-retraining",
    "upskilling":             "skills-retraining",
    "education / retraining": "skills-retraining",
    "workforce-transformation": "skills-retraining",

    # ── AI Adoption ─────────────────────────────────────────
    "AI adoption":            "ai-adoption",
    "ai-adoption":            "ai-adoption",
    "tech-adoption":          "ai-adoption",
    "business adoption":     "ai-adoption",

    # ── Future of Work & Policy ─────────────────────────────
    "regulation / policy":    "future-work-policy",
    "policy":                 "future-work-policy",
    "decision-making":        "future-work-policy",
    "job quality":            "future-work-policy",
    "historical comparison": "future-work-policy",
    "universal income":       "future-work-policy",
    "future of work":         "future-work-policy",
    "future-of-jobs":         "future-work-policy",

    # ── AGI / Superintelligence ─────────────────────────────
    "AGI / superintelligence implications": "agi-superintelligence",

    # ── Drops (meta/source tags, not topics) ─────────────────
    "wef":                    None,
    "imf":                    None,
    "bls":                    None,
    "2026":                   None,
    "2030":                   None,
    "2023-33":                None,
    "employer-survey":        None,
    "hr-leaders":             None,
    "job-market":             None,
    "ai-jobs":                None,
    "generative-ai":          "automation-ai-exposure",
    "employment-projections": "future-work-policy",
    "occupational-analysis": "future-work-policy",
}

def remap(tags):
    result = []
    for t in tags:
        mapped = TAG_MAP.get(t, t)
        if mapped is None:
            continue                # drop meta tags
        mapped = re.sub(r"[^a-z0-9]+", "-", mapped.lower()).strip("-")
        if mapped and mapped not in result:
            result.append(mapped)
    return result

entries_path = Path(__file__).with_name("entries.json")
with entries_path.open(encoding="utf-8") as f:
    data = json.load(f)

changes = []
for pred in data:
    old = pred.get("topic_tags", [])
    new = remap(old)
    if old != new:
        changes.append((pred["id"], old, new))
    pred["topic_tags"] = new

print(f"Updated {len(changes)} entries:\n")
for cid, old, new in changes:
    print(f"  {cid}")
    print(f"    before: {old}")
    print(f"    after:  {new}")
    print()

with entries_path.open("w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)
    f.write("\n")

all_tags = Counter()
for pred in data:
    for t in pred["topic_tags"]:
        all_tags[t] += 1

print("\nFinal canonical topic tag counts:")
for tag, count in sorted(all_tags.items(), key=lambda x: -x[1]):
    print(f"  {count:4d}  {tag}")

dropped = [k for k, v in TAG_MAP.items() if v is None and k not in ALLOWED]
print(f"\nDropped meta-tags: {dropped}")
