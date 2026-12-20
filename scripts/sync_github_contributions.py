#!/usr/bin/env python3
"""Sync @ProductRyan GitHub contribution calendars into _data/github_contributions.json.

Uses only the Python standard library and the authenticated `gh` CLI so this
script can be re-run locally or in CI without extra dependencies.
"""

from __future__ import annotations

import datetime as dt
import json
import os
import subprocess
import sys
from pathlib import Path
from typing import Any

USERNAME = "ProductRyan"
PROFILE_URL = f"https://github.com/{USERNAME}"
REPO_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_PATH = REPO_ROOT / "_data" / "github_contributions.json"

LEVEL_MAP = {
    "NONE": 0,
    "FIRST_QUARTILE": 1,
    "SECOND_QUARTILE": 2,
    "THIRD_QUARTILE": 3,
    "FOURTH_QUARTILE": 4,
}

GRAPHQL_QUERY = """
query($login: String!) {
  user(login: $login) {
    login
    name
    contributionsCollection_rolling: contributionsCollection {
      totalCommitContributions
      totalIssueContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalRepositoryContributions
      restrictedContributionsCount
      contributionYears
      contributionCalendar {
        totalContributions
        months {
          name
          year
          totalWeeks
          firstDay
        }
        weeks {
          firstDay
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
    contributionsCollection_y2026: contributionsCollection(from: "2026-01-01T00:00:00Z", to: "2026-12-31T23:59:59Z") {
      totalCommitContributions
      totalIssueContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalRepositoryContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        months {
          name
          year
          totalWeeks
          firstDay
        }
        weeks {
          firstDay
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
    contributionsCollection_y2025: contributionsCollection(from: "2025-01-01T00:00:00Z", to: "2025-12-31T23:59:59Z") {
      totalCommitContributions
      totalIssueContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalRepositoryContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        months {
          name
          year
          totalWeeks
          firstDay
        }
        weeks {
          firstDay
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}
"""


def run_graphql() -> dict[str, Any]:
    cmd = [
        "gh",
        "api",
        "graphql",
        "-F",
        f"login={USERNAME}",
        "-f",
        f"query={GRAPHQL_QUERY}",
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if result.returncode != 0:
        sys.stderr.write(f"gh api graphql failed:\n{result.stderr}\n")
        sys.exit(result.returncode)
    payload = json.loads(result.stdout)
    if "errors" in payload:
        sys.stderr.write(f"GraphQL errors:\n{json.dumps(payload['errors'], indent=2)}\n")
        sys.exit(1)
    return payload["data"]["user"]


def compute_streaks(days: list[dict[str, Any]]) -> dict[str, Any]:
    longest_len = 0
    longest_start = None
    longest_end = None

    curr_len = 0
    curr_start = None
    prev_date: dt.date | None = None

    for day in days:
        d = dt.date.fromisoformat(day["date"])
        if day["count"] > 0:
            if prev_date is not None and (d - prev_date).days == 1 and curr_len > 0:
                curr_len += 1
            else:
                curr_len = 1
                curr_start = day["date"]
            if curr_len > longest_len:
                longest_len = curr_len
                longest_start = curr_start
                longest_end = day["date"]
        else:
            curr_len = 0
            curr_start = None
        prev_date = d

    return {
        "days": longest_len,
        "start": longest_start,
        "end": longest_end,
    }


def compute_monthly_totals(days: list[dict[str, Any]], months: list[dict[str, Any]]) -> list[dict[str, Any]]:
    totals_by_key: dict[str, int] = {}
    for day in days:
        key = day["date"][:7]
        totals_by_key[key] = totals_by_key.get(key, 0) + day["count"]

    month_entries: list[dict[str, Any]] = []
    seen: set[str] = set()
    for m in months:
        key = m["firstDay"][:7]
        if key in seen:
            continue
        seen.add(key)
        short_year = str(m["year"])[-2:]
        label = m["name"] if len(months) <= 12 else f"{m['name']} '{short_year}"
        month_entries.append(
            {
                "key": key,
                "label": label,
                "shortLabel": m["name"],
                "year": m["year"],
                "count": totals_by_key.get(key, 0),
            }
        )
    return month_entries


def normalize_window(raw: dict[str, Any], label: str) -> dict[str, Any]:
    cal = raw["contributionCalendar"]
    total = cal["totalContributions"]
    private_count = raw.get("restrictedContributionsCount", 0)
    public_count = max(0, total - private_count)

    weeks: list[dict[str, Any]] = []
    all_days: list[dict[str, Any]] = []

    for w in cal["weeks"]:
        week_days: list[dict[str, Any]] = []
        for d in w["contributionDays"]:
            entry = {
                "date": d["date"],
                "count": d["contributionCount"],
                "level": LEVEL_MAP.get(d["contributionLevel"], 0),
            }
            week_days.append(entry)
            all_days.append(entry)
        weeks.append(
            {
                "firstDay": w["firstDay"],
                "days": week_days,
            }
        )

    all_days_sorted = sorted(all_days, key=lambda x: x["date"])
    active_days = sum(1 for d in all_days_sorted if d["count"] > 0)
    peak_day = max(all_days_sorted, key=lambda x: (x["count"], x["date"])) if all_days_sorted else {"date": None, "count": 0}
    longest_streak = compute_streaks(all_days_sorted)
    months = cal["months"]
    monthly_totals = compute_monthly_totals(all_days_sorted, months)

    return {
        "label": label,
        "dateStart": all_days_sorted[0]["date"] if all_days_sorted else None,
        "dateEnd": all_days_sorted[-1]["date"] if all_days_sorted else None,
        "totalContributions": total,
        "publicContributions": public_count,
        "privateContributions": private_count,
        "totalCommitContributions": raw.get("totalCommitContributions", 0),
        "totalPullRequestContributions": raw.get("totalPullRequestContributions", 0),
        "totalRepositoryContributions": raw.get("totalRepositoryContributions", 0),
        "activeDays": active_days,
        "longestStreak": longest_streak,
        "peakDay": {
            "date": peak_day["date"],
            "count": peak_day["count"],
        },
        "months": months,
        "monthlyTotals": monthly_totals,
        "weeks": weeks,
    }


def format_multiplier(curr: int, prev: int) -> str:
    if prev <= 0:
        return "—"
    ratio = curr / prev
    if abs(ratio - round(ratio)) < 0.08:
        return f"{round(ratio)}x"
    return f"{ratio:.1f}x"


def main() -> None:
    user = run_graphql()
    rolling = normalize_window(user["contributionsCollection_rolling"], "in the last 12 months")
    y2026 = normalize_window(user["contributionsCollection_y2026"], "in 2026")
    y2025 = normalize_window(user["contributionsCollection_y2025"], "in 2025")

    synced_at = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d")
    yoy_multiplier = format_multiplier(y2026["totalContributions"], y2025["totalContributions"])

    output = {
        "meta": {
            "username": user.get("login", USERNAME),
            "name": user.get("name", "Ryan O'Connell"),
            "profileUrl": PROFILE_URL,
            "syncedAt": synced_at,
            "contributionYears": user["contributionsCollection_rolling"].get("contributionYears", []),
            "yoyMultiplier": yoy_multiplier,
            "yoyFrom": y2025["totalContributions"],
            "yoyTo": y2026["totalContributions"],
        },
        "windows": {
            "rolling": rolling,
            "y2026": y2026,
            "y2025": y2025,
        },
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(output, separators=(",", ":")) + "\n", encoding="utf-8")
    os.chmod(Path(__file__).resolve(), 0o755)

    print(f"Wrote {OUTPUT_PATH} ({OUTPUT_PATH.stat().st_size:,} bytes)")
    for key in ("rolling", "y2026", "y2025"):
        w = output["windows"][key]
        print(
            f"  {key}: total={w['totalContributions']} "
            f"(public={w['publicContributions']}, private={w['privateContributions']}), "
            f"activeDays={w['activeDays']}, "
            f"longestStreak={w['longestStreak']['days']} ({w['longestStreak']['start']}..{w['longestStreak']['end']}), "
            f"peak={w['peakDay']['count']} on {w['peakDay']['date']}, "
            f"weeks={len(w['weeks'])}"
        )
    print(f"  YoY multiplier: {yoy_multiplier} ({y2025['totalContributions']} -> {y2026['totalContributions']})")


if __name__ == "__main__":
    main()
