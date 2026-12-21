"use strict";
// Shared state lives only in this page. Every refresh reads the server again.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) =>
  Array.from(root.querySelectorAll(selector));
const app = $("#app"),
  modal = $("#modal");
let csrf = "",
  user = null,
  data = {},
  page = "",
  charts = [],
  motion = preference("motion") !== "off",
  toastTimer;
const admin = () => user?.role === "ADMIN";
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const icon = (name, size = 18) =>
  `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${shapes[name] || ""}</svg>`;
const brand = `<div class="brand"><img alt="" src="/assets/mark.svg" width="32" height="32"><span>campuslarp</span></div>`;
const avatar = (name) =>
  `<span class="avatar" aria-hidden="true">${esc(
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase(),
  )}</span>`;
// A status is its word on a tint. Codes and counts are plain tags.
const badge = (status) =>
  `<span class="badge ${{ Active: "good", Enrolled: "good", Pending: "wait", Completed: "done", Graduated: "done", Dropped: "bad" }[status] || ""}">${esc(status)}</span>`;
const tag = (text) => `<span class="tag">${esc(text)}</span>`;
const dateKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const asDate = (v) =>
  new Date(typeof v === "string" && v.length === 10 ? v + "T00:00:00" : v);
const pretty = (
  v,
  options = { day: "numeric", month: "short", year: "numeric" },
) => asDate(v).toLocaleDateString("en-GB", options);
const timeOf = (v) =>
  asDate(v).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const empty = (message) =>
  `<div class="empty">${icon("book-open")}<p>${esc(message)}</p></div>`;
const button = (label, action, symbol = "", cls = "secondary") =>
  `<button type="button" class="${cls}" data-action="${action}">${symbol ? icon(symbol, 16) : ""}${esc(label)}</button>`;
const tool = (label, action, symbol) =>
  `<button type="button" class="tool" data-action="${action}" aria-label="${esc(label)}" title="${esc(label)}">${icon(symbol)}</button>`;
// One-tap filter: a radio group drawn as a row of chips. Its first value, "", means everything.
const chips = (name, label, items) =>
  `<div class="chips" role="radiogroup" aria-label="${esc(label)}">${items.map(([value, text, count]) =>
    `<label><input type="radio" name="${name}" value="${esc(value)}" ${value === "" ? "checked" : ""}><span>${esc(text)} <b>${count}</b></span></label>`).join("")}</div>`;
// The length of the bar only repeats a number that is written next to it.
const meter = (part) => `<div class="meter" style="--part:${part || 0}"></div>`;
const yearOf = (e) => `${e.academicYear}/${String(e.academicYear + 1).slice(-2)}`;
const titleRow = (title, sub, actions = "") =>
  `<header class="heading"><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div class="actions">${actions}</div></header>`;

function preference(key, value) {
  try {
    if (value === undefined) return localStorage.getItem("campuslarp." + key);
    localStorage.setItem("campuslarp." + key, value);
  } catch {
    // Storage may be unavailable in private browsing. Keep in-memory settings.
  }
}
const root = document.documentElement;
const animate = () => motion && !matchMedia("(prefers-reduced-motion: reduce)").matches;
const dark = () => root.dataset.theme === "dark";
const themeButton = () => tool(dark() ? "Switch to light mode" : "Switch to dark mode",
  "theme", dark() ? "sun" : "moon");
function applyTheme(value) {
  root.dataset.theme = value === "dark" ? "dark" : "light";
  $('meta[name="theme-color"]').content = dark() ? "#14101e" : "#f6f3fb";
  for (const toggle of $$('[data-action="theme"]')) {
    toggle.title = dark() ? "Switch to light mode" : "Switch to dark mode";
    toggle.setAttribute("aria-label", toggle.title);
    toggle.innerHTML = icon(dark() ? "sun" : "moon");
  }
  if ($("#theme")) $("#theme").checked = dark();
  recolorCharts();
}
// Runs a change as a view transition. The kind picks its animation in app.css.
function transition(kind, change) {
  if (!animate() || !document.startViewTransition) return change();
  root.dataset.move = kind;
  const current = (transition.current = document.startViewTransition(change));
  current.finished.finally(() => {
    if (transition.current === current) delete root.dataset.move;
  });
}
// The new theme opens as a circle from the control that was used.
function switchTheme(trigger) {
  const next = dark() ? "light" : "dark";
  preference("theme", next);
  const { left, top, width, height } = trigger.getBoundingClientRect();
  root.style.setProperty("--x", left + width / 2 + "px");
  root.style.setProperty("--y", top + height / 2 + "px");
  transition("theme", () => applyTheme(next));
}
// Parts marked .reveal wait until they scroll into view.
const seen = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries)
    if (isIntersecting) {
      target.classList.add("seen");
      seen.unobserve(target);
    }
});
new MutationObserver(() => $$(".reveal:not(.seen)").forEach((el) => seen.observe(el)))
  .observe(app, { childList: true, subtree: true });
// Cards lean toward the mouse. app.css reads --mx and --my, from -0.5 to 0.5.
let leaning;
const lean = (el, x = 0, y = 0) => {
  el.style.setProperty("--mx", x);
  el.style.setProperty("--my", y);
};
document.addEventListener("pointermove", (e) => {
  const el = e.pointerType === "mouse" && animate() ? e.target.closest(".tilt, .scene") : null;
  if (leaning && leaning !== el) lean(leaning);
  leaning = el;
  if (!el) return;
  const { left, top, width, height } = el.getBoundingClientRect();
  lean(el, (e.clientX - left) / width - 0.5, (e.clientY - top) / height - 0.5);
});
window.addEventListener("storage", (e) => {
  if (e.key === "campuslarp.theme") applyTheme(e.newValue);
});
function toast(message, error = false) {
  const box = $("#toast");
  box.className = error ? "error" : "";
  box.innerHTML =
    icon(error ? "circle-alert" : "circle-check") +
    `<span>${esc(message)}</span>`;
  (modal.open ? modal : document.body).append(box);
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (box.hidden = true), 4200);
}
function closeModal() {
  document.body.append($("#toast"));
  if (!modal.open) return;
  modal.close();
  modal.inert = true;
  // Empty the dialog after its exit transition, unless another one opened meanwhile.
  Promise.allSettled(modal.getAnimations().map((a) => a.finished)).then(() => {
    if (!modal.open) modal.innerHTML = "";
  });
}
function popup(title, body, panel = false) {
  closeModal();
  modal.inert = false;
  modal.className = panel ? "drawer" : "";
  modal.innerHTML = `<div class="row"><h2 id="dialogTitle">${esc(title)}</h2>${tool("Close", "close", "x")}</div>${body}`;
  modal.setAttribute("aria-labelledby", "dialogTitle");
  modal.showModal();
}
modal.addEventListener("cancel", (e) => {
  e.preventDefault();
  closeModal();
});
modal.addEventListener("click", (e) => {
  if (
    e.target === modal &&
    (e.clientY < modal.getBoundingClientRect().top ||
      e.clientY > modal.getBoundingClientRect().bottom ||
      e.clientX < modal.getBoundingClientRect().left ||
      e.clientX > modal.getBoundingClientRect().right)
  )
    closeModal();
});

async function api(path, method = "GET", body) {
  const headers = { "X-CSRF-TOKEN": csrf };
  if (body instanceof URLSearchParams)
    headers["Content-Type"] = "application/x-www-form-urlencoded";
  else if (body) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch("/api/" + path, {
      method,
      body,
      headers,
      cache: "no-store",
      credentials: "same-origin",
    });
  } catch {
    throw Error("Connection interrupted. Check Spring Boot and try again.");
  }
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && user) endSession();
    if (response.status === 403 || response.status === 401) {
      if (path !== "session") {
        const previous = user;
        await session().catch(() => {});
        if (previous && user?.id !== previous.id) endSession();
      }
    }
    throw Error(
      result?.message ||
        {
          401:
            path === "login"
              ? "Email or password is incorrect."
              : "Please sign in again.",
          403: "Access denied or session expired. Please try again.",
          503: "Check the CampuslyDB connection.",
        }[response.status] ||
        "campuslarp could not complete the request. Check the server.",
    );
  }
  return result;
}
async function session() {
  const state = await api("session");
  csrf = state.csrf;
  user = state.user || null;
}
async function run(task, trigger) {
  if (trigger?.disabled) return;
  if (trigger) {
    trigger.disabled = true;
    trigger.classList.add("busy");
  }
  try {
    await task();
  } catch (e) {
    toast(e.message, true);
  } finally {
    if (trigger) {
      trigger.disabled = false;
      trigger.classList.remove("busy");
    }
  }
}
// Safe CSV cells, including spreadsheet formula prefixes, embedded quotes and newlines.
function csv(name, rows) {
  const quote = (v) => {
    let s = String(v ?? "");
    if (/^[\s]*[=+\-@]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  const file = new Blob(
    ["\uFEFF" + rows.map((row) => row.map(quote).join(",")).join("\r\n")],
    { type: "text/csv;charset=utf-8" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = "campuslarp-" + name + "-" + dateKey() + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function field(
  name,
  label,
  value = "",
  type = "text",
  attrs = "",
  symbol = "",
  required = true,
) {
  const password = type === "password";
  const hint = { email: "you@example.com", password: "Enter your password",
    confirmPassword: "Repeat your password", username: "Choose a username", fullName: "Your full name" };
  return `<div class="field"><label for="field-${name}">${esc(label)}</label>
    <div class="control ${symbol ? "with-icon" : ""}">${symbol ? icon(symbol) : ""}
    <input id="field-${name}" type="${type}" name="${name}" value="${esc(value)}" placeholder="${symbol ? hint[name] : ""}" ${attrs} ${required ? "required" : ""}>
    ${password ? tool("Show password", "reveal", "eye") : ""}</div></div>`;
}
const options = (items, value) =>
  items
    .map((it) => {
      let [id, label] = Array.isArray(it) ? it : [it, it];
      return `<option value="${esc(id)}" ${String(value) === String(id) ? "selected" : ""}>${esc(label)}</option>`;
    })
    .join("");
const select = (name, label, items, value = "", filter = false) =>
  `<label class="field"><span>${esc(label)}</span><select name="${name}" ${filter ? "" : "required"}>${filter || value === "" ? '<option value="">' + (filter ? "All" : "Choose…") + "</option>" : ""}${options(items, value)}</select></label>`;
const description = (v) =>
  `<label class="field wide"><span>Description (optional)</span><textarea name="description" maxlength="600" placeholder=" ">${esc(v)}</textarea></label>`;
// Native searchable suggestion list plus exact-match validation before posting the ID.
function lookup(name, label, items, value) {
  const choices = items.map((it) => [
    it.id,
    it.registrationNo
      ? `${it.fullName} (${it.registrationNo})`
      : `${it.name} (${it.code})`,
  ]);
  return `<div class="wide">${field(name, label, choices.find((c) => c[0] === value)?.[1] || "", "text", 'autocomplete="off" list="list-' + name + '"')}
 <datalist id="list-${name}">${choices.map(([id, text]) => `<option data-id="${id}" value="${esc(text)}"></option>`).join("")}</datalist></div>`;
}
function validateInput(input) {
  if (!input.name) return;
  input.setCustomValidity("");
  if (
    input.list &&
    input.value &&
    !Array.from(input.list.options).some((o) => o.value === input.value)
  )
    input.setCustomValidity("Choose a suggestion from the list.");
  if (
    input.name === "confirmPassword" &&
    input.value !== input.form.elements.password.value
  )
    input.setCustomValidity("Passwords must match.");
  if (input.name === "username" && input.validity.patternMismatch)
    input.setCustomValidity("Use 3–32 letters, numbers, dots, hyphens or underscores.");
  if (input.type === "email" && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value))
    input.setCustomValidity("Enter an email address with a domain.");
  if (input.type === "text" && input.required && !input.value.trim())
    input.setCustomValidity("Please enter a value.");
  if (
    input.name === "admissionDate" &&
    input.value <= input.form.elements.birthDate.value
  )
    input.setCustomValidity("Admission must follow birth.");
  if (
    (input.name === "phone" && !/^\+?[0-9() -]{7,23}$/.test(input.value)) ||
    (input.name === "phone" &&
      !/^\d{7,15}$/.test(input.value.replace(/\D/g, "")))
  )
    input.setCustomValidity("Enter a phone number with 7 to 15 digits.");
  input.classList.add("touched");
  input.setAttribute("aria-invalid", String(!input.validity.valid));
}
function formData(form) {
  const values = Object.fromEntries(new FormData(form));
  for (const input of $$("[name]", form)) {
    if (input.list)
      values[input.name] = Number(
        Array.from(input.list.options).find((o) => o.value === input.value)
          ?.dataset.id,
      );
    else if (
      typeof values[input.name] === "string" &&
      !input.name.toLowerCase().includes("password")
    )
      values[input.name] = values[input.name].trim();
  }
  for (const key of [
    "semester",
    "academicYear",
    "credits",
    "departmentId",
    "studentId",
  ])
    if (key in values) values[key] = Number(values[key]);
  return values;
}
function valid(root) {
  const inputs = $$("input,select,textarea", root);
  inputs.forEach(validateInput);
  const invalid = inputs.find((i) => !i.checkValidity());
  if (invalid) {
    invalid.focus();
    toast(invalid.validationMessage, true);
    return false;
  }
  return true;
}
function table(headers, rows, name = "") {
  return rows.length
    ? `<div class="scroll"><table class="${name}"><thead><tr>${headers.map((h) => h ? `<th scope="col">${h}</th>` : "<td></td>").join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`
    : empty("No matching records.");
}
const terms = Array.from({ length: 12 }, (_, i) => i + 1);
const states = ["Active", "Inactive", "Graduated"];
const enrollmentStates = ["Enrolled", "Pending", "Completed", "Dropped"];
const departments = () => data.departments.map((d) => [d.id, d.name]);
const find = (type, id) => indexes[type]?.get(Number(id));
const credits = (rows) =>
  rows.reduce(
    (sum, e) => sum + (e.status === "Enrolled" ? Number(e.credits) : 0),
    0,
  );
