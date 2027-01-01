const defaultTasks = [
  {
    id: "task-1",
    title: "تمرین مستقل JavaScript",
    duration: "۴۵ دقیقه",
  },
  {
    id: "task-2",
    title: "یادگیری مبحث جدید",
    duration: "۴۵ دقیقه",
  },
  {
    id: "task-3",
    title: "کار روی پروژه Movie Finder",
    duration: "۶۰ دقیقه",
  },
  {
    id: "task-4",
    title: "مرور مباحث قبلی و یادداشت روزانه",
    duration: "۳۰ دقیقه",
  },
];

const examTask = {
  id: "exam",
  title: "امتحان هفتگی JavaScript بدون کمک AI",
  duration: "حل یک مسئله یا نوشتن یک برنامه به‌صورت مستقل",
};

const tasksList = document.querySelector("#tasks-list");
const dateElement = document.querySelector("#date");
const progressSection = document.querySelector("#progress-section");
const progressText = document.querySelector("#progress-text");
const progressBar = document.querySelector("#progress-bar");
const tasksHeading = document.querySelector("#tasks-heading");
const dayOff = document.querySelector("#day-off");
const addTaskSection = document.querySelector("#add-task-section");
const addTaskForm = document.querySelector("#add-task-form");
const taskInput = document.querySelector("#task-input");

let currentDate = getDateKey();
let dayData = loadDayData();

function getDateKey() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function loadDayData() {
  const savedData = localStorage.getItem(`klara-${currentDate}`);

  if (!savedData) {
    return {
      completed: [],
      customTasks: [],
    };
  }

  try {
    const parsedData = JSON.parse(savedData);

    // پشتیبانی از اطلاعات نسخه قبلی
    if (Array.isArray(parsedData)) {
      return {
        completed: parsedData.map((id) => `task-${id}`),
        customTasks: [],
      };
    }

    return {
      completed: parsedData.completed || [],
      customTasks: parsedData.customTasks || [],
    };
  } catch {
    return {
      completed: [],
      customTasks: [],
    };
  }
}

function saveDayData() {
  localStorage.setItem(`klara-${currentDate}`, JSON.stringify(dayData));
}

function getDayType() {
  const day = new Date().getDay();

  if (day === 5) return "friday";
  if (day === 4) return "thursday";

  return "normal";
}

function getTodayTasks() {
  const dayType = getDayType();

  if (dayType === "friday") {
    return [...dayData.customTasks];
  }

  const dailyTasks = dayType === "thursday" ? [examTask] : defaultTasks;

  return [...dailyTasks, ...dayData.customTasks];
}

function showDate() {
  dateElement.textContent = new Date().toLocaleDateString("fa-IR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function createTaskElement(task) {
  const isCompleted = dayData.completed.includes(task.id);

  const taskElement = document.createElement("label");
  taskElement.className = `task ${isCompleted ? "completed" : ""}`;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.dataset.id = task.id;
  checkbox.checked = isCompleted;

  const content = document.createElement("div");
  content.className = "task-content";

  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;

  const duration = document.createElement("p");
  duration.className = "task-duration";
  duration.textContent = task.duration;

  content.append(title, duration);
  taskElement.append(checkbox, content);

  return taskElement;
}

function renderTasks() {
  const dayType = getDayType();
  const todayTasks = getTodayTasks();

  tasksList.innerHTML = "";

  dayOff.hidden = dayType !== "friday";
  progressSection.hidden = false;
  addTaskSection.hidden = false;

  if (dayType === "friday") {
    tasksHeading.textContent = "روز استراحت";

    todayTasks.forEach((task) => {
      tasksList.appendChild(createTaskElement(task));
    });

    updateProgress(todayTasks);
    return;
  }

  tasksHeading.textContent =
    dayType === "thursday" ? "امتحان هفتگی" : "برنامه امروز";

  todayTasks.forEach((task) => {
    tasksList.appendChild(createTaskElement(task));
  });

  updateProgress(todayTasks);
}

function updateProgress(todayTasks) {
  const completedCount = todayTasks.filter((task) =>
    dayData.completed.includes(task.id),
  ).length;

  const totalTasks = todayTasks.length;

  const percentage = totalTasks === 0 ? 0 : (completedCount / totalTasks) * 100;

  progressText.textContent = `${completedCount} از ${totalTasks}`;
  progressBar.style.width = `${percentage}%`;
}

tasksList.addEventListener("change", (event) => {
  if (!event.target.matches(".task-checkbox")) return;

  const taskId = event.target.dataset.id;

  if (event.target.checked) {
    if (!dayData.completed.includes(taskId)) {
      dayData.completed.push(taskId);
    }
  } else {
    dayData.completed = dayData.completed.filter((id) => id !== taskId);
  }

  saveDayData();
  renderTasks();
});

addTaskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = taskInput.value.trim();

  if (!title) return;

  const newTask = {
    id: `custom-${Date.now()}`,
    title,
    duration: "تسک اضافه‌شده",
  };

  dayData.customTasks.push(newTask);

  saveDayData();
  taskInput.value = "";

  renderTasks();
});

function checkNewDay() {
  const today = getDateKey();

  if (today === currentDate) return;

  currentDate = today;
  dayData = loadDayData();

  showDate();
  renderTasks();
}

showDate();
renderTasks();

setInterval(checkNewDay, 60000);
