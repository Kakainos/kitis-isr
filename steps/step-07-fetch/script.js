var DATA_URL = "../../data/schedule.json";
var lastUrl = DATA_URL;
var statusEl = document.getElementById("status");
var retryEl = document.getElementById("retry");
var appEl = document.getElementById("app");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (char) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char];
  });
}

async function loadSchedule(url) {
  lastUrl = url;
  statusEl.hidden = false;
  statusEl.textContent = "Загрузка…";
  retryEl.hidden = true;
  appEl.innerHTML = "";

  try {
    var response = await fetch(url);
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    var data = await response.json();
    var days = Array.isArray(data.days) ? data.days : [];
    var hasLessons = days.some(function (day) {
      return Array.isArray(day.lessons) && day.lessons.length > 0;
    });

    if (!hasLessons) {
      statusEl.textContent = "Пар нет";
      return;
    }

    var monday = days.find(function (day) {
      return day.short === "Пн" || day.weekday === "Понедельник";
    }) || days[0];

    if (!monday || !Array.isArray(monday.lessons) || !monday.lessons.length) {
      statusEl.textContent = "Пар нет";
      return;
    }

    var cards = monday.lessons.map(function (lesson) {
      var room = lesson.room === null ? "Дистант" : "ауд. " + lesson.room;
      return '<article class="lesson-card" style="--subject-color:' + escapeHtml(lesson.color || "#c4b478") + '">' +
        '<span class="lesson-num">' + escapeHtml(lesson.badge) + '</span>' +
        '<div class="lesson-body">' +
          '<div class="lesson-subject">' + escapeHtml(lesson.subject) + '</div>' +
          '<div class="lesson-meta">' + escapeHtml(lesson.start) + "–" + escapeHtml(lesson.end) +
            " · " + escapeHtml(lesson.teacher) + " · " + escapeHtml(room) + '</div>' +
        '</div>' +
      '</article>';
    }).join("");

    appEl.innerHTML = '<h2 class="day-title">' + escapeHtml(monday.weekday) + '</h2>' + cards;
    statusEl.textContent = "Готово";
  } catch (error) {
    statusEl.hidden = false;
    statusEl.textContent = "Не удалось загрузить расписание";
    retryEl.hidden = false;
  }
}

retryEl.addEventListener("click", function () {
  loadSchedule(lastUrl);
});

loadSchedule(DATA_URL);