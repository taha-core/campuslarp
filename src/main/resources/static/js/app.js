"use strict";
const routes = {
  dashboard: ["Dashboard", "layout-dashboard"],
  students: ["Students", "users"],
  add: ["Add student", "user-round-plus"],
  departments: ["Departments", "landmark"],
  courses: ["Courses", "book-open"],
  enrollments: ["Enrollments", "graduation-cap"],
  reports: ["Reports & analytics", "chart-no-axes-combined"],
  calendar: ["Academic calendar", "calendar-days"],
  agenda: ["Event list", "list"],
  activity: ["Activity history", "history"],
  settings: ["Settings", "settings"],
  profile: ["My profile", "circle-user-round"],
  help: ["Help center", "help"],
  privacy: ["Privacy", "shield"],
  search: ["Search", "search"],
};
const allowed = (key) =>
  Object.hasOwn(routes, key) &&
  (admin() || !["students", "add", "enrollments"].includes(key));
const publicRoutes = ["home", "login", "register", "help", "access", "privacy"];
const currentPath = () => location.hash.slice(1).split("?")[0];
const mobile = matchMedia("(max-width: 900px)");
let ready = false, loadNumber = 0, enterTimer, indexes = {}, signInTarget = "";
function loginScreen() {
  const route = currentPath();
  if (!route || route === "home") return landing();
  const register = route === "register";
  const guide = ["help", "access", "privacy"].includes(route);
  if (route && !publicRoutes.includes(route)) signInTarget = location.hash;
  const title = guide ? guideNames[route] : register ? "Create account" : "Sign in";
  document.title = title + " | campuslarp";
  app.innerHTML = `<main class="auth ${register ? "signup" : guide ? "reading" : ""}">
    <section class="poster">
      <img src="/assets/${register ? "register" : "sign-in"}.webp" alt="">
      <a href="#home" aria-label="campuslarp home">${brand}</a>
      <div class="slogan">Your campus, organized</div>
    </section>
    <section class="auth-body">
      <header><a class="home-link" href="#home" aria-label="campuslarp home">${brand}</a>
        <a class="support" href="${guide ? "#login" : "#help"}">
          ${guide ? icon("arrow-left", 16) + "Sign in" : icon("help", 16) + "Help center"}
        </a>
        ${themeButton()}
      </header>
      ${guide ? `<article class="guide">${guideContent(route)}</article>` :
        `<form id="authForm" novalidate data-register="${register}">
        <h1>${title}</h1>
        <p>${register ? "You’ll start with standard access." : "Use the email you registered with."}</p>
        ${register ? field("fullName", "Full name", "", "text", 'maxlength="100" autocomplete="name"', "user-round") +
          field("username", "Username", "", "text", 'maxlength="32" pattern="[a-zA-Z0-9_.\\-]{3,32}" autocomplete="username"', "at-sign") : ""}
        ${field("email", "Email address", "", "email", 'autocomplete="email" maxlength="254"', "mail")}
        ${field("password", "Password", "", "password", register ? 'autocomplete="new-password" minlength="8" maxlength="72"' : 'autocomplete="current-password"', "lock-keyhole")}
        ${register ? `<small id="strength">Use at least 8 characters</small>${field("confirmPassword", "Confirm password", "", "password", 'autocomplete="new-password"', "lock-keyhole")}` :
          `<div class="row options"><label class="check"><input type="checkbox" name="remember-me">Remember me</label>
          <a class="link" href="#access">Trouble signing in?</a></div>`}
        <button class="primary large">${register ? "Create account" : "Sign in"}</button>
        <div class="switch-auth">${register ? 'Already have an account? <a href="#login">Sign in</a>' : 'New to campuslarp? <a href="#register">Create account</a>'}</div>
      </form>`}
      <footer>${copyright}<a href="#privacy">Privacy</a>${credit(register ? "register" : "sign-in")}</footer>
    </section>
  </main>`;
  window.scrollTo({ top: 0, behavior: "instant" });
}
async function authenticate(form) {
  if (form.dataset.register === "true") {
    const a = formData(form);
    await api("register", "POST", a);
    history.replaceState(null, "", "#login");
    loginScreen();
    $("#authForm [name=email]").value = a.email;
    $("#authForm [name=password]").focus();
    toast("Account created. Sign in to continue.");
  } else {
    await api("login", "POST", new URLSearchParams(new FormData(form)));
    await session();
    if (!user) throw Error("Enable cookies and sign in again.");
    history.replaceState(null, "", signInTarget || "#dashboard");
    signInTarget = "";
    await start();
  }
}
function clock() {
  if ($("#clock"))
    $("#clock").textContent =
      pretty(new Date(), { weekday: "short", day: "numeric", month: "short" }) +
      ", " + timeOf(new Date());
}
function shell() {
  const nav = (keys) => keys.filter(allowed).map((key) =>
    `<a href="#${key}" title="${routes[key][0]}" data-page="${key}">${icon(routes[key][1])}<span>${routes[key][0]}</span></a>`,
  ).join("");
  const tabs = ["dashboard", admin() ? "students" : "departments", "courses", "calendar", "reports"];
  app.innerHTML = `<div class="workspace ${preference("folded") === "true" ? "folded" : ""}">
    <div class="shade" data-action="collapse"></div>
    <aside id="sidebar" class="plum">
      <div class="sidebar-head"><a href="#dashboard">${brand}</a>${tool("Close navigation", "collapse", "x")}</div>
      <nav aria-label="Main">
        <small>Workspace</small>${nav(["dashboard", "students", "add", "departments", "courses", "enrollments"])}
        <small>Insights</small>${nav(["reports", "calendar", "activity"])}
        <small>Account</small>${nav(["profile", "settings", "help"])}
      </nav>
      <div class="side-user"><a href="#profile" title="My profile">${avatar(user.fullName)}
        <span><b>${esc(user.fullName)}</b><small>${admin() ? "Administrator" : "Standard user"}</small></span></a>
        ${tool("Sign out", "logout", "log-out")}</div>
    </aside>
    <div class="content">
      <header class="toolbar">
        ${tool("Toggle navigation", "collapse", mobile.matches ? "menu" : "panel-left")}
        <form class="global" id="siteSearch" role="search">${icon("search")}
          <input type="search" aria-label="Search campuslarp" placeholder="Search" id="globalSearch" autocomplete="off"><kbd>Ctrl K</kbd>
        </form>
        <span id="clock"></span>${themeButton()}
        <div class="bell">${tool("Upcoming notifications", "notifications", "bell")}${upcoming().length ? "<i></i>" : ""}</div>
        <a href="#profile" class="profileLink" aria-label="My profile">${avatar(user.fullName)}</a>
        <div id="popover" hidden></div>
      </header>
      <main id="main" tabindex="-1"></main>
      <footer class="foot">${copyright}<a href="#help">Help center</a><a href="#privacy">Privacy</a></footer>
      <nav class="tabs" aria-label="Quick links">${tabs.map((key) =>
        `<a href="#${key}">${icon(routes[key][1])}<span>${routes[key][0].replace("Academic c", "C").split(" ")[0]}</span></a>`).join("")}</nav>
    </div>
  </div>`;
  clock();
  navigation(false);
}
function navigation(open) {
  if (!$(".workspace")) return;
  $(".workspace").classList.toggle("open", open);
  $("#sidebar").inert = mobile.matches && !open;
  $(".content").inert = mobile.matches && open;
  const toggle = $('.toolbar [data-action="collapse"]');
  toggle.setAttribute("aria-controls", "sidebar");
  toggle.setAttribute("aria-expanded", mobile.matches ? open : !$(".workspace").classList.contains("folded"));
  if (open) $(".sidebar-head button").focus();
}
mobile.addEventListener("change", () => {
  navigation(false);
  const toggle = $('.toolbar [data-action="collapse"]');
  if (toggle) toggle.innerHTML = icon(mobile.matches ? "menu" : "panel-left");
});
async function refresh() {
  const ticket = ++loadNumber;
  const resources = [
    "dashboard", "departments", "courses", "events", "activity", "reports",
    ...(admin() ? ["students", "enrollments"] : []),
  ];
  const results = await Promise.all(resources.map((name) => api(name)));
  if (ticket !== loadNumber || !user) return false;
  data = Object.fromEntries(resources.map((key, i) => [key, results[i]]));
  indexes = {};
  for (const [type, records] of Object.entries(data)) {
    if (Array.isArray(records))
      indexes[type] = new Map(records.map((record) => [record.id, record]));
  }
  return true;
}
function endSession() {
  ++loadNumber;
  ready = false;
  user = null;
  data = {};
  indexes = {};
  report = null;
  studentRows = [];
  selected.clear();
  chosenDay = new Date();
  destroyCharts();
  closeModal();
  loginScreen();
}
async function start() {
  if (!user) return loginScreen();
  ready = false;
  app.innerHTML = `<div class="loading" role="status"><span class="sr">Loading campus records…</span><i></i><div>${"<i></i>".repeat(5)}</div></div>`;
  try {
    if (!(await refresh())) return;
  } catch (e) {
    if (user)
      app.innerHTML = `<section class="retry">${brand}<h2>Campus data unavailable</h2><p>${esc(e.message)}</p>
        <div class="actions">${button("Retry", "retry", "refresh-cw") + button("Sign out", "logout")}</div></section>`;
    return;
  }
  shell();
  ready = true;
  render();
}
function guidePage() {
  $("#main").innerHTML = `<section class="guide ${page}">${guideContent(page)}</section>`;
}
function go(key) {
  if (location.hash === "#" + key) render();
  else location.hash = key;
}
function render() {
  if (!user) return loginScreen();
  if (!ready) return;
  closeModal();
  destroyCharts();
  $("#popover").hidden = true;
  $("#globalSearch").value = "";
  navigation(false);
  const [key, id, edit, extra] = currentPath().split("/");
  page = key || "dashboard";
  if (["home", "login", "register", "access"].includes(page)) page = "dashboard";
  const access = allowed(page);
  document.title = (access ? routes[page][0] : "Page unavailable") + " | campuslarp";
  for (const nav of $$("nav")) {
    const links = $$("a", nav);
    for (const link of links) {
      const active = link.hash === "#" + (page === "agenda" ? "calendar" : page);
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    // The marker behind the active link slides to its place.
    const i = links.findIndex((link) => link.classList.contains("active"));
    nav.classList.toggle("marked", i >= 0);
    if (i >= 0) {
      nav.style.setProperty("--i", i);
      nav.style.setProperty("--y", links[i].offsetTop + "px");
    }
  }
  const views = {
    dashboard, students: studentPage, add: () => studentEditor(),
    departments: () => catalog("departments"), courses: () => catalog("courses"),
    enrollments: enrollmentPage, reports: reportPage, calendar, agenda,
    activity: historyPage, profile, settings, search: searchPage,
    help: guidePage, privacy: guidePage,
  };
  const main = $("#main");
  main.dataset.view = page;
  // Entrance motion runs when a page opens, not when a filter or a date redraws part of it.
  main.classList.add("enter");
  clearTimeout(enterTimer);
  enterTimer = setTimeout(() => main.classList.remove("enter"), 1000);
  if (!access || extra !== undefined) unavailable();
  else if (id !== undefined) detailPage(page, id, edit);
  else views[page]();
  countUp();
  main.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" });
}
async function changed(message, destination = location.hash.slice(1) || page) {
  const origin = location.hash;
  try {
    if (!(await refresh())) return;
  } catch {
    if (user) {
      closeModal();
      toast("Saved. Refresh to reload the latest information.", true);
      await start();
    }
    return;
  }
  // Commit navigation and feedback together after the lists have refreshed.
  if (location.hash === origin && origin !== "#" + destination)
    history.pushState(null, "", "#" + destination);
  shell();
  render();
  toast(message);
}
function popover(content, search = false) {
  const box = $("#popover");
  box.className = search ? "results" : "";
  box.innerHTML = content;
  box.hidden = false;
}
async function action(key, id, extra, el) {
  switch (key) {
    case "theme":
      return switchTheme(el);
    case "reveal": {
      const input = el.parentElement.querySelector("input");
      const hidden = input.type === "password";
      input.type = hidden ? "text" : "password";
      el.innerHTML = icon(hidden ? "eye-off" : "eye");
      el.title = hidden ? "Hide password" : "Show password";
      el.setAttribute("aria-label", el.title);
      return;
    }
    case "retry":
      return boot();
    case "logout":
      await api("logout", "POST");
      history.replaceState(null, "", "#login");
      signInTarget = "";
      endSession();
      return session();
    case "collapse": {
      const panel = $(".workspace");
      if (mobile.matches) {
        navigation(!panel.classList.contains("open"));
        if (!panel.classList.contains("open")) $('.toolbar [data-action="collapse"]').focus();
      } else {
        preference("folded", String(panel.classList.toggle("folded")));
        navigation(false);
      }
      return;
    }
    case "go":
      return go(id);
    case "notifications":
      return popover(`<div class="row"><h3>Coming up</h3><a class="link" href="#agenda">All events</a></div>` + eventList(upcoming().slice(0, 5)));
    case "close":
      return closeModal();
    case "print":
      return window.print();
    default:
      return academicAction(key, id, extra, el);
  }
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  const box = $("#popover");
  if (box && !e.target.closest(".global")) {
    const wasOpen = !box.hidden && !box.classList.contains("results");
    box.hidden = true;
    if (el?.dataset.action === "notifications" && wasOpen) return;
    if (e.target.closest("#popover")) $("#globalSearch").value = "";
  }
  if (e.target.closest("#sidebar a")) navigation(false);
  if (!el) return;
  e.preventDefault();
  const [key, id, extra] = el.dataset.action.split(":");
  run(() => action(key, id, extra, el), el.tagName === "BUTTON" ? el : null);
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.id === "siteSearch") return go(searchPath($("#globalSearch").value));
  if (form.id !== "studentForm" && !valid(form)) return;
  run(async () => {
    switch (form.id) {
      case "authForm": return authenticate(form);
      case "profileForm":
        user = await api("profile", "PUT", formData(form));
        return changed("Profile updated.");
      case "reportForm": return generateReport(form);
      default: return academicSubmit(form);
    }
  }, e.submitter);
});
document.addEventListener("input", (e) => {
  const input = e.target;
  if (input.id === "globalSearch") return search(input.value);
  if (input.id === "tryout") return tryout(input.value);
  if (input.form?.id === "studentForm") previewCard();
  if (input.form && input.name) validateInput(input);
  if (input.name === "password" && $("#strength")) {
    const s = input.value;
    const score = Number(s.length >= 12) + Number(/[A-Z]/.test(s) && /[a-z]/.test(s)) +
      Number(/\d/.test(s) && /[^a-z0-9]/i.test(s));
    $("#strength").dataset.score = s.length < 8 ? "" : score + 1;
    $("#strength").textContent = s.length < 8 ? "Use at least 8 characters" :
      ["Weak", "Fair", "Good", "Strong"][score] + " password";
    const confirm = input.form.elements.confirmPassword;
    if (confirm.value) validateInput(confirm);
  }
  if (input.id === "theme") switchTheme(input);
  if (input.id === "motion") {
    motion = input.checked;
    preference("motion", motion ? "on" : "off");
    root.classList.toggle("still", !motion);
  }
  if (input.id === "compact") {
    document.body.classList.toggle("compact", input.checked);
    preference("compact", String(input.checked));
  }
  if (input.closest(".filters") || input.id === "courseFilter" || input.name === "courseIds")
    updateFilters(input);
});
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && $("#globalSearch") && !modal.open) {
    e.preventDefault();
    navigation(false);
    $("#globalSearch").focus();
  }
  if (e.key === "Escape" && $("#popover")) {
    $("#popover").hidden = true;
    if ($(".workspace.open")) action("collapse");
  }
  if (["ArrowDown", "ArrowUp"].includes(e.key) && $("#popover:not([hidden]).results")) {
    const entries = [$("#globalSearch"), ...$$("#popover a")];
    const i = entries.indexOf(e.target);
    if (i === -1) return;
    e.preventDefault();
    entries[(i + (e.key === "ArrowDown" ? 1 : -1) + entries.length) % entries.length].focus();
  }
});
window.addEventListener("hashchange", () => transition("page", render));
setInterval(clock, 15000);
async function boot() {
  try {
    await session();
  } catch {
    app.innerHTML = `<section class="retry">${brand}<h2>Server unavailable</h2><p>Check your connection and try again.</p>${button("Retry", "retry", "refresh-cw")}</section>`;
    return;
  }
  await start();
}
root.classList.toggle("still", !motion);
document.body.classList.toggle("compact", preference("compact") === "true");
applyTheme(root.dataset.theme);
boot();
