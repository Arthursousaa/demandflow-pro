let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let history = JSON.parse(localStorage.getItem("history")) || [];

let editId = null;
let historyFilter = "all";

/* SAVE */
function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  localStorage.setItem("history", JSON.stringify(history));
}

/* NAV */
function show(page) {
  document.querySelectorAll(".page").forEach(p => p.style.display = "none");
  document.getElementById(page).style.display = "block";

  if (page === "dashboard") updateDashboard();
  if (page === "tasks") renderTasks();
  if (page === "history") renderHistory();
}

window.onload = () => show("dashboard");

/* MODAL */
function openModal(task = null) {
  document.getElementById("modal").style.display = "block";

  if (task) {
    editId = task.id;
    modalTitle.innerText = "Editar Demanda";

    title.value = task.title;
    desc.value = task.desc;
    date.value = task.date;
    priority.value = task.priority;
    status.value = task.status;
  } else {
    editId = null;
    modalTitle.innerText = "Nova Demanda";

    title.value = "";
    desc.value = "";
    date.value = "";
  }
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
}

/* ADD / EDIT */
function saveTask() {
  const data = {
    title: title.value,
    desc: desc.value,
    date: date.value,
    priority: priority.value,
    status: status.value
  };

  if (editId) {
    tasks = tasks.map(t => t.id === editId ? { ...t, ...data } : t);
    addHistory(data, "Editado");
  } else {
    tasks.push({ id: Date.now(), ...data });
    addHistory(data, "Criado");
  }

  save();
  closeModal();
  updateDashboard();
  renderTasks();
}

/* HISTORY */
function addHistory(task, action) {
  history.push({
    id: Date.now(),
    title: task.title,
    action,
    date: new Date().toLocaleString()
  });

  save();
}

function filterHistory(type) {
  historyFilter = type;
  renderHistory();
}

function clearHistory() {
  history = [];
  save();
  renderHistory();
}

function renderHistory() {
  const div = document.getElementById("historyList");
  div.innerHTML = "";

  let filtered = historyFilter === "all"
    ? history
    : history.filter(h => h.action === historyFilter);

  if (filtered.length === 0) {
    div.innerHTML = "<p>Nenhum histórico encontrado.</p>";
    return;
  }

  filtered.forEach(h => {
    div.innerHTML += `
      <div class="card">
        <b>${h.title}</b><br>
        ${h.action}<br>
        <small>${h.date}</small>
      </div>
    `;
  });
}

/* STATUS */
function changeStatus(id, status) {
  tasks = tasks.map(t => {
    if (t.id === id) {
      t.status = status;
      if (status === "concluido") addHistory(t, "Concluído");
    }
    return t;
  });

  save();
  updateDashboard();
  renderTasks();
}

/* DELETE */
function removeTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) addHistory(task, "Excluído");

  tasks = tasks.filter(t => t.id !== id);

  save();
  updateDashboard();
  renderTasks();
}

/* DASHBOARD */
function updateDashboard() {
  let pendente = tasks.filter(t => t.status === "pendente").length;
  let andamento = tasks.filter(t => t.status === "andamento").length;
  let concluido = tasks.filter(t => t.status === "concluido").length;

  document.getElementById("total").innerText = tasks.length;
  document.getElementById("pending").innerText = pendente;
  document.getElementById("done").innerText = concluido;
}

/* TASKS */
function renderTasks() {
  const table = document.getElementById("taskTable");
  table.innerHTML = "";

  tasks.forEach(t => {
    table.innerHTML += `
      <tr>
        <td>${t.title}</td>
        <td>${t.priority}</td>
        <td class="${t.status}">${t.status}</td>
        <td>${t.date}</td>
        <td>
          <button onclick="openModal(${JSON.stringify(t).replace(/"/g,'&quot;')})">Editar</button>
          <button onclick="changeStatus(${t.id}, 'andamento')">Andamento</button>
          <button onclick="changeStatus(${t.id}, 'concluido')">Concluir</button>
          <button onclick="removeTask(${t.id})">Excluir</button>
        </td>
      </tr>
    `;
  });
}