"use strict";
const guideNames = { help: "Help center", access: "Sign-in help", privacy: "Privacy" };
const copyright = `<span>© ${new Date().getFullYear()} campuslarp</span>`;
// The photographs are CC BY 2.0: the license asks for the credit and the note about cropping.
const ccBy = '<a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>';
const commons = "https://commons.wikimedia.org/wiki/File:";
const fraserValley = (file) => `<a href="${commons}${file}">University of the Fraser Valley</a>`;
const photos = {
  campus: fraserValley("International_students-2_(24034658759).jpg"),
  register: fraserValley("International_students-9_(24106847130).jpg"),
  "sign-in": `<a href="${commons}Students_Sitting_in_Front_of_Azaleas_(3349148011).jpg">Tulane Public Relations</a>`,
};
const credit = (name) => `<small class="credit" data-credits>Photograph: ${photos[name]}, ${ccBy}, cropped</small>`;
const idCard = (s) => `<section class="id-card plum arcs" aria-label="Student card">
  <small>campuslarp student card</small>${avatar(s.fullName)}<b>${esc(s.fullName)}</b><span>${esc(s.program)}</span>
  <footer><strong>ST-${s.id}</strong><span>${esc(s.registrationNo)}<br>Semester ${s.semester}, section ${esc(s.section)}</span></footer></section>`;
// Example records for the front page. Nothing here calls the API.
const samples = [
  ["Zara Siddiqui", "ST-214, FA25-CS-014", "Student"],
  ["Hamza Iqbal", "ST-187, FA24-BBA-031", "Student"],
  ["Computer Science", "CS", "Department"],
  ["Business Administration", "BBA", "Department"],
  ["Data Structures", "CS-201", "Course"],
  ["Database Systems", "CS-310", "Course"],
  ["Operating Systems", "CS-305", "Course"],
  ["Principles of Marketing", "BBA-210", "Course"],
  ["Midterm: Data Structures", "Hall B", "Event"],
];
function tryout(query) {
  const rows = samples.filter((row) => match(query, ...row)).slice(0, 5);
  $("#matches").innerHTML = rows.map(([name, detail, kind]) =>
    `<li>${icon(kindIcons[kind])}<span><b>${name}</b><small>${detail}</small></span><em>${kind}</em></li>`).join("") ||
    `<li>${icon("search")}<span>No example matches. Try “cs” or “hall”.</span></li>`;
}
function landing() {
  document.title = "campuslarp: your campus, organized";
  const today = new Date();
  const figure = ([label, value, note]) =>
    `<div class="metric"><b>${label}</b><div class="count">${value}</div><small>${note}</small></div>`;
  const event = ([title, detail, days], i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
    return `<div class="event ${i ? "" : "now"}"><span class="date-block">${pretty(d, { month: "short" })}<b>${d.getDate()}</b></span>
      <span><b>${title}</b><small>${detail}</small></span><em>In ${days} days</em></div>`;
  };
  const exams = [["Midterm: Data Structures", "9:00 AM, Hall B", 2], ["Course changes close", "5:00 PM, Deadline", 4]];
  const access = [
    ["Campus totals and reports", "View and export", "View and export"],
    ["Departments and courses", "Add, edit and remove", "Browse"],
    ["Academic calendar", "Add, edit and remove", "Browse"],
    ["Student records", "Add, edit and remove", "No access"],
    ["Enrollments", "Add, edit and remove", "No access"],
    ["Activity history", "Everyone’s", "Your own"],
  ];
  app.innerHTML = `<div class="home">
    <header class="mast"><a href="#home" aria-label="campuslarp home">${brand}</a>
      <a class="support" href="#help">Help center</a>${themeButton()}<a class="secondary" href="#login">Sign in</a></header>
    <main>
    <section class="scene">
      <div class="pitch"><h1>${["Your", "campus,", "organized"].map((w) => `<span>${w}</span>`).join(" ")}</h1>
        <div><p>Student records, courses, enrollments and exam dates in one portal.</p>
        <div class="actions"><a class="primary" href="#register">Create account</a><a class="secondary" href="#login">Sign in</a></div></div></div>
      <figure class="campus">
        <img src="/assets/campus.webp" srcset="/assets/campus-small.webp 1200w, /assets/campus.webp 2400w" sizes="(max-width: 720px) 170vw, 94vw"
          width="2400" height="1718" fetchpriority="high" alt="Five friends laughing as they walk across a sunny campus">
        <div class="float next">${event(exams[0], 0)}</div>
        <div class="float card-float">${idCard({ fullName: "Zara Siddiqui", program: "BS Computer Science", id: 214, registrationNo: "FA25-CS-014", semester: 3, section: "A" })}</div>
      </figure>
    </section>
    <div class="band" aria-hidden="true"><p>Students Courses Departments Enrollments Exams Reports</p></div>
    <section class="preview plum arcs reveal">
      <div><h2>Totals, registrations and dates on one screen</h2><p>Shown with example records</p></div>
      <div class="window" role="img" aria-label="Example dashboard with campus totals, registrations by month and upcoming events"><div inert>
        <div class="metrics">${[["Total students", 248, "On record"], ["Active courses", 36, "Open for enrollment"], ["New registrations", 19, "Last 30 days"], ["Pending enrollments", 7, "Awaiting review"]].map(figure).join("")}</div>
        <div class="card"><h3>New students by month</h3>
          <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="M0 150C60 140 70 92 120 96S190 150 240 138 320 60 360 58 440 104 480 92 560 40 600 34V200H0Z"/><path class="stroke" d="M0 150C60 140 70 92 120 96S190 150 240 138 320 60 360 58 440 104 480 92 560 40 600 34"/></svg></div>
        <div class="card"><h3>Coming up</h3>${exams.map(event).join("")}</div></div></div>
    </section>
    <section class="find">
      <div class="card reveal"><h2>One search for every page and record</h2><p>Try it on these example records. In the portal, press <kbd>Ctrl</kbd> <kbd>K</kbd>, then use the arrow keys and Enter to open a match.</p>
        <label class="search">${icon("search")}<input type="search" id="tryout" value="cs" autocomplete="off" aria-label="Search the example records"></label>
        <ul id="matches" aria-live="polite"></ul></div>
      <div class="card reveal"><h2>The sun marks today</h2><p>Exams, deadlines, workshops and holidays share one calendar.</p>
        <h3>${pretty(today, { month: "long", year: "numeric" })}</h3><div class="month" aria-hidden="true">${weekdays}${monthDays(today).map((d) =>
          `<span class="day ${d.getMonth() === today.getMonth() ? "" : "muted"} ${dateKey(d) === dateKey() ? "today" : ""}"><span>${d.getDate()}</span></span>`).join("")}</div></div>
    </section>
    <section class="access">
      <figure class="reveal"><img src="/assets/friends.webp" width="1600" height="1047" loading="lazy" alt="Four friends talking over a balcony rail in a campus atrium"></figure>
      <div class="reveal"><h2>What each account can do</h2><p>New accounts start with standard access. Administrators keep the records current, and can change your role.</p>
      ${table(["Area", "Administrator", "Standard account"], access.map(([what, ...who]) => `<tr><th scope="row">${what}</th>${who.map((w) => `<td class="${w === "No access" ? "none" : ""}">${w}</td>`).join("")}</tr>`), "access")}</div>
    </section>
    <section class="closing lilac arcs reveal"><h2>An account takes one short form</h2><a class="primary" href="#register">Create account</a></section>
    </main>
    <footer class="foot"><a href="#home" aria-label="campuslarp home">${brand}</a>${copyright}<a href="#login">Sign in</a><a href="#register">Create account</a><a href="#help">Help center</a><a href="#privacy">Privacy</a>
      <small class="credit" data-credits>Photographs: ${photos.campus} and <a href="${commons}International_students-22_(24402464465).jpg">its campus atrium</a>, ${ccBy}, cropped</small></footer>
  </div>`;
  tryout("cs");
  window.scrollTo({ top: 0, behavior: "instant" });
}
function guideContent(route) {
  const back = '<a class="back" href="#help">' + icon("arrow-left", 16) + "Help center</a>";
  const topics = (items) => `<div class="topics">${items.map(([symbol, title, text]) =>
    `<section>${icon(symbol, 20)}<h2>${title}</h2><p>${text}</p></section>`).join("")}</div>`;
  if (route === "access")
    return `<header>${back}<h1>Sign-in help</h1><p>Three things to check before you ask for help.</p></header>` + topics([
      ["mail", "Check your email address", "Use the email you registered with. Your username and student registration number won’t work here."],
      ["eye", "Check your password", "Passwords are case-sensitive. Use the eye icon to check your entry on a private device."],
      ["lock-keyhole", "Forgot your password?", "Contact your campus administrator to recover access. The portal cannot send a reset email. Never share your password."],
    ]) + '<a class="primary" href="#login">Back to sign in</a>';
  if (route === "privacy")
    return `<header>${back}<h1>Privacy</h1><p>What the portal keeps, and where.</p></header>` + topics([
      ["circle-user-round", "Account data", "The portal stores your name, username, email address and a password hash. Administrators can view account activity and academic records."],
      ["settings", "On this device", "Cookies keep you signed in. Remember me can extend access for up to seven days. Your appearance and layout preferences stay in this browser after sign-out."],
      ["users", "Shared computers", "Leave Remember me unchecked and sign out when you finish. Keep exported reports and student records private."],
    ]);
  const questions = [
    ["How do I get started?", user
      ? 'Open your <a href="#dashboard">dashboard</a> for campus totals and upcoming events. Use the search bar or Ctrl K to jump to a page or record.'
      : 'Choose <a href="#register">Create account</a>, enter your details, then sign in with your email and password. Each new account starts with standard access.'],
    ["Who can manage student records?", "Only administrators can view individual student records, manage enrollments and change academic data. Contact your campus administrator if your role needs to change."],
    ["How do I find a course?", user
      ? 'Search the <a href="#courses">course catalog</a> by name or code. Use the department, semester and status filters to narrow the results.'
      : "After you sign in, open Courses and search by name or code. You can also browse by department."],
    ["Where are exams and deadlines?", user
      ? 'Choose a day on the <a href="#calendar">calendar</a> or filter the <a href="#agenda">event list</a> by type and date.'
      : "Open Academic calendar after signing in. Switch to the event list to filter by type."],
    ["How do I export a report?", 'In Reports & analytics, choose the registration dates and select Generate report. Export CSV saves the figures. Print / PDF opens your browser’s print options.'],
    ["How do I change the appearance?", "Use the moon or sun in the top bar to switch themes. After signing in, Settings also has animation and table spacing."],
  ];
  return `<header><h1>Help center</h1><p>Find your way around campuslarp.</p>
    ${user ? '<a href="#settings" class="back">' + icon("settings", 16) + 'Workspace settings</a>'
      : '<a class="back" href="#access">' + icon("lock-keyhole", 16) + 'Trouble signing in?</a>'}</header>
    <div class="questions">${questions.map(([q, answer]) => `<details name="help"><summary>${q}${icon("plus")}</summary><p>${answer}</p></details>`).join("")}</div>`;
}
function profile() {
  $("#main").innerHTML = titleRow("My profile", "Your account details and the name others see.") +
    `<div class="account-grid"><section class="panel plum arcs">${avatar(user.fullName)}<h2>${esc(user.fullName)}</h2>
        <p>${admin() ? "Administrator" : "Standard user"}</p>
      ${facts({ "Email address": user.email, Username: user.username, Joined: pretty(user.createdAt) })}</section>
      <div class="stack"><form id="profileForm" class="card" novalidate><h2>Display name</h2>
        ${field("fullName", "Name on your account", user.fullName, "text", 'maxlength="100"')}
        <div class="actions">${button("Sign out", "logout", "log-out")}<button class="primary">Save changes</button></div>
      </form>
      <section class="card"><div class="row"><h2>Recent activity</h2><a href="#activity" class="link">Activity history</a></div>${timeline(data.activity.slice(0, 4))}</section></div></div>`;
}
function settings() {
  const toggle = (id, symbol, text, hint, checked) =>
    `<label class="setting"><span class="bubble">${icon(symbol)}</span><span><b>${text}</b><small>${hint}</small></span>
      <input type="checkbox" role="switch" id="${id}" ${checked ? "checked" : ""}></label>`;
  $("#main").innerHTML = titleRow("Settings", "Preferences are saved in this browser.") +
    `<div class="settings-grid"><section class="card"><h2>Appearance</h2>
      ${toggle("theme", "moon", "Dark mode", "Use a deep plum background across the portal.", dark())}
      ${toggle("motion", "refresh-cw", "Interface animations", "Your device’s reduced motion setting takes priority.", motion)}
      ${toggle("compact", "list", "Compact tables", "Fit more rows on the screen.", document.body.classList.contains("compact"))}</section>
    <div class="stack"><section class="card"><h2>Preview</h2><p>Your departments with these settings.</p>
      ${table(["Department", "Students", "Courses"], data.departments.slice(0, 4).map((d) =>
        `<tr><td>${avatar(d.name)}${esc(d.name)}</td><td>${d.students}</td><td>${d.courses}</td></tr>`), "sample")}</section>
    <section class="card"><h2>Your account</h2>
      <a class="line" href="#profile">${icon("user-round")}<span>Manage profile</span>${icon("chevron-right")}</a>
      <a class="line" href="#help">${icon("help")}<span>Help center</span>${icon("chevron-right")}</a></section></div></div>`;
}
const searchPath = query => "search?" + new URLSearchParams({ q: query.trim() });
const kindIcons = { Page: "layout-dashboard", Student: "users", Department: "landmark", Course: "book-open", Event: "calendar-days" };
function results(query) {
  const items = [];
  const add = (label, detail, href, kind, extra = "") => {
    if (match(query, label, detail, extra)) items.push([label, detail, href, kind]);
  };
  for (const [key, [name]] of Object.entries(routes))
    if (allowed(key) && key !== "search") add(name, "", key, "Page");
  for (const s of data.students || [])
    add(s.fullName, `ST-${s.id}, ${s.registrationNo}`, "students/" + s.id, "Student");
  for (const type of ["departments", "courses"])
    for (const r of data[type])
      add(r.name, r.code, type + "/" + r.id, type === "courses" ? "Course" : "Department");
  for (const e of data.events)
    add(e.title, pretty(e.startsAt), "calendar/" + e.id, "Event", e.location + " " + e.kind);
  return items;
}
const resultLinks = rows => rows.map(([text, detail, path, kind]) =>
  `<a class="line" href="#${path}">${icon(kindIcons[kind])}<span><b>${esc(text)}</b>${detail ? `<small>${esc(detail)}</small>` : ""}</span><small>${kind}</small></a>`).join("");
function search(query) {
  if (!query.trim()) {
    $("#popover").hidden = true;
    return;
  }
  const items = results(query);
  popover(resultLinks(items.slice(0, 6)) + (items.length
    ? `<a class="line link" href="#${esc(searchPath(query))}">All results (${items.length})</a>`
    : empty("No matches found.")), true);
}
function searchPage() {
  const q = new URLSearchParams(location.hash.split("?")[1]).get("q") || "";
  const items = q ? results(q) : [];
  $("#globalSearch").value = q;
  const groups = Object.keys(kindIcons).map((kind) => [kind, items.filter((row) => row[3] === kind)]).filter(([, rows]) => rows.length);
  $("#main").innerHTML = titleRow("Search results", q ? `${items.length} ${items.length === 1 ? "match" : "matches"} for “${q}”` : "Enter a name, course code or page in the search bar.") +
    (groups.map(([kind, rows]) => `<section class="chapter reveal"><h2>${kind}s <small>${rows.length}</small></h2><div class="card">${resultLinks(rows)}</div></section>`).join("") ||
      `<section class="card narrow">${empty("Try a different search.")}</section>`);
}
function unavailable() {
  $("#main").innerHTML = `<section class="lost"><div>${titleRow("Page unavailable", "The record may have moved or your account may not have access.")}
    <a href="#dashboard" class="primary">Go to dashboard</a></div>
    <figure><img src="/assets/campus-small.webp" width="1200" height="859" alt="">${credit("campus")}</figure></section>`;
}
function facts(items) {
  return `<dl>${Object.entries(items).map(([key, value]) =>
    `<div><dt>${esc(key)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>`;
}
function related(path, title, subtitle, status = "") {
  return `<a href="#${path}" class="line"><span><b>${esc(title)}</b><small>${esc(subtitle)}</small></span>
    ${status ? badge(status) : ""}${icon("chevron-right", 16)}</a>`;
}
function detailPage(route, id, edit) {
  const type = route === "calendar" ? "events" : route;
  if (!Object.hasOwn(singular, type) || !/^[1-9]\d*$/.test(id)) return unavailable();
  const r = find(type, id);
  if (!r) return unavailable();
  if (edit !== undefined) {
    if (type !== "students" || edit !== "edit") return unavailable();
    document.title = "Edit student | campuslarp";
    return studentEditor(r);
  }
  const title = r.title || r.name || r.fullName;
  const sub = { departments: r.head, courses: r.department }[type] || r.registrationNo || r.kind;
  const actions = admin() ? button("Delete", `delete:${type}:${id}`, "trash-2", "danger") +
    button("Edit " + singular[type], `edit:${type}:${id}`, "pencil", "primary") : "";
  let info = "", links = "", glyph = "";
  const section = (heading, rows, action = "") =>
    `<section class="card reveal"><div class="row"><h2>${heading}</h2>${action}</div>${rows || empty("No records yet.")}</section>`;
  const studentLink = s => related("students/" + s.id, s.fullName, s.registrationNo, s.status);
  switch (type) {
    case "departments": {
      glyph = r.code;
      info = facts({ "Department head": r.head, Students: r.students, Courses: r.courses, Created: pretty(r.createdAt) });
      const courses = data.courses.filter(c => c.departmentId === r.id);
      links = section("Courses", courses.map(c => related("courses/" + c.id, c.name,
        `${c.code}, ${c.credits} credits`, c.active ? "Active" : "Inactive")).join(""),
        admin() ? button("Add course", "addCourse:" + id, "plus", "link") : "");
      if (admin()) links += section("Students", data.students.filter(s => s.departmentId === r.id).map(studentLink).join(""));
      break;
    }
    case "courses": {
      glyph = r.code;
      info = badge(r.active ? "Active" : "Inactive") +
        facts({ Semester: r.semester, "Credit hours": r.credits, Enrolled: r.enrolled }) +
        related("departments/" + r.departmentId, r.department, "Department");
      if (admin()) {
        const rows = data.enrollments.filter(e => e.courseId === r.id && e.status === "Enrolled");
        links = section("Enrolled students", rows.map(e => related("enrollments/" + e.id,
          e.fullName, `${e.registrationNo}, semester ${e.semester}, ${yearOf(e)}`)).join(""),
          r.active ? button("Enroll student", "enrollCourse:" + id, "plus", "link") : "");
      } else links = section("More from this department", data.courses.filter(c => c.departmentId === r.departmentId && c.id !== r.id)
        .map(c => related("courses/" + c.id, c.name, c.code)).join("") || related("courses", "Course catalog", "Browse all courses"));
      break;
    }
    case "students": {
      const rows = data.enrollments.filter(e => e.studentId === r.id);
      info = idCard(r) + badge(r.status) + facts({ "Student ID": "ST-" + r.id, "Father’s name": r.fatherName,
        "Date of birth": pretty(r.birthDate), Gender: r.gender, Email: r.email, Phone: r.phone, Address: r.address });
      links = section("Academic details", facts({ Program: r.program, Semester: r.semester, Section: r.section,
        Admission: pretty(r.admissionDate), Registered: pretty(r.createdAt) }) +
        related("departments/" + r.departmentId, r.department, "Department"));
      links += section(`Courses, ${credits(rows)} credits`, rows.map(e =>
        related("enrollments/" + e.id, e.course, `${yearOf(e)}, semester ${e.semester}, ${e.credits} credits`, e.status)).join(""),
        button("Enroll", "enrollStudent:" + id, "plus", "link"));
      break;
    }
    case "enrollments":
      glyph = yearOf(r);
      info = badge(r.status) + facts({ "Academic year": `${r.academicYear} to ${r.academicYear + 1}`,
        Semester: r.semester, "Credit hours": r.credits });
      links = section("Enrollment details", related("students/" + r.studentId, r.fullName, r.registrationNo) +
        related("courses/" + r.courseId, r.course, r.code));
      break;
    case "events":
      chosenDay = asDate(r.startsAt);
      glyph = pretty(r.startsAt, { day: "numeric", month: "short" });
      info = `<div class="line">${icon("calendar-days")}<span>${pretty(r.startsAt)} at ${timeOf(r.startsAt)}</span></div>
        ${r.location ? `<div class="line">${icon("pin")}<span>${esc(r.location)}</span></div>` : ""}
        <a href="#calendar" class="back">Show in calendar</a>`;
      links = section("Other events that day", eventList(data.events.filter(e =>
        e.id !== r.id && e.startsAt.startsWith(dateKey(chosenDay))), "No other events on this date."),
        '<a class="link" href="#agenda">All events</a>');
  }
  document.title = title + " | campuslarp";
  $("#main").innerHTML = `<a class="back" href="#${route}">${icon("arrow-left", 16)}${routes[route][0]}</a>` +
    `<div class="banner lilac arcs">${glyph ? `<span class="glyph">${esc(glyph)}</span>` : ""}${titleRow(title, sub, actions)}</div>` +
    `<div class="detail-grid"><section class="card">
    ${r.description ? `<p class="description">${esc(r.description)}</p>` : ""}${info}</section><div class="stack">${links}</div></div>`;
}
// Records grouped under a heading that stays in view while its group scrolls by.
function chapters(rows, label, draw) {
  const groups = new Map();
  for (const row of rows) {
    const key = label(row);
    groups.set(key, [...(groups.get(key) || []), row]);
  }
  return [...groups].map(([name, items]) =>
    `<section class="chapter reveal"><h2>${esc(name)} <small>${items.length}</small></h2><div class="card">${draw(items)}</div></section>`).join("");
}
function agenda() {
  const count = (kind) => data.events.filter((e) => !kind || e.kind === kind).length;
  $("#main").innerHTML = titleRow("Event list", "Browse exams, deadlines and campus events.",
    button("Calendar", "go:calendar", "calendar-days") + (admin() ? button("Add event", "new:events", "plus", "primary") : "")) +
    `<div class="filters">${chips("kind", "Type", [["", "All"], "Exam", "Workshop", "Deadline", "Holiday", "Other"].map((k) => Array.isArray(k) ? [...k, count("")] : [k, k, count(k)]))}
      ${queryBox("Event or location")}${select("when", "Dates", ["Upcoming","Past"], "", true)}</div>
      <div id="agenda"></div>`;
  drawAgenda();
}
function drawAgenda() {
  const when = getFilter("when");
  const now = new Date();
  const rows = data.events.filter(e => matchesFilter(e, "kind") &&
    match(getFilter("q"), e.title, e.location, e.description) &&
    (!when || (asDate(e.startsAt) >= now) === (when === "Upcoming")));
  $("#agenda").innerHTML = chapters(rows, (e) => pretty(e.startsAt, { month: "long", year: "numeric" }),
    (items) => eventList(items, "", true)) || empty("No matching events.");
}
