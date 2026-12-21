"use strict";
// Students: filters, ordering and selected IDs are local to the current table.
let studentRows = [],
  selected = new Set(),
  sortKey = "",
  direction = 1,
  number = 1,
  editorId;
// Cards or table, per catalog. Kept in memory too, in case storage is blocked.
const layouts = {};
const layoutOf = (type) => layouts[type] || preference(type) || "grid";
const size = 10;
const singular = {
  departments: "department",
  courses: "course",
  events: "event",
  students: "student",
  enrollments: "enrollment",
};
const actionsFor = (type, id) =>
  admin()
    ? `<div class="actions">${tool("Edit " + singular[type], "edit:" + type + ":" + id, "pencil") + tool("Delete " + singular[type], "delete:" + type + ":" + id, "trash-2")}</div>`
    : "";
const queryBox = (label) =>
  `<label class="search">${icon("search")}<input name="q" type="search" aria-label="${label}" placeholder="${label}"></label>`;
const match = (q, ...fields) =>
  fields.join(" ").toLowerCase().includes(q.trim().toLowerCase());
const getFilter = (name) =>
  $(`.filters [name="${name}"]:not([type="radio"]:not(:checked))`)?.value || "";
// One chip per value with its number of records, plus one for all of them.
const countChips = (name, label, rows, values) =>
  chips(name, label, [["", "All", rows.length], ...values.map((v) => {
    const [value, text] = Array.isArray(v) ? v : [v, v];
    return [value, text, rows.filter((r) => String(r[name]) === String(value)).length];
  })]);
const matchesFilter = (r, key) =>
  !getFilter(key) || String(r[key]) === getFilter(key);

function studentPage() {
  selected.clear();
  number = 1;
  sortKey = "";
  $("#main").innerHTML =
    titleRow(
      "Students",
      data.students.length + " students in your directory",
      button("Add student", "go:add", "plus", "primary"),
    ) +
    `<section class="card directory"><div class="filters">${countChips("status", "Status", data.students, states)}${queryBox("Name, ID or registration no.")}
 ${select("departmentId", "Department", departments(), "", true) + select("semester", "Semester", terms, "", true) + select("section", "Section", [...new Set(data.students.map((s) => s.section))].sort(), "", true)}</div>
 <div class="row table-tools"><strong id="selection"></strong><div class="actions">${button("Export CSV", "studentCSV", "download") + button("Print", "studentPrint", "printer")}</div></div>
 <div id="records"></div></section>`;
  filterStudents();
}
function filterStudents() {
  studentRows = data.students.filter(
    (s) =>
      match(getFilter("q"), s.fullName, "ST-" + s.id, s.registrationNo) &&
      ["departmentId", "semester", "section", "status"].every((k) =>
        matchesFilter(s, k),
      ),
  );
  number = 1;
  selected.clear();
  drawStudents();
}
function studentName(s) {
  return `<button class="person text" data-action="view:${s.id}">${avatar(s.fullName)}<span><b>${esc(s.fullName)}</b><small>ST-${s.id}</small></span></button>`;
}

function pager(pages) {
  if (pages <= 1) return "";
  return `<div class="pager">${number > 1 ? tool("Previous page", "paginate:" + (number - 1), "chevron-left") : ""}Page ${number} of ${pages}${number < pages ? tool("Next page", "paginate:" + (number + 1), "chevron-right") : ""}</div>`;
}
function drawStudents() {
  if (sortKey)
    studentRows.sort(
      (a, b) =>
        direction *
        String(a[sortKey]).localeCompare(String(b[sortKey]), undefined, {
          numeric: true,
        }),
    );
  const pages = Math.max(1, Math.ceil(studentRows.length / size));
  const rows = studentRows.slice((number - 1) * size, number * size);
  const sort = (key, label) =>
    button(
      label,
      "sort:" + key,
      sortKey === key
        ? direction > 0
          ? "arrow-up"
          : "arrow-down"
        : "arrow-up-down",
      "text",
    );
  $("#selection").textContent = selected.size
    ? selected.size + " selected"
    : studentRows.length + " results";
  $("#records").innerHTML =
    table(
      [
        `<input type="checkbox" aria-label="Select current page" id="all" ${rows.every((r) => selected.has(r.id)) ? "checked" : ""}>`,
        sort("fullName", "Student"),
        sort("registrationNo", "Registration"),
        sort("department", "Department"),
        sort("semester", "Semester"),
        sort("section", "Section"),
        sort("status", "Status"),
        "",
      ],
      rows.map(
        (
          s,
        ) => `<tr><td><input type="checkbox" aria-label="Select ST-${s.id}" data-pick="${s.id}" ${selected.has(s.id) ? "checked" : ""}></td>
 <td>${studentName(s)}</td><td>${esc(s.registrationNo)}</td><td>${tag(s.departmentCode)}</td>
 <td>${s.semester}</td><td>${esc(s.section)}</td><td>${badge(s.status)}</td>
 <td>${tool("Student actions", "menu:" + s.id, "ellipsis")}</td></tr>`,
      ),
      "students",
    ) +
    pager(pages);
  if ($("#all")) $("#all").indeterminate = rows.some(r => selected.has(r.id)) && !$("#all").checked;
}
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.id === "all" || el.dataset.pick) {
    const ids =
      el.id === "all"
        ? studentRows.slice((number - 1) * size, number * size).map((r) => r.id)
        : [Number(el.dataset.pick)];
    for (const id of ids) el.checked ? selected.add(id) : selected.delete(id);
    drawStudents();
  }
});
function exportStudents(print) {
  const rows = studentRows.filter((s) => !selected.size || selected.has(s.id));
  if (!rows.length) throw Error("No records to export.");
  const fields = {
    id: "Student ID",
    fullName: "Name",
    registrationNo: "Registration",
    department: "Department",
    semester: "Semester",
    section: "Section",
    status: "Status",
    program: "Program",
    admissionDate: "Admission",
    email: "Email",
    phone: "Phone",
    address: "Address",
    fatherName: "Father",
    gender: "Gender",
    birthDate: "Birth date",
    createdAt: "Registered",
  };
  if (!print)
    return csv("students", [
      Object.values(fields),
      ...rows.map((s) => Object.keys(fields).map((k) => s[k])),
    ]);
  const sheet = document.createElement("section");
  sheet.id = "sheet";
  sheet.innerHTML =
    `<h2>campuslarp student directory</h2><p>${pretty(new Date())}, ${rows.length} students</p>` +
    table(
      Object.values(fields).slice(0, 7),
      rows.map(
        (s) =>
          "<tr>" +
          Object.keys(fields)
            .slice(0, 7)
            .map((k) => "<td>" + esc(s[k]) + "</td>")
            .join("") +
          "</tr>",
      ),
    );
  document.body.append(sheet);
  window.print();
  sheet.remove();
}
async function showStudent(id) {
  const route = location.hash;
  const s = await api("students/" + id);
  if (!user || location.hash !== route) return;
  popup(
    "Student profile",
    `${idCard(s)}
 <div class="row">${badge(s.status)}<a class="link" href="#students/${s.id}">Full student record</a></div>
 <h3>Personal details</h3>${facts({ "Father’s name": s.fatherName, Birthday: pretty(s.birthDate), Gender: s.gender, Email: s.email, Phone: s.phone, Address: s.address })}
 <h3>Academic details</h3>${facts({ Department: s.department, Program: s.program, Semester: s.semester, Section: s.section, Admission: pretty(s.admissionDate), Registered: pretty(s.createdAt) })}
 <h3>Courses, ${credits(s.enrollments)} enrolled credits</h3>
 ${s.enrollments.map((e) => `<div class="line"><div>${esc(e.name)}<small>${yearOf(e)}, semester ${e.semester}, ${e.credits} credits</small></div>${badge(e.status)}</div>`).join("") || "<p>No course registrations yet.</p>"}
 <div class="actions">${button("Delete", "delete:students:" + id, "trash-2", "danger") + button("Edit student", "edit:students:" + id, "pencil", "primary")}</div>`,
    true,
  );
}
function studentEditor(s = {}) {
  editorId = s.id;
  if (!data.departments.length) {
    $("#main").innerHTML =
      titleRow("Add student", "Start with a department.") +
      `<div class="card">${empty("Students need a home department.") + button("Add department", "new:departments", "plus", "primary")}</div>`;
    return;
  }
  const code = 'pattern="[a-zA-Z0-9][a-zA-Z0-9._\\/\\-]*"';
  $("#main").innerHTML =
    titleRow(
      s.id ? "Edit student" : "Add student",
      s.id
        ? "Student ID ST-" + s.id
        : "A unique student ID will be assigned on save.",
    ) +
    `<div class="compose"><form id="studentForm" class="card editor" novalidate>
 <div class="steps"><b>1 <span>Personal details</span></b><b>2 <span>Academic details</span></b></div>
 <small>All fields are required</small>
 <section class="form-grid" id="first">
 ${field("fullName", "Full name", s.fullName, "text", 'maxlength="100"') + field("fatherName", "Father’s name", s.fatherName, "text", 'maxlength="100"')}
 ${field("birthDate", "Date of birth", s.birthDate, "date", 'max="' + dateKey(new Date(Date.now() - 86400000)) + '"') + select("gender", "Gender", ["Female", "Male", "Other", "Prefer not to say"], s.gender)}
 ${field("email", "Email address", s.email, "email", 'maxlength="254"') + field("phone", "Phone number", s.phone, "tel", 'maxlength="24"')}
 <div class="wide">${field("address", "Address", s.address, "text", 'maxlength="300"')}</div>
 </section>
 <section class="form-grid" id="second" hidden>
 ${field("registrationNo", "Registration number", s.registrationNo, "text", code + ' maxlength="32"') + field("program", "Degree program", s.program, "text", 'maxlength="100"')}
 ${lookup("departmentId", "Search departments", data.departments, s.departmentId)}
 ${select("semester", "Semester", terms, s.semester) + field("section", "Section", s.section, "text", code + ' maxlength="8"')}
 ${field("admissionDate", "Admission date", s.admissionDate || dateKey(), "date") + select("status", "Status", states, s.status || "Active")}
 </section>
 <footer>${button("Clear form", "clear", "rotate-ccw", "text")}<div class="actions">${button("Cancel", "go:students") + button("Back", "back", "", "secondary previous")}<button class="primary" id="nextStep">Continue</button></div></footer>
 </form><section class="sample-card" aria-label="Student card preview"><div id="cardPreview" class="tilt"></div><p>The student card fills in as you type.</p></section></div>`;
  previewCard();
}
function previewCard() {
  const s = formData($("#studentForm"));
  $("#cardPreview").innerHTML = idCard({
    id: editorId || "new",
    fullName: s.fullName || "Student name",
    program: s.program || "Degree program",
    registrationNo: s.registrationNo || "Registration number",
    semester: s.semester || "?",
    section: s.section || "?",
  });
}
function step(second) {
  $("#first").hidden = second;
  $("#second").hidden = !second;
  $(".editor").classList.toggle("step2", second);
  $("#nextStep").textContent = second ? "Save student" : "Continue";
  $(second ? "#second input" : "#first input").focus();
}
function catalog(type) {
  const dept = type === "departments";
  const grid = layoutOf(type) === "grid";
  $("#main").innerHTML =
    titleRow(
      dept ? "Departments" : "Courses",
      dept
        ? "Who runs each department, with its students and courses."
        : "The full catalog. Each bar compares enrollment with the fullest course.",
      button(grid ? "Table" : "Cards", "layout", grid ? "list" : "layout-grid") +
        (admin()
          ? button("Add " + singular[type], "new:" + type, "plus", "primary")
          : ""),
    ) +
    `<div class="filters">${
      (dept ? "" : countChips("departmentId", "Department", data.courses, departments())) +
      queryBox(dept ? "Department, head or code" : "Course or code") +
      (dept
        ? ""
        : select("semester", "Semester", terms, "", true) +
          select(
            "active",
            "Status",
            [
              ["true", "Active"],
              ["false", "Inactive"],
            ],
            "",
            true,
          ))
    }</div><div id="catalog"></div>`;
  drawCatalog(type);
}
function drawCatalog(type) {
  const dept = type === "departments";
  const items = data[type].filter(
    (r) =>
      match(getFilter("q"), r.name, r.code, r.head || "") &&
      (dept ||
        ["departmentId", "semester", "active"].every((k) =>
          matchesFilter(r, k),
        )),
  );
  if (layoutOf(type) === "grid") {
    // Bars and the lead card compare with the whole list, so a filter never changes them.
    const size = dept ? "students" : "enrolled";
    const top = Math.max(...data[type].map((r) => r[size]));
    const lead = dept && data[type].find((r) => top && r[size] === top);
    items.sort((a, b) => (b === lead) - (a === lead));
    $("#catalog").innerHTML = `<div class="tiles ${type}">${
      items
        .map(
          (
            r,
          ) => `<section class="tile tilt arcs reveal ${r === lead ? "plum lead" : ""}" style="--name:${type}-${r.id}"><div class="row"><span class="glyph" aria-hidden="true">${esc(r.code)}</span>${actionsFor(type, r.id)}</div>
 ${dept ? `<h2><a href="#departments/${r.id}">${esc(r.name)}</a></h2><p>${esc(r.head)}${r === lead && r.description ? `<br>${esc(r.description)}` : ""}</p>`
   : `<h2><button data-action="course:${r.id}">${esc(r.name)}</button></h2><p>${esc(r.department)}, semester ${r.semester}</p>`}
 ${meter(r[size] / top)}<div class="row"><span><b>${r[size]}</b> ${r[size] === 1 && dept ? "student" : size}</span><span>${dept ? `<b>${r.courses}</b> ${r.courses === 1 ? "course" : "courses"}` : `<b>${r.credits}</b> credit hours`}</span>${dept || r.active ? "" : badge("Inactive")}</div></section>`,
        )
        .join("") || empty(`No matching ${type}.`)
    }</div>`;
  } else {
    $("#catalog").innerHTML =
      '<div class="card">' +
      table(
        dept
          ? ["Department", "Code", "Head", "Students", "Courses", ""]
          : [
              "Course",
              "Code",
              "Department",
              "Semester",
              "Credits",
              "Enrolled",
              "Status",
              "",
            ],
        items.map(
          (
            r,
          ) => `<tr><td>${button(r.name, (dept ? "department:" : "course:") + r.id, "", "text")}</td><td>${tag(r.code)}</td>
 ${dept ? `<td>${esc(r.head)}</td><td>${r.students}</td><td>${r.courses}</td>` : `<td>${esc(r.department)}</td><td>${r.semester}</td><td>${r.credits}</td><td>${r.enrolled}</td><td>${badge(r.active ? "Active" : "Inactive")}</td>`}
 <td>${actionsFor(type, r.id)}</td></tr>`,
        ),
        type,
      ) +
      "</div>";
  }
}
function enrollmentPage() {
  number = 1;
  $("#main").innerHTML =
    titleRow(
      "Enrollments",
      "Which student takes which course, by semester and year.",
      button("Enroll student", "new:enrollments", "plus", "primary"),
    ) +
    `<section class="card ledger"><div class="filters">${countChips("status", "Status", data.enrollments, enrollmentStates) + queryBox("Student, course or registration") + select("semester", "Semester", terms, "", true) + select("academicYear", "Starting year", [...new Set(data.enrollments.map((r) => r.academicYear))], "", true)}</div><div id="enrollmentRows"></div></section>`;
  drawEnrollments();
}
function drawEnrollments() {
  const rows = data.enrollments.filter(
    (r) =>
      match(getFilter("q"), r.fullName, r.registrationNo, r.course, r.code) &&
      ["semester", "academicYear", "status"].every((k) => matchesFilter(r, k)),
  );
  const pages = Math.max(1, Math.ceil(rows.length / size));
  number = Math.min(number, pages);
  $("#enrollmentRows").innerHTML =
    `<p>${rows.length} records, ${credits(rows)} enrolled credit hours</p>` +
    table(
      ["Student", "Course", "Year", "Semester", "Credits", "Status", ""],
      rows.slice((number - 1) * size, number * size).map(
        (e) =>
          `<tr><td>${studentName({ id: e.studentId, fullName: e.fullName })}</td><td><a class="text" href="#enrollments/${e.id}">${esc(e.course)}</a><small>${esc(e.code)}</small></td><td>${yearOf(e)}</td><td>${e.semester}</td><td>${e.credits}</td><td>${badge(e.status)}</td><td>${actionsFor("enrollments", e.id)}</td></tr>`,
      ),
      "enrollments",
    ) + pager(pages);
}

function updateFilters(input) {
  if (input.id === "courseFilter") {
    $$(".course-choice").forEach(
      (el) => (el.hidden = !match(input.value, el.textContent)),
    );
    return;
  }
  if (input.name === "courseIds") {
    $("#creditCount").textContent =
      $$("[name=courseIds]:checked").reduce(
        (n, c) => n + find("courses", c.value).credits,
        0,
      ) + " credits selected";
    return;
  }
  // Chips rearrange the cards. Typing redraws them in place.
  if (input.type === "radio" && ["courses", "agenda"].includes(page))
    return transition("filter", page === "agenda" ? drawAgenda : () => drawCatalog(page));
  if (page === "agenda") drawAgenda();
  else if (page === "students") filterStudents();
  else if (page === "enrollments") {
    number = 1;
    drawEnrollments();
  }
  else if (page === "activity") drawHistory();
  else drawCatalog(page);
}
function resourceForm(type, r = {}) {
  let fields = "";
  const nameCode = () =>
    field("name", "Name", r.name, "text", 'maxlength="100"') +
    field(
      "code",
      "Code",
      r.code,
      "text",
      'maxlength="' + (type === "courses" ? 16 : 12) + '"',
    );
  switch (type) {
    case "departments":
      fields =
        nameCode() +
        field("head", "Head of department", r.head, "text", 'maxlength="100"') +
        description(r.description);
      break;
    case "courses":
      if (!data.departments.length) return popup("Add a department first",
        '<p>Every course belongs to a department.</p>' + button("Add department", "new:departments", "plus", "primary"));
      fields =
        nameCode() +
        lookup(
          "departmentId",
          "Search departments",
          data.departments,
          r.departmentId,
        ) +
        field(
          "credits",
          "Credit hours",
          r.credits || 3,
          "number",
          'min="1" max="6"',
        ) +
        select("semester", "Semester", terms, r.semester || 1) +
        select(
          "active",
          "Course status",
          [
            ["true", "Active"],
            ["false", "Inactive"],
          ],
          r.active ?? true,
        ) +
        description(r.description);
      break;
    case "enrollments": {
      const available = data.courses.filter((c) => c.active);
      if (!r.id && (!available.length || !data.students.length))
        return popup("Prepare an enrollment",
          '<p>You need a student and at least one active course to enroll.</p><div class="actions">' +
          (!data.students.length ? button("Add student", "go:add", "plus") : "") +
          (!available.length ? button("Courses", "go:courses", "book-open", "primary") : "") + '</div>');
      fields =
        (r.id
          ? `<p class="wide">${esc(r.fullName)}, ${esc(r.course)}</p>`
          : lookup("studentId", "Search students", data.students, r.studentId) +
            select("semester", "Semester", terms, r.semester || 1) +
            field(
              "academicYear",
              "Academic year starts",
              new Date().getFullYear(),
              "number",
              'min="1900" max="2200"',
            ) +
            `<div class="wide"><input type="search" id="courseFilter" placeholder="Find available courses" aria-label="Find available courses">
 <div class="choices">${available.map((c) => `<label class="check course-choice"><input type="checkbox" name="courseIds" value="${c.id}" ${c.id === r.courseId ? "checked" : ""}>${esc(c.code)} ${esc(c.name)} (${c.credits})</label>`).join("")}</div><small id="creditCount">0 credits selected</small></div>`) +
        select("status", "Status", enrollmentStates, r.status || "Enrolled");
      break;
    }
    case "events":
      fields =
        field("title", "Event title", r.title, "text", 'maxlength="120"') +
        select(
          "kind",
          "Type",
          ["Exam", "Deadline", "Workshop", "Holiday", "Other"],
          r.kind || "Exam",
        ) +
        field(
          "startsAt",
          "Date and time",
          r.startsAt?.slice(0, 16) || dateKey(chosenDay) + "T09:00",
          "datetime-local",
        ) +
        field(
          "location",
          "Location (optional)",
          r.location,
          "text",
          'maxlength="120"', "", false,
        ) +
        description(r.description);
      break;
  }
  popup(
    (r.id ? "Edit " : "Add ") + singular[type],
    `<form id="resourceForm" data-type="${type}" data-id="${r.id || ""}" novalidate><div class="form-grid">${fields}</div>
 <div class="actions">${button("Cancel", "close")}<button class="primary">Save ${singular[type]}</button></div></form>`,
  );
  if (r.courseId && $("#creditCount")) updateFilters($("[name=courseIds]"));
}
async function academicSubmit(form) {
  if (form.id === "studentForm") {
    if (!$("#first").hidden) {
      if (valid($("#first"))) step(true);
      return;
    }
    if (!valid($("#second"))) return;
    const result = await api(
      "students" + (editorId ? "/" + editorId : ""),
      editorId ? "PUT" : "POST",
      formData(form),
    );
    return changed("Student ST-" + result.id + " saved.", "students");
  }
  const { type, id } = form.dataset;
  const values = formData(form);
  if (type === "courses") values.active = values.active === "true";
  if (type === "enrollments" && !id) {
    values.courseIds = $$("[name=courseIds]:checked", form).map((el) =>
      Number(el.value),
    );
    if (!values.courseIds.length) throw Error("Select at least one course.");
  }
  await api(type + (id ? "/" + id : ""), id ? "PUT" : "POST", values);
  if (type === "events") chosenDay = asDate(values.startsAt);
  return changed("Saved successfully.");
}
async function academicAction(key, id, extra, el) {
  switch (key) {
    case "layout": {
      const grid = layoutOf(page) !== "grid";
      layouts[page] = grid ? "grid" : "table";
      preference(page, layouts[page]);
      el.innerHTML = icon(grid ? "list" : "layout-grid", 16) + (grid ? "Table" : "Cards");
      return transition("filter", () => drawCatalog(page));
    }
    case "view":
      return showStudent(id);
    case "department":
      return go("departments/" + id);
    case "course":
      return go("courses/" + id);
    case "menu":
      return popup(
        find("students", id).fullName,
        `<div class="menu">${button("View profile", "view:" + id, "user-round") + button("Edit student", "edit:students:" + id, "pencil") + button("Delete student", "delete:students:" + id, "trash-2", "danger")}</div>`,
      );
    case "paginate":
      number = +id;
      return page === "enrollments" ? drawEnrollments() : drawStudents();
    case "sort":
      direction = sortKey === id ? -direction : 1;
      sortKey = id;
      number = 1;
      drawStudents();
      return;
    case "studentCSV":
      return exportStudents(false);
    case "studentPrint":
      return exportStudents(true);
    case "back":
      return step(false);
    case "clear":
      return popup(
        "Clear this form?",
        `<p>Unsaved entries will be discarded.</p><div class="actions">${button("Cancel", "close") + button("Clear form", "reset", "", "danger")}</div>`,
      );
    case "reset":
      closeModal();
      return studentEditor(editorId ? { id: editorId } : {});
    case "enrollStudent":
      return resourceForm("enrollments", { studentId: Number(id), semester: find("students", id).semester });
    case "enrollCourse":
      return resourceForm("enrollments", { courseId: Number(id), semester: find("courses", id).semester });
    case "addCourse":
      return resourceForm("courses", { departmentId: Number(id) });
    case "new":
      return resourceForm(id);
    case "edit":
      if (id === "students") {
        closeModal();
        return go("students/" + extra + "/edit");
      }
      return resourceForm(id, find(id, extra));
    case "delete": {
      const record = find(id, extra);
      const label = record.fullName || record.name || record.title;
      return popup(
        "Delete " + singular[id] + "?",
        `<p>${esc(label)}, record ${extra}</p><p>${id === "students" ? "All enrollments for this student will also be removed. " : ""}This cannot be undone.</p><div class="actions">${button("Cancel", "close") + button("Delete", "confirm:" + id + ":" + extra, "trash-2", "danger")}</div>`,
      );
    }
    case "confirm":
      await api(id + "/" + extra, "DELETE");
      return changed("Record deleted.", id === "students" ? "students" : page);
    default:
      return insightAction(key, id);
  }
}
