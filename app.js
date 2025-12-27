document.addEventListener("DOMContentLoaded", () => {

  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  let filter = "all";
  let theme = localStorage.getItem("theme") || "dark";

  const $ = id => document.getElementById(id);

  const taskInput = $("taskInput");
  const dateInput = $("dateInput");
  const priorityInput = $("priorityInput");
  const repeatInput = $("repeatInput");
  const taskList = $("taskList");
  const emptyState = $("emptyState");
  const fileInput = $("fileInput");
  const themeBtn = $("themeBtn");

  const totalCount = $("totalCount");
  const pendingCount = $("pendingCount");
  const doneCount = $("doneCount");

  /* ================= THEME ================= */
  if (theme === "light") {
    document.body.classList.add("light");
    themeBtn.textContent = "🌞";
  }

  themeBtn.onclick = () => {
    document.body.classList.toggle("light");
    const isLight = document.body.classList.contains("light");
    themeBtn.textContent = isLight ? "🌞" : "🌙";
    localStorage.setItem("theme", isLight ? "light" : "dark");
  };

  /* ================= ADD TASK ================= */
  $("addBtn").onclick = () => {
    if (!taskInput.value || !dateInput.value) return;

    tasks.push({
      id: Date.now(),
      text: taskInput.value,
      date: dateInput.value,
      priority: priorityInput.value,
      repeat: repeatInput.value,
      completed: false
    });

    taskInput.value = "";
    save();
  };

  /* ================= FILTERS ================= */
  document.querySelectorAll(".filters button").forEach(btn => {
    btn.onclick = () => {
      document.querySelector(".filters .active").classList.remove("active");
      btn.classList.add("active");
      filter = btn.dataset.filter;
      render();
    };
  });

  /* ================= TASK ACTIONS ================= */
  taskList.onclick = e => {
    const btn = e.target;
    const id = Number(btn.dataset.id);
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    /* ✅ DONE + REPEAT FIX */
    if (btn.dataset.action === "done") {
      task.completed = true;

      if (task.repeat !== "none") {
        const nextDate = new Date(task.date);

        if (task.repeat === "daily") {
          nextDate.setDate(nextDate.getDate() + 1);
        }

        if (task.repeat === "weekly") {
          nextDate.setDate(nextDate.getDate() + 7);
        }

        tasks.push({
          id: Date.now() + Math.random(),
          text: task.text,
          date: nextDate.toISOString().split("T")[0],
          priority: task.priority,
          repeat: task.repeat,
          completed: false
        });
      }

      save();
    }

    if (btn.dataset.action === "delete") {
      tasks = tasks.filter(t => t.id !== id);
      save();
    }
  };

  $("clearBtn").onclick = () => {
    tasks = tasks.filter(t => !t.completed);
    save();
  };

  /* ================= IMPORT / EXPORT ================= */
  $("exportBtn").onclick = () => {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "neotask.json";
    a.click();
  };

  $("importBtn").onclick = () => fileInput.click();
  fileInput.onchange = e => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (Array.isArray(data)) {
          tasks = [...tasks, ...data];
          save();
        }
      } catch {}
    };
    reader.readAsText(e.target.files[0]);
  };

  function save() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    render();
  }

  function render() {
    taskList.innerHTML = "";
    const today = new Date().toISOString().split("T")[0];
    let visible = 0;

    tasks.forEach(t => {
      if (filter === "pending" && t.completed) return;
      if (filter === "completed" && !t.completed) return;
      if (filter === "today" && t.date !== today) return;

      visible++;
      const li = document.createElement("li");
      li.className = `${t.priority} ${t.completed ? "completed" : ""}`;

      li.innerHTML = `
        <div>
          <strong>${t.text}</strong>
          <div class="task-meta">
            🗓 ${t.date} • ⚡ ${t.priority.toUpperCase()} ${t.repeat !== "none" ? "• 🔁 " + t.repeat : ""}
          </div>
        </div>
        <div>
          ${!t.completed ? `<button data-action="done" data-id="${t.id}">✔</button>` : ""}
          <button data-action="delete" data-id="${t.id}">🗑</button>
        </div>
      `;

      taskList.appendChild(li);
    });

    emptyState.style.display = visible ? "none" : "block";

    totalCount.textContent = tasks.length;
    doneCount.textContent = tasks.filter(t => t.completed).length;
    pendingCount.textContent = tasks.filter(t => !t.completed).length;
  }

  render();
});
