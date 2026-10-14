let projects = JSON.parse(localStorage.getItem("projects")) || [];
let editingId = null;

const form = document.getElementById("add-form");
const nameInput = document.getElementById("name");
const deadlineInput = document.getElementById("deadline");
const message = document.getElementById("message");
const list = document.getElementById("project-list");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");

function save() {
  localStorage.setItem("projects", JSON.stringify(projects));
}

function daysLeft(deadline) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(deadline + "T00:00:00");
  return Math.round((due - today) / 86400000);
}

function resetForm() {
  editingId = null;
  form.reset();
  submitBtn.textContent = "Add project";
  cancelBtn.hidden = true;
}

function startEdit(p) {
  editingId = p.id;
  nameInput.value = p.name;
  deadlineInput.value = p.deadline;
  submitBtn.textContent = "Save changes";
  cancelBtn.hidden = false;
  message.textContent = "";
  nameInput.focus();
}

function render() {
  projects.sort((a, b) => a.deadline.localeCompare(b.deadline));
  list.innerHTML = "";

  if (projects.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Nothing on your plate. Add a project above to get started.";
    list.appendChild(empty);
    return;
  }

  projects.forEach((p) => {
    const d = daysLeft(p.deadline);
    let label, urgency;
    if (d < 0) {
      label = `${-d} day${-d === 1 ? "" : "s"} overdue`;
      urgency = "overdue";
    } else if (d === 0) {
      label = "Due today";
      urgency = "soon";
    } else {
      label = `${d} day${d === 1 ? "" : "s"} left`;
      urgency = d <= 3 ? "soon" : "later";
    }

    const li = document.createElement("li");
    li.className = urgency;

    const info = document.createElement("div");
    info.className = "info";
    const title = document.createElement("strong");
    title.textContent = p.name;
    const date = document.createElement("span");
    date.className = "date";
    date.textContent = new Date(p.deadline + "T00:00:00").toLocaleDateString(undefined, {
      month: "short", day: "numeric", year: "numeric",
    });
    info.append(title, date);

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = label;

    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.className = "secondary";
    edit.addEventListener("click", () => startEdit(p));

    const done = document.createElement("button");
    done.textContent = "Complete";
    done.addEventListener("click", () => {
      projects = projects.filter((x) => x.id !== p.id);
      if (editingId === p.id) resetForm();
      save();
      render();
    });

    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(edit, done);

    li.append(info, badge, actions);
    list.appendChild(li);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  const deadline = deadlineInput.value;

  if (!name || !deadline) {
    message.textContent = "Please enter a project name and a deadline.";
    return;
  }

  const duplicate = projects.some(
    (p) => p.id !== editingId && p.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    const ok = confirm(`A project named "${name}" already exists. Save it anyway as a separate project?`);
    if (!ok) {
      message.textContent = "Not saved: a project with that name already exists.";
      return;
    }
  }

  if (editingId !== null) {
    const p = projects.find((x) => x.id === editingId);
    p.name = name;
    p.deadline = deadline;
  } else {
    projects.push({ id: Date.now(), name, deadline });
  }

  save();
  message.textContent = "";
  resetForm();
  render();
});

cancelBtn.addEventListener("click", resetForm);

render();