const STORAGE_KEY = "habitCalendarState_v1";

const defaultState = {
  habits: [
    { name: "Exercise", maxChecks: 1, color: "#38bdf8" },
    { name: "Shampoo", maxChecks: 1, color: "#38bdf8" },
    { name: "Study", maxChecks: 1, color: "#38bdf8" }
  ],
  checks: {}
};

let state = loadState();
let activeHabitIndex = 0;
let currentYear, currentMonth; // month is 0-based (0 = Jan)

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);

    const parsed = JSON.parse(raw);

    // Handle old format migration (if habits is array of strings)
    if (Array.isArray(parsed.habits) && parsed.habits.length > 0 && typeof parsed.habits[0] === "string") {
      parsed.habits = parsed.habits.map(name => ({
        name,
        maxChecks: parsed.maxChecks || 1,
        color: "#38bdf8"
      }));
    }

    // Ensure habits array has proper structure
    if (Array.isArray(parsed.habits)) {
      parsed.habits = parsed.habits.map(h => ({
        name: h.name || h,
        maxChecks: h.maxChecks || 1,
        color: h.color || "#38bdf8"
      }));
    } else {
      parsed.habits = defaultState.habits;
    }

    return {
      habits: parsed.habits,
      checks: parsed.checks && typeof parsed.checks === "object" ? parsed.checks : {}
    };
  } catch (e) {
    console.warn("Failed to load state, using defaults", e);
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function init() {
  const today = new Date();
  currentYear = today.getFullYear();
  currentMonth = today.getMonth();

  renderHabitTabs();
  attachNavEvents();
  attachMaxChecksControl();
  attachAddHabitButton();
  renderCalendar();
}

function attachAddHabitButton() {
  const addBtn = document.getElementById("add-habit");
  addBtn.addEventListener("click", addHabit);
}

function attachMaxChecksControl() {
  const decreaseBtn = document.getElementById("decrease-max");
  const increaseBtn = document.getElementById("increase-max");
  const display = document.getElementById("max-checks-display");
  
  function updateDisplay() {
    display.textContent = state.habits[activeHabitIndex].maxChecks;
  }
  
  // Set initial value
  updateDisplay();
  
  decreaseBtn.addEventListener("click", () => {
    if (state.habits[activeHabitIndex].maxChecks > 1) {
      state.habits[activeHabitIndex].maxChecks--;
      saveState();
      updateDisplay();
      renderCalendar();
    }
  });
  
  increaseBtn.addEventListener("click", () => {
    if (state.habits[activeHabitIndex].maxChecks < 10) {
      state.habits[activeHabitIndex].maxChecks++;
      saveState();
      updateDisplay();
      renderCalendar();
    }
  });
}

function renderHabitTabs() {
  const container = document.getElementById("habit-tabs");
  container.innerHTML = "";

  state.habits.forEach((habit, index) => {
    const btn = document.createElement("button");
    btn.className = "tab-btn" + (index === activeHabitIndex ? " active" : "");
    btn.textContent = habit.name;

    const dot = document.createElement("span");
    dot.className = "dot";
    btn.prepend(dot);

    let longPressTimer;
    let isLongPress = false;

    btn.addEventListener("click", () => {
      if (isLongPress) {
        isLongPress = false;
        return;
      }
      activeHabitIndex = index;
      document
        .querySelectorAll(".tab-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      attachMaxChecksControl();
      renderCalendar();
    });

    // Double-click to edit
    btn.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      editHabit(index);
    });

    // Right-click to delete
    btn.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      deleteHabit(index);
    });

    // Long-press to delete (mobile)
    btn.addEventListener("touchstart", (e) => {
      isLongPress = false;
      longPressTimer = setTimeout(() => {
        isLongPress = true;
        deleteHabit(index);
      }, 600);
    });

    btn.addEventListener("touchend", () => {
      clearTimeout(longPressTimer);
    });

    btn.addEventListener("touchmove", () => {
      clearTimeout(longPressTimer);
    });

    container.appendChild(btn);
  });
}

function editHabit(index) {
  const newName = prompt("Edit habit name:", state.habits[index].name);
  if (newName && newName.trim()) {
    const oldName = state.habits[index].name;
    state.habits[index].name = newName.trim();
    
    // Update checks object to use new name
    if (state.checks[oldName]) {
      state.checks[newName.trim()] = state.checks[oldName];
      delete state.checks[oldName];
    }
    
    saveState();
    renderHabitTabs();
    renderCalendar();
  }
}

function addHabit() {
  const newName = prompt("New habit name:");
  if (newName && newName.trim()) {
    state.habits.push({
      name: newName.trim(),
      maxChecks: 1,
      color: "#38bdf8"
    });
    saveState();
    renderHabitTabs();
  }
}

function deleteHabit(index) {
  if (state.habits.length === 1) {
    alert("You must have at least one habit!");
    return;
  }
  
  if (confirm(`Delete "${state.habits[index].name}"?`)) {
    const habitToDelete = state.habits[index].name;
    state.habits.splice(index, 1);
    
    // Remove checks for this habit
    delete state.checks[habitToDelete];
    
    // Switch to another habit if the deleted one was active
    if (activeHabitIndex >= state.habits.length) {
      activeHabitIndex = 0;
    }
    
    saveState();
    renderHabitTabs();
    attachMaxChecksControl();
    renderCalendar();
  }
}

function attachNavEvents() {
  document.getElementById("prev-month").addEventListener("click", () => {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    renderCalendar();
  });

  document.getElementById("next-month").addEventListener("click", () => {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    renderCalendar();
  });

  document.getElementById("today-btn").addEventListener("click", () => {
    const today = new Date();
    currentYear = today.getFullYear();
    currentMonth = today.getMonth();
    renderCalendar();
  });
}

function renderCalendar() {
  const monthLabel = document.getElementById("month-label");
  const calendarGrid = document.getElementById("calendar-grid");
  calendarGrid.innerHTML = "";

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  monthLabel.textContent = `${monthNames[currentMonth]} ${currentYear}`;

  const firstDay = new Date(currentYear, currentMonth, 1);
  // JS: 0=Sun..6=Sat → convert to 0=Mon..6=Sun
  const jsDay = firstDay.getDay();
  const firstWeekday = (jsDay + 6) % 7;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const today = new Date();
  const todayKey = toDateKey(today);
  
  const activeHabitName = state.habits[activeHabitIndex].name;

  // Empty cells for offset
  for (let i = 0; i < firstWeekday; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "day empty";
    calendarGrid.appendChild(emptyCell);
  }

  // Day cells
  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement("div");
    cell.className = "day";

    const btn = document.createElement("button");
    btn.className = "day-btn";

    const cellDate = new Date(currentYear, currentMonth, day);
    const dateKey = toDateKey(cellDate);
    btn.dataset.date = dateKey;
    btn.title = dateKey;

    const isToday = dateKey === todayKey;
    if (isToday) {
      cell.classList.add("day-today");
    }

    const dayNumber = document.createElement("div");
    dayNumber.className = "day-number";
    dayNumber.textContent = day;

    const count = getChecksFor(activeHabitName, dateKey);
    if (count > 0) {
      cell.classList.add("day-has-checks");
      const badge = document.createElement("div");
      badge.className = "checks-badge";
      const icon = document.createElement("span");
      icon.className = "icon";
      icon.textContent = "✓";
      const countSpan = document.createElement("span");
      countSpan.className = "count";
      countSpan.textContent = count > 1 ? `×${count}` : "";
      badge.appendChild(icon);
      if (count > 1) badge.appendChild(countSpan);
      btn.appendChild(badge);
    }

    btn.addEventListener("click", () => {
      toggleCheck(dateKey, cell);
    });

    btn.prepend(dayNumber);
    cell.appendChild(btn);
    calendarGrid.appendChild(cell);
  }
}

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getChecksFor(habitName, dateKey) {
  const habitChecks = state.checks[habitName];
  if (!habitChecks) return 0;
  return habitChecks[dateKey] || 0;
}

function toggleCheck(dateKey, cellElement) {
  const activeHabit = state.habits[activeHabitIndex];
  const max = activeHabit.maxChecks || 1;
  
  if (!state.checks[activeHabit.name]) {
    state.checks[activeHabit.name] = {};
  }
  const current = state.checks[activeHabit.name][dateKey] || 0;
  const next = current >= max ? 0 : current + 1;
  if (next === 0) {
    delete state.checks[activeHabit.name][dateKey];
  } else {
    state.checks[activeHabit.name][dateKey] = next;
  }

  saveState();
  renderCalendar(); // simpler: rerender whole month
}

init();
