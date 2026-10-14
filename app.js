let projects = JSON.parse(localStorage.getItem("projects")) || [];

const form = document.getElementById("add-form");
const nameInput = document.getElementById("name");
const deadlineInput = document.getElementById("deadline");
const message = document.getElementById("message");
const list = document.getElementById("project-list");

function save() {
  localStorage.setItem("projects", JSON.stringify(projects));
}

function daysLeft(deadline) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(deadline + "T00:00:00");
  return Math.round((due - today) / 86400000);
}

function render() {
  projects.sort((a, b) => a.deadline.localeCompare(b.deadline));
  list.innerHTML = "";
  projects.forEach((p) => {
    const d = daysLeft(p.deadline);
    const label = d < 0 ? `${-d} days overdue` : d === 0 ? "due today" : `${d} days left`;

    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = `${p.name} — ${p.deadline} (${label})`;

    const done = document.createElement("button");
    done.textContent = "Complete";
    done.addEventListener("click", () => {
      projects = projects.filter((x) => x.id !== p.id);
      save();
      render();
    });

    li.append(text, done);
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

  projects.push({ id: Date.now(), name, deadline });
  save();
  message.textContent = "";
  form.reset();
  render();
});

render();