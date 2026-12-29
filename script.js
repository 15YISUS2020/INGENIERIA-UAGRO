const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const loginScreen = $("#login-screen");
const app = $("#app");
const toast = $("#toast");
let toastTimer;
let tasks = [
  { id: 1, title: "Investigar protocolos de comunicación", date: "2026-06-12", done: false },
  { id: 2, title: "Entregar práctica de programación", date: "2026-06-14", done: false },
  { id: 3, title: "Repasar administración de redes", date: "2026-06-16", done: false }
];

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function navigate(page) {
  $$(".page").forEach(section => section.classList.toggle("active", section.id === `page-${page}`));
  $$(".nav-item[data-page]").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  const active = $(`#page-${page}`);
  $("#page-heading").textContent = active ? ({
    inicio: "Inicio", academico: "Información académica", horario: "Mi horario",
    agenda: "Agenda y tareas", comunidad: "Comunidad estudiantil",
    recursos: "Recursos educativos", perfil: "Mi perfil"
  }[page]) : "Inicio";
  $(".sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderTasks() {
  const html = tasks.map(task => `
    <div class="task-row ${task.done ? "done" : ""}">
      <input type="checkbox" aria-label="Marcar tarea como terminada" data-task="${task.id}" ${task.done ? "checked" : ""}>
      <div class="task-main"><b>${escapeHTML(task.title)}</b><small>${task.done ? "Actividad completada" : "Pendiente de entrega"}</small></div>
      <span class="task-date">${formatDate(task.date)}</span>
    </div>`).join("");
  $("#task-list").innerHTML = html || '<p class="muted">No tienes actividades registradas.</p>';
  $("#home-tasks").innerHTML = tasks.slice(0, 3).map(task => `
    <div class="task-row ${task.done ? "done" : ""}">
      <input type="checkbox" aria-label="Marcar tarea como terminada" data-task="${task.id}" ${task.done ? "checked" : ""}>
      <div class="task-main"><b>${escapeHTML(task.title)}</b><small>${task.done ? "Completada" : "Pendiente"}</small></div>
      <span class="task-date">${formatDate(task.date)}</span>
    </div>`).join("");
  const pending = tasks.filter(t => !t.done).length;
  $("#pending-count").textContent = pending;
  $("#task-summary").textContent = `${pending} pendientes · ${tasks.length} actividades registradas`;
}

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}
function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}

$("#login-form").addEventListener("submit", event => {
  event.preventDefault();
  const user = $("#usuario").value.trim();
  if (user) {
    const shortName = user.includes("@") ? user.split("@")[0] : "Juan";
    $("#welcome-name").textContent = shortName.charAt(0).toUpperCase() + shortName.slice(1);
  }
  loginScreen.classList.add("hidden");
  app.classList.remove("hidden");
  showToast("Sesión de demostración iniciada");
});
$("#forgot-link").addEventListener("click", () => showToast("La recuperación de contraseña no está habilitada en esta demostración."));
$("#logout").addEventListener("click", () => {
  app.classList.add("hidden");
  loginScreen.classList.remove("hidden");
  $("#password").value = "";
});
$("#side-nav").addEventListener("click", event => {
  const button = event.target.closest("[data-page]");
  if (button) navigate(button.dataset.page);
});
$$("[data-page]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.page)));
$("#mobile-menu").addEventListener("click", () => $(".sidebar").classList.toggle("open"));
$("#notifications").addEventListener("click", () => showToast("No tienes notificaciones nuevas."));
$("#task-list").addEventListener("change", updateTask);
$("#home-tasks").addEventListener("change", updateTask);
function updateTask(event) {
  const id = Number(event.target.dataset.task);
  if (!id) return;
  const task = tasks.find(item => item.id === id);
  if (task) task.done = event.target.checked;
  renderTasks();
}
$("#task-form").addEventListener("submit", event => {
  event.preventDefault();
  tasks.push({ id: Date.now(), title: $("#task-title").value.trim(), date: $("#task-date").value, done: false });
  $("#task-form").reset();
  renderTasks();
  showToast("Actividad agregada a tu agenda");
});
$("#profile-form").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("#edit-name").value.trim() || "Estudiante";
  $("#profile-name").textContent = name;
  $("#top-name").textContent = name.split(" ").slice(0, 2).join(" ");
  $("#welcome-name").textContent = name.split(" ")[0];
  showToast("Perfil actualizado en esta sesión");
});
$$(".tab").forEach(tab => tab.addEventListener("click", () => {
  $$(".tab").forEach(item => item.classList.toggle("active", item === tab));
  $$(".post").forEach(post => post.classList.toggle("hidden", tab.dataset.filter !== "todos" && post.dataset.type !== tab.dataset.filter));
}));
$$(".reply-button").forEach(button => button.addEventListener("click", () => showToast("La sección de comentarios es demostrativa.")));
$$(".resource-info").forEach(button => button.addEventListener("click", () => showToast(`Recurso "${button.dataset.title}" de ejemplo. Puedes agregar aquí un PDF o enlace.`)));
renderTasks();
