(function () {
  "use strict";

  const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const SHORT_MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  function parseIsoDate(iso) {
    const parts = iso.split("-").map(Number);
    return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  }

  function formatFullDate(iso) {
    const d = parseIsoDate(iso);
    return MONTH_NAMES[d.getUTCMonth()] + " " + d.getUTCDate() + ", " + d.getUTCFullYear();
  }

  function formatShortDate(iso) {
    const d = parseIsoDate(iso);
    return SHORT_MONTHS[d.getUTCMonth()] + " " + d.getUTCDate();
  }

  function formatMonthYear(iso) {
    const d = parseIsoDate(iso);
    return SHORT_MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }

  function formatContribCount(count) {
    if (count === 0) return "No contributions";
    if (count === 1) return "1 contribution";
    return count.toLocaleString() + " contributions";
  }

  function initContributionGrid() {
    const dataEl = document.getElementById("github-contributions-data");
    if (!dataEl) return;

    let dataset;
    try {
      dataset = JSON.parse(dataEl.textContent);
    } catch (err) {
      console.error("Failed to parse GitHub contribution data:", err);
      return;
    }

    const weeksEl = document.getElementById("contrib-weeks");
    const monthsEl = document.getElementById("contrib-months");
    const totalEl = document.getElementById("contrib-total");
    const labelEl = document.getElementById("contrib-period-label");
    const splitEl = document.getElementById("contrib-split");
    const activeDaysEl = document.getElementById("stat-active-days");
    const streakEl = document.getElementById("stat-longest-streak");
    const peakEl = document.getElementById("stat-peak-day");
    const cadenceBarsEl = document.getElementById("cadence-bars");
    const cadenceRangeEl = document.getElementById("cadence-range");
    const scrollWrap = document.getElementById("contrib-grid-scroll");
    const tooltip = document.getElementById("contrib-tooltip");
    const tabs = document.querySelectorAll(".period-tab[data-period]");

    if (!weeksEl || !monthsEl || !cadenceBarsEl) return;

    function hideTooltip() {
      if (!tooltip) return;
      tooltip.hidden = true;
    }

    function showTooltip(cell) {
      if (!tooltip) return;
      const date = cell.dataset.date;
      const count = parseInt(cell.dataset.count, 10) || 0;
      tooltip.innerHTML =
        "<strong>" + formatContribCount(count) + "</strong> on " + formatFullDate(date);
      tooltip.hidden = false;

      const rect = cell.getBoundingClientRect();
      const ttWidth = tooltip.offsetWidth || 180;
      const half = ttWidth / 2;
      const margin = 10;
      let left = rect.left + rect.width / 2;
      if (left - half < margin) left = half + margin;
      if (left + half > window.innerWidth - margin) {
        left = window.innerWidth - half - margin;
      }

      const top = rect.top - 8;
      tooltip.style.left = left + "px";
      tooltip.style.top = top + "px";
    }

    function renderWindow(periodKey) {
      const win = dataset.windows && dataset.windows[periodKey];
      if (!win) return;

      hideTooltip();

      // Header readouts
      if (totalEl) totalEl.textContent = win.totalContributions.toLocaleString();
      if (labelEl) labelEl.textContent = win.label;
      if (splitEl) {
        splitEl.textContent =
          win.privateContributions.toLocaleString() +
          " private & internal \u00b7 " +
          win.publicContributions.toLocaleString() +
          " public";
      }
      if (activeDaysEl) activeDaysEl.textContent = String(win.activeDays);
      if (streakEl) {
        streakEl.textContent =
          win.longestStreak.days + (win.longestStreak.days === 1 ? " day" : " days");
      }
      if (peakEl) {
        peakEl.textContent = win.peakDay && win.peakDay.date
          ? win.peakDay.count + " (" + formatShortDate(win.peakDay.date) + ")"
          : "0";
      }
      if (cadenceRangeEl && win.dateStart && win.dateEnd) {
        cadenceRangeEl.textContent =
          formatMonthYear(win.dateStart) + " \u2013 " + formatMonthYear(win.dateEnd);
      }

      // Weeks grid
      const numWeeks = win.weeks.length;
      weeksEl.style.gridTemplateColumns = "repeat(" + numWeeks + ", minmax(0, 1fr))";
      const weeksFrag = document.createDocumentFragment();

      win.weeks.forEach(function (week) {
        const weekEl = document.createElement("div");
        weekEl.className = "contrib-week";
        weekEl.setAttribute("role", "row");

        week.days.forEach(function (day) {
          const cell = document.createElement("span");
          cell.className = "contrib-cell level-" + day.level;
          cell.setAttribute("role", "gridcell");
          cell.setAttribute("tabindex", "0");
          cell.dataset.date = day.date;
          cell.dataset.count = String(day.count);
          cell.setAttribute(
            "aria-label",
            formatContribCount(day.count) + " on " + formatFullDate(day.date)
          );
          weekEl.appendChild(cell);
        });

        weeksFrag.appendChild(weekEl);
      });

      weeksEl.innerHTML = "";
      weeksEl.appendChild(weeksFrag);

      // Month labels aligned accurately to first week overlapping each month
      monthsEl.innerHTML = "";
      const seenLabels = new Set();
      let lastPct = -10;
      win.weeks.forEach(function (week, idx) {
        // Check if first day of a month appears in this week (matches GitHub convention)
        let labelDate = null;
        for (let i = 0; i < week.days.length; i++) {
          const d = week.days[i].date;
          if (d.endsWith("-01")) {
            labelDate = d;
            break;
          }
        }
        if (!labelDate && idx === 0 && week.days.length > 0) {
          const firstDate = week.days[0].date;
          const dayOfMonth = parseInt(firstDate.slice(8, 10), 10);
          if (dayOfMonth <= 15) {
            labelDate = firstDate;
          }
        }
        if (!labelDate) return;

        const key = labelDate.slice(0, 7);
        if (seenLabels.has(key)) return;
        const pct = (idx / numWeeks) * 100;
        if (idx > 0 && pct - lastPct < 5.5) return;

        seenLabels.add(key);
        lastPct = pct;
        const mIdx = parseInt(labelDate.slice(5, 7), 10) - 1;
        const span = document.createElement("span");
        span.className = "contrib-month-label";
        span.style.left = pct.toFixed(2) + "%";
        span.textContent = SHORT_MONTHS[mIdx];
        monthsEl.appendChild(span);
      });

      // Monthly cadence bar chart
      cadenceBarsEl.innerHTML = "";
      const monthly = win.monthlyTotals || [];
      const maxCount = Math.max(
        1,
        monthly.reduce(function (m, item) { return Math.max(m, item.count); }, 0)
      );

      const barsFrag = document.createDocumentFragment();
      monthly.forEach(function (item) {
        const col = document.createElement("div");
        const isEmpty = item.count === 0;
        const isPeak = item.count > 0 && item.count === maxCount;
        col.className =
          "cadence-col" +
          (isEmpty ? " is-empty" : "") +
          (isPeak ? " is-peak" : "");
        col.title = item.label + ": " + formatContribCount(item.count);

        const countSpan = document.createElement("span");
        countSpan.className = "cadence-bar-count";
        countSpan.textContent = item.count > 0 ? String(item.count) : "";

        const track = document.createElement("div");
        track.className = "cadence-bar-track";

        const fill = document.createElement("div");
        fill.className = "cadence-bar-fill";
        const heightPct = isEmpty ? 4 : Math.max(10, Math.round((item.count / maxCount) * 100));
        fill.style.height = heightPct + "%";
        track.appendChild(fill);

        const lbl = document.createElement("span");
        lbl.className = "cadence-bar-label";
        lbl.textContent = item.shortLabel || item.label;

        col.appendChild(countSpan);
        col.appendChild(track);
        col.appendChild(lbl);
        barsFrag.appendChild(col);
      });
      cadenceBarsEl.appendChild(barsFrag);

      // On narrow viewports, scroll grid right so the newest weeks are in view immediately
      if (scrollWrap && scrollWrap.scrollWidth > scrollWrap.clientWidth) {
        scrollWrap.scrollLeft = scrollWrap.scrollWidth;
      }
    }

    // Event delegation for hover & keyboard focus tooltip
    weeksEl.addEventListener("mouseover", function (e) {
      const cell = e.target.closest(".contrib-cell");
      if (cell) showTooltip(cell);
    });
    weeksEl.addEventListener("mouseout", function (e) {
      if (e.target.closest(".contrib-cell")) hideTooltip();
    });
    weeksEl.addEventListener("focusin", function (e) {
      const cell = e.target.closest(".contrib-cell");
      if (cell) showTooltip(cell);
    });
    weeksEl.addEventListener("focusout", function () {
      hideTooltip();
    });
    window.addEventListener("scroll", hideTooltip, { passive: true });
    if (scrollWrap) {
      scrollWrap.addEventListener("scroll", hideTooltip, { passive: true });
    }

    // Period switcher tabs
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const period = tab.dataset.period;
        tabs.forEach(function (t) {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderWindow(period);
      });
    });

    // Initial hydration
    renderWindow("rolling");
  }

  function initProjectFilters() {
    const pills = document.querySelectorAll(".filter-pill[data-filter]");
    const cards = document.querySelectorAll(".project-card[data-category]");
    const statusEl = document.getElementById("filter-status");
    const featuredGroup = document.getElementById("featured-group");
    const moreGroup = document.getElementById("more-group");
    if (!pills.length || !cards.length) return;

    const total = cards.length;

    function applyFilter(filter) {
      let visibleTotal = 0;
      let visibleFeatured = 0;
      let visibleMore = 0;

      cards.forEach(function (card) {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
        if (match) {
          visibleTotal += 1;
          if (featuredGroup && featuredGroup.contains(card)) {
            visibleFeatured += 1;
          } else if (moreGroup && moreGroup.contains(card)) {
            visibleMore += 1;
          }
        }
      });

      if (featuredGroup) {
        featuredGroup.classList.toggle("is-hidden", visibleFeatured === 0);
      }
      if (moreGroup) {
        moreGroup.classList.toggle("is-hidden", visibleMore === 0);
      }
      if (statusEl) {
        statusEl.textContent =
          "Showing " + visibleTotal + " of " + total + " projects";
      }
    }

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        const filter = pill.dataset.filter;
        pills.forEach(function (p) {
          const active = p === pill;
          p.classList.toggle("is-active", active);
          p.setAttribute("aria-pressed", active ? "true" : "false");
        });
        applyFilter(filter);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initContributionGrid();
      initProjectFilters();
    });
  } else {
    initContributionGrid();
    initProjectFilters();
  }
})();
