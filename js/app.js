// TaskFlow - aplicação de gerenciamento de tarefas
// Os dados são mantidos no LocalStorage do navegador.

const STORAGE_KEY = "taskflow.tasks";

const elements = {
  form: document.querySelector("#task-form"),
  modal: document.querySelector("#task-modal"),
  modalTitle: document.querySelector("#modal-title"),
  title: document.querySelector("#task-title"),
  description: document.querySelector("#task-description"),
  priority: document.querySelector("#task-priority"),
  dueDate: document.querySelector("#task-date"),
  tasksList: document.querySelector("#tasks-list"),
  emptyState: document.querySelector("#empty-state"),
  search: document.querySelector("#search-input"),
  priorityFilter: document.querySelector("#priority-filter"),
  toast: document.querySelector("#toast"),
  retroactiveModal: document.querySelector("#retroactive-modal"),
  confirmRetroactive: document.querySelector("#confirm-retroactive"),
  cancelRetroactive: document.querySelector("#cancel-retroactive")
};

let tasks = loadTasks();
let currentView = "all";
let editingTaskId = null;
let pendingRetroactiveTask = null;

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    return savedTasks ? JSON.parse(savedTasks) : [];
  } catch (error) {
    console.error("Não foi possível carregar as tarefas:", error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isRetroactiveDate(dateString) {
  return Boolean(dateString) && dateString < getLocalDateString();
}

function formatDate(dateString) {
  if (!dateString) return "Sem prazo";
  const [year, month, day] = dateString.split("-");
  return `${day}/${month}/${year}`;
}

function isOverdue(task) {
  if (!task.dueDate || task.status === "concluida") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${task.dueDate}T00:00:00`) < today;
}

function updateStats() {
  const pending = tasks.filter(task => task.status === "pendente").length;
  const inProgress = tasks.filter(task => task.status === "andamento").length;
  const completed = tasks.filter(task => task.status === "concluida").length;

  document.querySelector("#total-count").textContent = tasks.length;
  document.querySelector("#pending-count").textContent = pending;
  document.querySelector("#progress-count").textContent = inProgress;
  document.querySelector("#completed-count").textContent = completed;
}

function getVisibleTasks() {
  const searchTerm = elements.search.value.trim().toLowerCase();
  const selectedPriority = elements.priorityFilter.value;

  return tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm) ||
      task.description.toLowerCase().includes(searchTerm);

    const matchesPriority =
      selectedPriority === "all" || task.priority === selectedPriority;

    let matchesView = true;
    if (currentView === "today") {
      matchesView = task.dueDate === getLocalDateString();
    } else if (currentView === "pending") {
      matchesView = task.status !== "concluida";
    } else if (currentView === "completed") {
      matchesView = task.status === "concluida";
    }

    return matchesSearch && matchesPriority && matchesView;
  });
}

function createTaskElement(task) {
  const row = document.createElement("article");
  row.className = `task-row ${task.status === "concluida" ? "is-completed" : ""}`;
  row.dataset.id = task.id;

  const main = document.createElement("div");
  main.className = "task-main";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-check";
  checkbox.checked = task.status === "concluida";
  checkbox.setAttribute("aria-label", `Concluir ${task.title}`);
  checkbox.addEventListener("change", () => toggleTaskStatus(task.id));

  const textWrapper = document.createElement("div");
  textWrapper.style.minWidth = "0";

  const name = document.createElement("span");
  name.className = "task-name";
  name.textContent = task.title;

  const description = document.createElement("span");
  description.className = "task-description";
  description.textContent = task.description || "Sem descrição";

  textWrapper.append(name, description);
  main.append(checkbox, textWrapper);

  const priority = document.createElement("span");
  priority.className = `priority ${task.priority}`;
  priority.textContent = capitalize(task.priority);

  const date = document.createElement("span");
  date.className = `task-date date-cell ${isOverdue(task) ? "overdue" : ""}`;
  date.textContent = formatDate(task.dueDate);

  const status = document.createElement("span");
  status.className = "status-cell";
  const statusBadge = document.createElement("span");
  statusBadge.className = `status ${task.status}`;
  statusBadge.textContent = getStatusLabel(task.status);
  status.append(statusBadge);

  if (isOverdue(task)) {
    const overdueBadge = document.createElement("span");
    overdueBadge.className = "status overdue-badge";
    overdueBadge.textContent = "Vencida";
    status.append(overdueBadge);
  }

  const actions = document.createElement("div");
  actions.className = "row-actions";
  const menuButton = document.createElement("button");
  menuButton.className = "menu-button";
  menuButton.type = "button";
  menuButton.textContent = "···";
  menuButton.setAttribute("aria-label", `Ações para ${task.title}`);

  const menu = document.createElement("div");
  menu.className = "action-menu";
  menu.hidden = true;

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.textContent = "Editar tarefa";
  editButton.addEventListener("click", () => openModal(task));

  const statusButton = document.createElement("button");
  statusButton.type = "button";
  statusButton.textContent = task.status === "andamento" ? "Marcar pendente" : "Iniciar tarefa";
  statusButton.addEventListener("click", () => changeTaskStatus(task.id));

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-action";
  deleteButton.textContent = "Excluir tarefa";
  deleteButton.addEventListener("click", () => deleteTask(task.id));

  menu.append(editButton, statusButton, deleteButton);
  menuButton.addEventListener("click", () => {
    menu.hidden = !menu.hidden;
  });
  actions.append(menuButton, menu);

  row.append(main, priority, date, status, actions);
  return row;
}

function renderTasks() {
  const visibleTasks = getVisibleTasks();
  elements.tasksList.replaceChildren();

  visibleTasks.forEach(task => {
    elements.tasksList.appendChild(createTaskElement(task));
  });

  elements.emptyState.classList.toggle("visible", visibleTasks.length === 0);
  document.querySelector("#result-count").textContent =
    `${visibleTasks.length} ${visibleTasks.length === 1 ? "tarefa" : "tarefas"}`;

  updateStats();
}

function addTask(taskData) {
  const newTask = {
    id: createId(),
    title: taskData.title.trim(),
    description: taskData.description.trim(),
    priority: taskData.priority,
    dueDate: taskData.dueDate,
    status: "pendente",
    createdAt: new Date().toISOString()
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
  showToast("Tarefa criada com sucesso!");
}

function updateTask(taskId, taskData) {
  tasks = tasks.map(task => {
    if (task.id !== taskId) return task;

    return {
      ...task,
      title: taskData.title.trim(),
      description: taskData.description.trim(),
      priority: taskData.priority,
      dueDate: taskData.dueDate
    };
  });

  saveTasks();
  renderTasks();
  showToast("Tarefa atualizada!");
}

function toggleTaskStatus(taskId) {
  tasks = tasks.map(task => {
    if (task.id !== taskId) return task;
    return {
      ...task,
      status: task.status === "concluida" ? "pendente" : "concluida"
    };
  });

  saveTasks();
  renderTasks();
}

function changeTaskStatus(taskId) {
  tasks = tasks.map(task => {
    if (task.id !== taskId) return task;
    return {
      ...task,
      status: task.status === "andamento" ? "pendente" : "andamento"
    };
  });

  saveTasks();
  renderTasks();
  showToast("Status atualizado!");
}

function deleteTask(taskId) {
  const confirmed = window.confirm("Tem certeza de que deseja excluir esta tarefa?");
  if (!confirmed) return;

  tasks = tasks.filter(task => task.id !== taskId);
  saveTasks();
  renderTasks();
  showToast("Tarefa excluída.");
}

function showRetroactiveConfirmation(taskData) {
  pendingRetroactiveTask = taskData;
  elements.retroactiveModal.classList.add("open");
  elements.retroactiveModal.setAttribute("aria-hidden", "false");
  elements.confirmRetroactive.focus();
}

function closeRetroactiveConfirmation() {
  elements.retroactiveModal.classList.remove("open");
  elements.retroactiveModal.setAttribute("aria-hidden", "true");
  pendingRetroactiveTask = null;
}

function confirmRetroactiveTask() {
  if (!pendingRetroactiveTask) return;

  addTask(pendingRetroactiveTask);
  closeRetroactiveConfirmation();
  closeModal();
}

function openModal(task = null) {
  editingTaskId = task ? task.id : null;
  elements.form.reset();

  elements.modalTitle.textContent = task ? "Editar tarefa" : "Nova tarefa";
  document.querySelector("#save-task").textContent = task ? "Salvar alterações" : "Salvar tarefa";

  if (task) {
    elements.title.value = task.title;
    elements.description.value = task.description;
    elements.priority.value = task.priority;
    elements.dueDate.value = task.dueDate;
  }

  elements.modal.classList.add("open");
  elements.modal.setAttribute("aria-hidden", "false");
  elements.title.focus();
}

function closeModal() {
  elements.modal.classList.remove("open");
  elements.modal.setAttribute("aria-hidden", "true");
  editingTaskId = null;
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.setTimeout(() => elements.toast.classList.remove("show"), 2400);
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getStatusLabel(status) {
  const labels = {
    pendente: "Pendente",
    andamento: "Em andamento",
    concluida: "Concluída"
  };
  return labels[status];
}

function setupNavigation() {
  const labels = {
    all: "Visão geral",
    today: "Hoje",
    pending: "Pendentes",
    completed: "Concluídas"
  };

  document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      currentView = button.dataset.view;
      document.querySelector("#page-label").textContent = labels[currentView];
      document.querySelector("#list-title").textContent =
        currentView === "all" ? "Minhas tarefas" : labels[currentView];
      renderTasks();
    });
  });
}

function setupEvents() {
  document.querySelector("#open-modal").addEventListener("click", () => openModal());
  document.querySelector("#empty-add").addEventListener("click", () => openModal());
  document.querySelector("#close-modal").addEventListener("click", closeModal);
  document.querySelector("#cancel-modal").addEventListener("click", closeModal);
  elements.confirmRetroactive.addEventListener("click", confirmRetroactiveTask);
  elements.cancelRetroactive.addEventListener("click", closeRetroactiveConfirmation);
  elements.retroactiveModal.addEventListener("click", event => {
    if (event.target === elements.retroactiveModal) closeRetroactiveConfirmation();
  });

  elements.modal.addEventListener("click", event => {
    if (event.target === elements.modal) closeModal();
  });

  elements.form.addEventListener("submit", event => {
    event.preventDefault();

    const taskData = {
      title: elements.title.value,
      description: elements.description.value,
      priority: elements.priority.value,
      dueDate: elements.dueDate.value
    };

    if (!taskData.title.trim()) {
      elements.title.focus();
      return;
    }

    if (editingTaskId) {
      updateTask(editingTaskId, taskData);
      closeModal();
      return;
    }

    if (isRetroactiveDate(taskData.dueDate)) {
      showRetroactiveConfirmation(taskData);
      return;
    }

    addTask(taskData);
    closeModal();
  });

  elements.search.addEventListener("input", renderTasks);
  elements.priorityFilter.addEventListener("change", renderTasks);
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (elements.retroactiveModal.classList.contains("open")) {
      closeRetroactiveConfirmation();
    } else {
      closeModal();
    }
  });
}

function setHeaderDate() {
  const now = new Date();
  const dateText = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long", day: "numeric", month: "long"
  }).format(now);
  document.querySelector("#today-label").textContent = dateText;
  const hour = now.getHours();
  document.querySelector("#greeting").textContent =
    `${hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite"}!`;
}

setupNavigation();
setupEvents();
setHeaderDate();
renderTasks();
