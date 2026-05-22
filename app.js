const STORAGE_KEY = "careerPlannerHtml.v1";
const EXPORT_VERSION = 1;

const goals = {
  "課業": ["傅立葉", "電路學", "線性代數", "考試", "報告"],
  "研究所與生涯": ["tissue engineering", "biomaterials", "實驗室", "找教授", "GPA", "英文", "申請資料"],
  "技術能力": ["Codex", "Python", "LTspice", "MSP430", "電路模擬", "訊號處理"],
  "身體與運動": ["籃球", "跳躍能力", "肌力", "恢復"],
  "投資學習": ["股票觀察", "財報", "技術面", "風險控管"],
};

const weekdayNames = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];

const state = {
  tasks: [],
  events: [],
};

const $ = (selector) => document.querySelector(selector);

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function todayString() {
  return formatDate(new Date());
}

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function defaultData() {
  const today = new Date();
  return {
    tasks: [
      {
        id: uid("task"),
        name: "傅立葉轉換複習",
        goal: "課業",
        deadline: formatDate(addDays(today, 1)),
        hours: 2,
        importance: 5,
        urgency: 5,
        status: "未開始",
        notes: "整理公式，練習三題常見題型。",
      },
      {
        id: uid("task"),
        name: "電路學作業 CH5",
        goal: "課業",
        deadline: formatDate(addDays(today, 2)),
        hours: 2,
        importance: 4,
        urgency: 5,
        status: "未開始",
        notes: "先完成必交題，再補挑戰題。",
      },
      {
        id: uid("task"),
        name: "tissue engineering PPT 初稿",
        goal: "研究所與生涯",
        deadline: formatDate(addDays(today, 4)),
        hours: 3,
        importance: 5,
        urgency: 4,
        status: "進行中",
        notes: "聚焦 scaffold、biomaterials 與應用案例。",
      },
      {
        id: uid("task"),
        name: "找教授討論研究所規劃",
        goal: "研究所與生涯",
        deadline: formatDate(addDays(today, 6)),
        hours: 1,
        importance: 5,
        urgency: 3,
        status: "未開始",
        notes: "先列出研究興趣與想問的問題。",
      },
      {
        id: uid("task"),
        name: "籃球跳躍與核心訓練",
        goal: "身體與運動",
        deadline: formatDate(addDays(today, 3)),
        hours: 1,
        importance: 3,
        urgency: 3,
        status: "未開始",
        notes: "訓練後做伸展和恢復。",
      },
      {
        id: uid("task"),
        name: "英文單字與研究句型",
        goal: "研究所與生涯",
        deadline: formatDate(addDays(today, 8)),
        hours: 1,
        importance: 4,
        urgency: 2,
        status: "未開始",
        notes: "每天 20 個單字和 3 個句型。",
      },
      {
        id: uid("task"),
        name: "股票財報學習",
        goal: "投資學習",
        deadline: formatDate(addDays(today, 10)),
        hours: 1,
        importance: 3,
        urgency: 1,
        status: "未開始",
        notes: "看營收、毛利率、現金流。",
      },
    ],
    events: [
      {
        id: uid("event"),
        title: "傅立葉課程",
        date: todayString(),
        start: "09:10",
        end: "12:00",
        type: "上課",
      },
      {
        id: uid("event"),
        title: "電路學上課",
        date: todayString(),
        start: "14:10",
        end: "16:00",
        type: "上課",
      },
      {
        id: uid("event"),
        title: "籃球訓練",
        date: formatDate(addDays(today, 3)),
        start: "18:30",
        end: "20:00",
        type: "運動",
      },
      {
        id: uid("event"),
        title: "tissue engineering 報告",
        date: formatDate(addDays(today, 4)),
        start: "16:30",
        end: "17:30",
        type: "報告",
      },
    ],
  };
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    state.tasks = parsed.tasks || [];
    state.events = parsed.events || [];
    return;
  }

  const seeded = defaultData();
  state.tasks = seeded.tasks;
  state.events = seeded.events;
  saveState();
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function exportData() {
  const payload = {
    app: "career-planner-html",
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    tasks: state.tasks,
    events: state.events,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `career-planner-backup-${todayString()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function normalizeImportedData(data) {
  const source = data && typeof data === "object" ? data : {};
  const tasks = Array.isArray(source.tasks) ? source.tasks : null;
  const events = Array.isArray(source.events) ? source.events : null;
  if (!tasks || !events) {
    throw new Error("檔案格式不正確，找不到 tasks 或 events。");
  }

  return {
    tasks: tasks.map((task) => ({
      id: String(task.id || uid("task")),
      name: String(task.name || "未命名任務"),
      goal: goals[task.goal] ? task.goal : String(task.goal || "課業"),
      deadline: String(task.deadline || todayString()),
      hours: Number(task.hours) || 1,
      importance: Math.min(5, Math.max(1, Number(task.importance) || 3)),
      urgency: Math.min(5, Math.max(1, Number(task.urgency) || 3)),
      status: ["未開始", "進行中", "完成"].includes(task.status) ? task.status : "未開始",
      notes: String(task.notes || ""),
    })),
    events: events.map((event) => ({
      id: String(event.id || uid("event")),
      title: String(event.title || "未命名行程"),
      date: String(event.date || todayString()),
      start: String(event.start || "09:00"),
      end: String(event.end || "10:00"),
      type: ["上課", "考試", "報告", "實驗室", "運動", "休息", "其他"].includes(event.type) ? event.type : "其他",
    })),
  };
}

function importDataFromFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const imported = normalizeImportedData(JSON.parse(reader.result));
      const confirmed = window.confirm("匯入會覆蓋目前這台裝置的任務與行程，確定要繼續？");
      if (!confirmed) return;

      state.tasks = imported.tasks;
      state.events = imported.events;
      saveState();
      resetTaskForm();
      renderAll();
      renderTodayPlan();
      renderWeekPlan();
      renderWeeklyReview();
      window.alert("匯入完成。");
    } catch (error) {
      window.alert(error.message || "匯入失敗，請確認檔案是 Career Planner 匯出的 JSON。");
    } finally {
      $("#importDataInput").value = "";
    }
  });
  reader.readAsText(file, "utf-8");
}

function renderGoals() {
  const grid = $("#goalsGrid");
  grid.innerHTML = Object.entries(goals)
    .map(
      ([category, items]) => `
        <article class="goal-card">
          <h3>${escapeHtml(category)}</h3>
          <div class="chip-list">
            ${items.map((item) => `<span class="chip">${escapeHtml(item)}</span>`).join("")}
          </div>
        </article>
      `,
    )
    .join("");
}

function renderGoalOptions() {
  const select = $("#taskGoal");
  select.innerHTML = Object.keys(goals)
    .map((goal) => `<option value="${escapeHtml(goal)}">${escapeHtml(goal)}</option>`)
    .join("");
}

function daysUntil(deadline) {
  const today = new Date(todayString());
  const due = new Date(deadline);
  return Math.ceil((due - today) / 86400000);
}

function priorityScore(task) {
  const dayGap = Number.isFinite(daysUntil(task.deadline)) ? daysUntil(task.deadline) : 30;
  const deadlineScore = Math.max(0, 30 - dayGap) * 1.2;
  const overdueBonus = dayGap < 0 ? 20 : 0;
  return deadlineScore + Number(task.importance) * 4 + Number(task.urgency) * 3 + overdueBonus;
}

function sortedTasks(includeDone = false) {
  return state.tasks
    .filter((task) => includeDone || task.status !== "完成")
    .slice()
    .sort((a, b) => priorityScore(b) - priorityScore(a));
}

function todayEvents() {
  const today = todayString();
  return state.events
    .filter((event) => event.date === today)
    .slice()
    .sort((a, b) => a.start.localeCompare(b.start));
}

function hasSport(events) {
  return events.some((event) => event.type === "運動" || event.title.includes("籃球"));
}

function dailyCapacity(events) {
  let capacity = 5;
  if (hasSport(events)) capacity -= 1;
  if (events.some((event) => ["考試", "報告"].includes(event.type))) capacity -= 0.75;
  if (events.length >= 3) capacity -= 0.75;
  return Math.max(2, capacity);
}

function splitDailyTasks(tasks, events) {
  const must = [];
  const could = [];
  const later = [];
  const capacity = dailyCapacity(events);
  let usedHours = 0;

  tasks.forEach((task) => {
    const gap = daysUntil(task.deadline);
    const importantAndUrgent = Number(task.importance) >= 4 && Number(task.urgency) >= 4;
    const mustCandidate = gap <= 1 || importantAndUrgent;
    const taskHours = Number(task.hours) || 1;

    if (mustCandidate && must.length < 3 && usedHours + taskHours <= capacity) {
      must.push(task);
      usedHours += taskHours;
    } else if ((gap <= 7 || Number(task.importance) >= 4) && could.length < 4 && usedHours + taskHours * 0.6 <= capacity + 1) {
      could.push(task);
      usedHours += taskHours * 0.6;
    } else {
      later.push(task);
    }
  });

  return { must, could, later };
}

function taskMeta(task) {
  const gap = daysUntil(task.deadline);
  const deadlineLabel = gap < 0 ? `逾期 ${Math.abs(gap)} 天` : gap === 0 ? "今天到期" : `${gap} 天後`;
  return `
    <div class="item-meta">
      <span class="tag ok">${escapeHtml(task.goal)}</span>
      <span class="tag ${gap <= 1 ? "hot" : ""}">${deadlineLabel}</span>
      <span class="tag">${escapeHtml(task.hours)}h</span>
      <span class="tag">重要 ${escapeHtml(task.importance)}</span>
      <span class="tag">緊急 ${escapeHtml(task.urgency)}</span>
      <span class="tag">${escapeHtml(task.status)}</span>
    </div>
  `;
}

function renderTasks() {
  const list = $("#taskList");
  if (!state.tasks.length) {
    list.innerHTML = $("#emptyStateTemplate").innerHTML;
    return;
  }

  list.innerHTML = state.tasks
    .slice()
    .sort((a, b) => priorityScore(b) - priorityScore(a))
    .map(
      (task) => `
        <article class="item-card ${task.status === "完成" ? "done" : ""}">
          <h3>${escapeHtml(task.name)}</h3>
          ${taskMeta(task)}
          <p>${escapeHtml(task.notes || "沒有備註")}</p>
          <div class="item-actions">
            <button class="small-button" type="button" data-action="edit-task" data-id="${task.id}">編輯</button>
            <button class="small-button warning" type="button" data-action="toggle-task" data-id="${task.id}">
              ${task.status === "完成" ? "標記未完成" : "標記完成"}
            </button>
            <button class="small-button danger" type="button" data-action="delete-task" data-id="${task.id}">刪除</button>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderSchedule() {
  const list = $("#scheduleList");
  if (!state.events.length) {
    list.innerHTML = $("#emptyStateTemplate").innerHTML;
    return;
  }

  list.innerHTML = state.events
    .slice()
    .sort((a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`))
    .map(
      (event) => `
        <article class="item-card">
          <h3>${escapeHtml(event.title)}</h3>
          <div class="item-meta">
            <span class="tag ok">${escapeHtml(event.type)}</span>
            <span class="tag">${escapeHtml(event.date)}</span>
            <span class="tag">${escapeHtml(event.start)}-${escapeHtml(event.end)}</span>
          </div>
          <div class="item-actions">
            <button class="small-button danger" type="button" data-action="delete-event" data-id="${event.id}">刪除</button>
          </div>
        </article>
      `,
    )
    .join("");
}

function listItems(items, emptyText = "暫無") {
  if (!items.length) return `<li>${escapeHtml(emptyText)}</li>`;
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function taskLine(task) {
  return `${task.name}（${task.goal}，${task.hours}h，${task.deadline}）`;
}

function renderTodayPlan() {
  const events = todayEvents();
  const activeTasks = sortedTasks(false);
  const { must, could, later } = splitDailyTasks(activeTasks, events);
  const focus = events.map((event) => `${event.start}-${event.end} ${event.type}：${event.title}`);
  if (hasSport(events)) {
    focus.push("今天有運動，讀書任務已減量，晚上以收尾和恢復為主。");
  } else {
    focus.push("晚上避免安排太硬的讀書任務，保留整理和休息時間。");
  }

  $("#todayPlan").innerHTML = `
    <article class="plan-block wide">
      <h3>今日重點</h3>
      <ul>${listItems(focus, "今天沒有固定行程，適合安排一到兩個深度任務。")}</ul>
    </article>
    <article class="plan-block">
      <h3>必做</h3>
      <ul>${listItems(must.map(taskLine), "先挑一個最接近 deadline 的任務做 45 分鐘。")}</ul>
    </article>
    <article class="plan-block">
      <h3>可做</h3>
      <ul>${listItems(could.map(taskLine), "必做完成後再看這區。")}</ul>
    </article>
    <article class="plan-block">
      <h3>不急</h3>
      <ul>${listItems(later.slice(0, 8).map(taskLine), "目前沒有需要延後的任務。")}</ul>
    </article>
    <article class="plan-block wide">
      <h3>建議休息時間</h3>
      <ul>
        <li>每 50 分鐘專注後休息 10 分鐘。</li>
        <li>下午保留 20 到 30 分鐘低刺激休息。</li>
        <li>晚上適合整理筆記、英文輕量複習、伸展或提早睡。</li>
      </ul>
    </article>
    <article class="plan-block wide">
      <h3>今日回顧問題</h3>
      <ul>
        <li>今天真正完成了哪三件事？</li>
        <li>哪個任務卡住了？原因是時間、定義，還是體力？</li>
        <li>明天最該提前處理的一件事是什麼？</li>
        <li>今天有沒有排太滿？</li>
      </ul>
    </article>
  `;
}

function startOfWeek(date) {
  const copy = new Date(date);
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

function eventsForDate(dateText) {
  return state.events
    .filter((event) => event.date === dateText)
    .slice()
    .sort((a, b) => a.start.localeCompare(b.start));
}

function renderWeekPlan() {
  const monday = startOfWeek(new Date());
  const weekDays = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  const weekEnd = formatDate(weekDays[6]);
  const activeTasks = sortedTasks(false);
  let remaining = activeTasks.filter((task) => !task.deadline || task.deadline <= weekEnd || daysUntil(task.deadline) <= 10);
  const mainGoals = remaining.slice(0, 5).map(taskLine);
  const urgent = activeTasks.filter((task) => daysUntil(task.deadline) <= 5).slice(0, 8).map(taskLine);
  const delayable = activeTasks
    .filter((task) => daysUntil(task.deadline) > 7 && Number(task.importance) <= 3 && Number(task.urgency) <= 3)
    .slice(0, 8)
    .map(taskLine);

  const dailyCards = weekDays
    .map((day) => {
      const dateText = formatDate(day);
      const events = eventsForDate(dateText);
      const { must, could } = splitDailyTasks(remaining, events);
      const selected = [...must, ...could].slice(0, 3);
      const selectedIds = new Set(selected.map((task) => task.id));
      remaining = remaining.filter((task) => !selectedIds.has(task.id));
      const eventLines = events.map((event) => `行程：${event.start}-${event.end} ${event.title}`);
      const taskLines = selected.map((task) => `建議：${task.name}（${task.hours}h）`);

      return `
        <article class="week-day">
          <h3>${dateText} ${weekdayNames[day.getDay()]}</h3>
          <ul>${listItems([...eventLines, ...taskLines], "保留緩衝、整理筆記或休息。")}</ul>
        </article>
      `;
    })
    .join("");

  $("#weekPlan").innerHTML = `
    <article class="plan-block">
      <h3>本週主要目標</h3>
      <ul>${listItems(mainGoals, "本週沒有明確任務。")}</ul>
    </article>
    <article class="plan-block">
      <h3>哪些任務應該提前做</h3>
      <ul>${listItems(urgent, "暫無 5 天內到期任務。")}</ul>
    </article>
    <article class="plan-block">
      <h3>哪些任務可以延後</h3>
      <ul>${listItems(delayable, "暫無明顯可延後任務。")}</ul>
    </article>
    ${dailyCards}
  `;
}

function renderWeeklyReview() {
  const prompts = [
    "這週完成了什麼",
    "哪些沒完成",
    "為什麼沒完成",
    "下週要調整什麼",
    "是否太貪心排太滿",
  ];

  $("#weeklyReview").innerHTML = prompts
    .map(
      (prompt) => `
        <article class="review-card">
          <h3>${prompt}</h3>
          <textarea placeholder="寫下你的觀察..."></textarea>
        </article>
      `,
    )
    .join("");
}

function resetTaskForm() {
  $("#taskForm").reset();
  $("#taskId").value = "";
  $("#taskHours").value = "1";
  $("#taskImportance").value = "3";
  $("#taskUrgency").value = "3";
  $("#importanceValue").textContent = "3";
  $("#urgencyValue").textContent = "3";
  $("#taskSubmitBtn").textContent = "新增任務";
  $("#cancelEditBtn").classList.add("hidden");
}

function editTask(taskId) {
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) return;

  $("#taskId").value = task.id;
  $("#taskName").value = task.name;
  $("#taskGoal").value = task.goal;
  $("#taskDeadline").value = task.deadline;
  $("#taskHours").value = task.hours;
  $("#taskImportance").value = task.importance;
  $("#taskUrgency").value = task.urgency;
  $("#taskStatus").value = task.status;
  $("#taskNotes").value = task.notes;
  $("#importanceValue").textContent = task.importance;
  $("#urgencyValue").textContent = task.urgency;
  $("#taskSubmitBtn").textContent = "儲存任務";
  $("#cancelEditBtn").classList.remove("hidden");
  $("#taskName").focus();
}

function handleTaskSubmit(event) {
  event.preventDefault();
  const id = $("#taskId").value || uid("task");
  const task = {
    id,
    name: $("#taskName").value.trim(),
    goal: $("#taskGoal").value,
    deadline: $("#taskDeadline").value,
    hours: Number($("#taskHours").value),
    importance: Number($("#taskImportance").value),
    urgency: Number($("#taskUrgency").value),
    status: $("#taskStatus").value,
    notes: $("#taskNotes").value.trim(),
  };

  const index = state.tasks.findIndex((item) => item.id === id);
  if (index >= 0) {
    state.tasks[index] = task;
  } else {
    state.tasks.push(task);
  }

  saveState();
  resetTaskForm();
  renderAll();
  renderTodayPlan();
}

function handleScheduleSubmit(event) {
  event.preventDefault();
  state.events.push({
    id: uid("event"),
    title: $("#eventTitle").value.trim(),
    date: $("#eventDate").value,
    start: $("#eventStart").value,
    end: $("#eventEnd").value,
    type: $("#eventType").value,
  });
  saveState();
  $("#scheduleForm").reset();
  renderAll();
  renderTodayPlan();
}

function handleListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;
  if (action === "edit-task") {
    editTask(id);
    return;
  }

  if (action === "toggle-task") {
    const task = state.tasks.find((item) => item.id === id);
    if (task) {
      task.status = task.status === "完成" ? "未開始" : "完成";
      saveState();
      renderAll();
      renderTodayPlan();
    }
    return;
  }

  if (action === "delete-task") {
    state.tasks = state.tasks.filter((task) => task.id !== id);
    saveState();
    renderAll();
    renderTodayPlan();
    return;
  }

  if (action === "delete-event") {
    state.events = state.events.filter((eventItem) => eventItem.id !== id);
    saveState();
    renderAll();
    renderTodayPlan();
  }
}

function clearAllData() {
  const confirmed = window.confirm("確定要清除全部任務與行程資料？這個動作不能復原。");
  if (!confirmed) return;
  state.tasks = [];
  state.events = [];
  saveState();
  resetTaskForm();
  renderAll();
  renderTodayPlan();
  renderWeekPlan();
  renderWeeklyReview();
}

function renderAll() {
  renderGoals();
  renderGoalOptions();
  renderTasks();
  renderSchedule();
}

function bindEvents() {
  $("#taskForm").addEventListener("submit", handleTaskSubmit);
  $("#scheduleForm").addEventListener("submit", handleScheduleSubmit);
  $("#taskList").addEventListener("click", handleListClick);
  $("#scheduleList").addEventListener("click", handleListClick);
  $("#generateTodayBtn").addEventListener("click", renderTodayPlan);
  $("#generateTodayBtnSecondary").addEventListener("click", renderTodayPlan);
  $("#generateWeekBtn").addEventListener("click", renderWeekPlan);
  $("#generateReviewBtn").addEventListener("click", renderWeeklyReview);
  $("#clearAllBtn").addEventListener("click", clearAllData);
  $("#exportDataBtn").addEventListener("click", exportData);
  $("#importDataBtn").addEventListener("click", () => $("#importDataInput").click());
  $("#importDataInput").addEventListener("change", (event) => {
    importDataFromFile(event.target.files[0]);
  });
  $("#cancelEditBtn").addEventListener("click", resetTaskForm);
  $("#taskImportance").addEventListener("input", (event) => {
    $("#importanceValue").textContent = event.target.value;
  });
  $("#taskUrgency").addEventListener("input", (event) => {
    $("#urgencyValue").textContent = event.target.value;
  });
}

function init() {
  loadState();
  bindEvents();
  renderAll();
  renderTodayPlan();
  renderWeekPlan();
  renderWeeklyReview();
}

document.addEventListener("DOMContentLoaded", init);
