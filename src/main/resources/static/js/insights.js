"use strict";
let chosenDay = new Date(),
  report,
  rangeText;
const upcoming = () =>
  data.events.filter((e) => asDate(e.startsAt) >= new Date());
// Whole days from today. Math.round absorbs daylight saving shifts.
const daysUntil = (v) =>
  Math.round((asDate(v.slice(0, 10)) - asDate(dateKey())) / 86400000);
const countdown = (v) => {
  const days = daysUntil(v);
  return days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
};
function eventList(rows, message = "No upcoming events.", kinds = false) {
  const next = upcoming()[0]?.id;
  return (
    rows
      .map(
        (e) => `<a class="event ${e.id === next ? "now" : ""}" href="#calendar/${e.id}">
 <span class="date-block">${pretty(e.startsAt, { month: "short" })}<b>${asDate(e.startsAt).getDate()}</b></span>
 <span><b>${esc(e.title)}</b><small>${timeOf(e.startsAt)}, ${esc(e.location || e.kind)}</small></span>
 ${e.id === next ? `<em>${countdown(e.startsAt)}</em>` : ""}${kinds ? tag(e.kind) : ""}${icon("chevron-right", 16)}</a>`,
      )
      .join("") || empty(message)
  );
}
const metrics = [
  ["students", "Total students", "students", "On record"],
  ["departments", "Departments", "departments", "Campus-wide"],
  ["courses", "Active courses", "courses", "Open for enrollment"],
  ["registrations", "New registrations", "reports", "Last 30 days"],
  ["pending", "Pending enrollments", "enrollments", "Awaiting review"],
];
function metricCards() {
  const { current, previous, priorRegistrations } = data.dashboard;
  const before = previous ? JSON.parse(previous.metrics) : {};
  before.registrations = priorRegistrations;
  return metrics
    .map(([key, title, link, note]) => {
      const prior = before[key],
        value = current[key];
      if (prior) {
        const diff = Math.round(((value - prior) * 1000) / prior) / 10;
        const since = key === "registrations"
          ? "previous 30 days"
          : pretty(previous.createdAt, { day: "numeric", month: "short" });
        note = diff
          ? `<strong>${diff > 0 ? "+" : "−"}${Math.abs(diff)}%</strong> vs ${since}`
          : "No change vs " + since;
      }
      const href = `#${allowed(link) ? link : "reports"}`;
      const figure = `<div class="count" data-count="${value}">${value}</div><small>${note}</small>`;
      // The total and the months behind it share one panel.
      return key === "students"
        ? `<section class="metric plum hero"><div class="row"><div><b><a href="${href}">${title}</a></b>${figure}</div>
 <div><h2>New students by month</h2><select id="period" aria-label="Activity months"><option value="6">Last 6 months</option><option value="12">Last 12 months</option></select></div></div>
 <div class="plot"><canvas id="trend" role="img" aria-label="Monthly student registrations"></canvas></div></section>`
        : `<a class="metric" href="${href}"><b>${title}</b>${figure}</a>`;
    })
    .join("");
}
function countUp() {
  if (!animate()) return;
  const start = performance.now();
  const tick = (now) => {
    const left = 1 - Math.min(1, Math.max(0, now - start) / 600);
    for (const el of $$(".count"))
      el.textContent = Math.round(el.dataset.count * (1 - left ** 3));
    if (left) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
// The next seven days. A day with events shows how many and opens them in the calendar.
function weekStrip() {
  const today = new Date();
  return `<div class="week" aria-label="Next seven days" role="group">${Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const key = dateKey(d);
    const n = data.events.filter((e) => e.startsAt.startsWith(key)).length;
    return `<button type="button" class="${i ? "" : "today"}" data-action="open:${key}"><small>${pretty(d, { weekday: "short" })}</small><b>${d.getDate()}</b><i>${n || ""}</i><span class="sr">${n ? (n === 1 ? "event" : "events") : "No events"}</span></button>`;
  }).join("")}</div>`;
}
function dashboard() {
  const week = upcoming().filter((e) => daysUntil(e.startsAt) <= 7).length;
  const { pending } = data.dashboard.current;
  const quick = admin()
    ? button("Enroll student", "new:enrollments", "graduation-cap") +
      button("Add student", "go:add", "plus", "primary")
    : button("View reports", "go:reports", "chart-no-axes-combined", "primary");
  $("#main").innerHTML =
    `<div class="today-bar lilac arcs">${titleRow(
      "Hey, " + user.fullName.trim().split(/\s+/)[0],
      `${pretty(new Date(), { weekday: "long", day: "numeric", month: "long" })}. ${week} ${week === 1 ? "event" : "events"} in the next 7 days, ${pending} ${pending === 1 ? "enrollment" : "enrollments"} awaiting review`,
      quick,
    )}${weekStrip()}</div>` +
    `<section class="metrics" aria-label="Campus totals">${metricCards()}</section>
 <div class="bento trio">
 <section class="card reveal"><div class="row"><h2>${admin() ? "Recently added" : "Departments"}</h2>${button("View all", "go:" + (admin() ? "students" : "departments"), "", "link")}</div>
 ${
   admin()
     ? table(
         ["Student", "Department", "Status"],
         data.students
           .slice(0, 5)
           .map(
             (s) =>
               `<tr><td>${studentName(s)}</td><td>${tag(s.departmentCode)}</td><td>${badge(s.status)}</td></tr>`,
           ),
         "recent",
       )
     : data.departments
         .slice(0, 6)
         .map(
           (d) =>
             `<a class="line" href="#departments/${d.id}"><span>${esc(d.name)}</span><small>${d.students} students</small>${icon("chevron-right", 16)}</a>`,
         )
         .join("") || empty("No departments yet.")
 }</section>
 <section class="card reveal"><div class="row"><h2>Coming up</h2>${tool("Academic calendar", "go:calendar", "calendar-days")}</div>${eventList(upcoming().slice(0, 5))}</section>
 <section class="card reveal"><div class="row"><h2>Recent activity</h2>${tool("Activity history", "go:activity", "history")}</div>${timeline(data.activity.slice(0, 4))}</section>
 </div>`;
  $("#period").onchange = trend;
  trend();
}
// One row per calendar month, so a month without registrations shows as zero.
function monthly(rows, from, to) {
  const amounts = new Map(rows.map((r) => [r.label, r.amount]));
  const result = [];
  for (let d = from; d <= to; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const key = dateKey(d).slice(0, 7);
    result.push({
      label: pretty(d, { month: "short", year: "2-digit" }),
      amount: amounts.get(key) ?? 0,
      now: key === dateKey().slice(0, 7),
    });
  }
  return result;
}
function trend() {
  destroyCharts();
  const canvas = $("#trend");
  const next = canvas.cloneNode();
  delete next.dataset.drawn;
  canvas.replaceWith(next);
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth() - $("#period").value + 1, 1);
  plot("trend", "line", monthly(data.reports.registrations, from, now), "New students");
}
function destroyCharts() {
  charts.forEach((c) => c.destroy());
  charts = [];
}

// No chart code on public pages. A failed script load leaves the figures readable.
let chartLoader;
function loadCharts() {
  if (!chartLoader) chartLoader = new Promise(resolve => {
    const script = document.createElement("script");
    script.src = "/webjars/chart.js/4.4.7/dist/chart.umd.js";
    script.onload = script.onerror = resolve;
    document.head.append(script);
  });
  return chartLoader;
}
// One accent per chart. Lines mark the current month with the sun, bars mark the largest group.
function recolorCharts(targets = charts) {
  for (const chart of targets) {
    // Read from the canvas, so a chart inside a plum panel gets the plum colors.
    const vars = getComputedStyle(chart.canvas);
    const color = key => vars.getPropertyValue("--" + key).trim();
    const dataset = chart.data.datasets[0];
    const top = Math.max(...dataset.data);
    dataset.borderColor = color("accent");
    dataset.backgroundColor = chart.config.type === "line"
      ? color("tint")
      : dataset.data.map(v => v === top ? color("accent") : color("bar"));
    dataset.pointBackgroundColor = dataset.now.map(now => color(now ? "sun" : "surface"));
    Object.assign(chart.options.plugins.tooltip, {
      backgroundColor: color("ink"), titleColor: color("surface"), bodyColor: color("surface"),
    });
    for (const axis of Object.values(chart.options.scales)) {
      axis.ticks.color = color("muted");
      axis.grid.color = color("border");
    }
    chart.update("none");
  }
}
// Paper is light whatever the screen shows, so charts borrow the light colors while printing.
addEventListener("beforeprint", () => {
  const theme = root.dataset.theme;
  root.dataset.theme = "light";
  recolorCharts();
  root.dataset.theme = theme;
});
addEventListener("afterprint", () => recolorCharts());
async function plot(id, type, rows, title) {
  const wrap = $("#" + id).parentElement;
  wrap.querySelector(".fallback")?.remove();
  const canvas = $("#" + id);
  if (rows.some(r => Number(r.amount)) && !window.Chart) {
    await loadCharts();
    if (!canvas.isConnected || canvas.dataset.drawn) return;
  }
  canvas.hidden = false;
  if (!window.Chart || !rows.some((r) => Number(r.amount))) {
    canvas.hidden = true;
    wrap.insertAdjacentHTML(
      "beforeend",
      '<div class="fallback">' +
        (rows.some((r) => r.amount) ? bars(rows) : empty("No records for this period.")) +
        "</div>",
    );
    return;
  }
  canvas.dataset.drawn = "true";
  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  const line = type === "line";
  charts.push(
    new Chart(canvas, {
      type,
      data: {
        labels: rows.map((r) => r.label),
        datasets: [
          {
            label: title,
            data: rows.map((r) => r.amount),
            now: rows.map((r) => Boolean(r.now)),
            borderWidth: line ? 2 : 0,
            borderRadius: line ? 0 : 8,
            tension: 0.3,
            fill: line,
            pointRadius: rows.map((r) => (r.now ? 7 : 4)),
            pointHoverRadius: 7,
            maxBarThickness: 32,
          },
        ],
      },
      options: {
        animation: animate() ? { duration: 500 } : false,
        // Points rise into place. Without this a resize mid-entrance slides them in from the side.
        animations: { x: { duration: 0 } },
        maintainAspectRatio: false,
        responsive: true,
        interaction: { intersect: false, mode: "index" },
        plugins: {
          legend: { display: false },
          tooltip: { padding: 12, cornerRadius: 8, displayColors: false },
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { maxRotation: 0, autoSkipPadding: 12 } },
          y: {
            beginAtZero: true,
            ticks: { precision: 0, maxTicksLimit: 5 },
            grid: {},
            border: { display: false },
          },
        },
      },
    }),
  );
  recolorCharts([charts.at(-1)]);
}
// Ranked groups read better as labeled bars than as a pie. The largest one carries the accent.
function bars(rows) {
  const top = Math.max(...rows.map((r) => r.amount));
  if (!(top > 0)) return empty("No records for this period.");
  return `<dl class="bars">${rows
    .map(
      (r, i) => `<div class="${r.amount === top ? "top" : ""}" style="--part:${r.amount / top};--i:${Math.min(i, 10)}"><dt>${esc(r.label)}</dt><dd>${r.amount}</dd></div>`,
    )
    .join("")}</dl>`;
}
const figures = {
  registrations: ["Monthly registrations", "line", "Students"],
  departments: ["Students by department", "list"],
  statuses: ["Student status", "list"],
  semesters: ["Students by semester", "bar", "Students"],
  credits: ["Credit hours per student", "bar", "Students"],
  courses: ["Enrollments by course", "list"],
};
function reportPage() {
  $("#main").innerHTML =
    titleRow(
      "Reports & analytics",
      "Every figure counts the students registered between these dates.",
      button("Export CSV", "reportCSV", "download") +
        button("Print / PDF", "print", "printer"),
    ) +
    `<div class="analytics"><div class="stack"><section class="panel plum arcs"><div id="reportTotal"></div>
 <form id="reportForm" novalidate>${field("from", "From", "", "date", "", "", false) + field("to", "Through", dateKey(), "date")}<button class="primary">Generate report</button></form></section><section class="card" id="reportStatus"></section></div>
 <div id="report" class="reports"></div></div>`;
  report = data.reports;
  rangeText = "All registrations through " + pretty(new Date());
  drawReport();
}
async function generateReport(form) {
  const filters = formData(form);
  if (!filters.from) delete filters.from;
  const result = await api("reports?" + new URLSearchParams(filters));
  if (page !== "reports" || !form.isConnected) return;
  report = result;
  rangeText =
    (filters.from ? pretty(filters.from) : "All registrations") +
    " through " +
    pretty(filters.to);
  drawReport();
  countUp();
}
function drawReport() {
  destroyCharts();
  const months = report.registrations;
  const shown = {
    ...report,
    registrations: months.length
      ? monthly(months, asDate(months[0].label + "-01"), asDate(months.at(-1).label + "-01"))
      : [],
  };
  const total = report.statuses.reduce((n, r) => n + r.amount, 0);
  $("#reportTotal").innerHTML =
    `<h2><span class="count" data-count="${total}">${total}</span> ${total === 1 ? "student" : "students"}</h2><p>${esc(rangeText)}. Course and credit totals include enrolled courses only.</p>`;
  $("#reportStatus").innerHTML = `<h2>${figures.statuses[0]}</h2>${bars(report.statuses)}`;
  $("#report").innerHTML = Object.entries(figures)
   .filter(([key]) => key !== "statuses")
   .map(([key, [title, type]]) => `<section class="card reveal ${key}"><h2>${title}</h2>${
     type === "list"
       ? bars(shown[key])
       : `<div class="plot ${type === "line" ? "tall" : ""}"><canvas id="${key}" role="img" aria-label="${title}"></canvas></div>
 <details><summary>View figures${icon("chevron-right", 16)}</summary>${table(
   [{ registrations: "Month", semesters: "Semester", credits: "Credit hours" }[key], "Students"],
   shown[key].map((r) => `<tr><td>${esc(r.label)}</td><td>${r.amount}</td></tr>`),
 )}</details>`
   }</section>`)
   .join("");
  for (const [key, [, type, title]] of Object.entries(figures))
    if (type !== "list") plot(key, type, shown[key], title);
}
// The Monday-first weeks that cover the given month.
const monthDays = (date) => {
  const offset = (new Date(date.getFullYear(), date.getMonth(), 1).getDay() + 6) % 7;
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return Array.from({ length: Math.ceil((offset + last) / 7) * 7 }, (_, i) =>
    new Date(date.getFullYear(), date.getMonth(), i + 1 - offset));
};
const weekdays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => "<b>" + d + "</b>").join("");
function calendar() {
  const m = chosenDay.getMonth();
  const days = new Map();
  for (const event of data.events) {
    const key = event.startsAt.slice(0, 10);
    days.set(key, [...(days.get(key) || []), event.title]);
  }
  const dayButtons = monthDays(chosenDay).map((d) => {
    const key = dateKey(d),
      titles = days.get(key) || [],
      picked = dateKey(chosenDay) === key;
    const labels = titles.length > 2 ? [titles[0], `${titles.length - 1} more`] : titles;
    return `<button class="day ${d.getMonth() === m ? "" : "muted"} ${picked ? "selected" : ""} ${key === dateKey() ? "today" : ""}" aria-pressed="${picked}" data-action="day:${key}"><span>${d.getDate()}<span class="sr"> ${pretty(d, { month: "long", year: "numeric" })} </span></span>${labels.map((t) => `<i>${esc(t)}</i>`).join("")}</button>`;
  });
  $("#main").innerHTML =
    titleRow(
      "Academic calendar",
      "Exams, deadlines and campus events.",
      button("Event list", "go:agenda", "list") + (admin() ? button("Add event", "new:events", "plus", "primary") : ""),
    ) +
    `<div class="bento calendar"><section class="card"><div class="row"><h2>${pretty(chosenDay, { month: "long", year: "numeric" })}</h2><div class="actions">${tool("Previous month", "month:-1", "chevron-left") + button("Today", "today") + tool("Next month", "month:1", "chevron-right")}</div></div>
 <div class="month">${weekdays}${dayButtons.join("")}</div></section>
 <div class="stack"><section class="panel plum arcs"><h2><span>${chosenDay.getDate()}</span> ${dateKey(chosenDay) === dateKey() ? "Today" : pretty(chosenDay, { weekday: "long", month: "long", year: "numeric" })}</h2>${eventList(data.events.filter((e) => e.startsAt.startsWith(dateKey(chosenDay))), "No events on this date.")}</section>
 <section class="card"><h2>Coming up</h2>${eventList(upcoming().slice(0, 6))}</section></div></div>`;
}
function timeline(items, dated = true) {
  return (
    items
      .map(
        (
          l,
        ) => `<div class="record"><span class="bubble">${icon(l.action === "Signed in" ? "log-in" : l.action === "Deleted" ? "trash-2" : "history", 16)}</span>
 <div><b>${esc(l.actor)}</b> ${l.action === "Signed in" ? "signed in" : esc(`${l.action} ${singular[l.entity] || l.entity}`.toLowerCase())}${l.action === "Signed in" ? "" : `<small>${esc(l.detail).replaceAll(" · ", ", ")}</small>`}</div>
 <small>${dated ? pretty(l.createdAt) + ", " : ""}${timeOf(l.createdAt)}</small></div>`,
      )
      .join("") || empty("No matching activity.")
  );
}
function historyPage() {
  $("#main").innerHTML =
    titleRow(
      "Activity history",
      admin()
        ? "Sign-ins and every change to academic records."
        : "Your account activity.",
    ) +
    `<div class="filters">${queryBox("Search activity") + select("entity", "Category", [...new Set(data.activity.map((l) => l.entity))], "", true)}</div><div id="history"></div>`;
  drawHistory();
}
function drawHistory() {
  const rows = data.activity.filter(
    (l) =>
      matchesFilter(l, "entity") &&
      match(getFilter("q"), l.actor, l.action, l.detail, l.entity),
  );
  $("#history").innerHTML =
    chapters(rows, (l) => pretty(l.createdAt, { day: "numeric", month: "long", year: "numeric" }),
      (items) => timeline(items, false)) || empty("No matching activity.");
}
function insightAction(key, id) {
  switch (key) {
    case "month":
      chosenDay = new Date(
        chosenDay.getFullYear(),
        chosenDay.getMonth() + Number(id),
        1,
      );
      return calendar();
    case "today":
      chosenDay = new Date();
      return calendar();
    case "open":
      chosenDay = asDate(id);
      return go("calendar");
    case "day":
      chosenDay = asDate(id);
      calendar();
      return $('.day[aria-pressed="true"]').focus();
    case "reportCSV":
      return csv("report", [
        [rangeText],
        ["Chart", "Group", "Count"],
        ...Object.entries(figures).flatMap(([k, [title]]) =>
          report[k].map((r) => [title, r.label, r.amount]),
        ),
      ]);
  }
}
