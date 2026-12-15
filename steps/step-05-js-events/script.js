var FAV_KEY = "kitis-de:fav";
var dayButtons = Array.from(document.querySelectorAll(".day-btn"));
var favoriteButton = document.getElementById("fav-btn");
var timerEl = document.getElementById("timer");
var appEl = document.getElementById("app");
var params = new URLSearchParams(window.location.search);
var demoValue = params.get("now");
var demoNow = demoValue ? new Date(demoValue) : null;
var selectedDate = demoNow && !Number.isNaN(demoNow.getTime()) ? demoNow : new Date();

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

function getDateKey(date) {
  var year = date.getFullYear();
  var month = String(date.getMonth() + 1).padStart(2, "0");
  var day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function renderDay(dayIndex) {
  var day = window.SCHEDULE.days[dayIndex];

  if (!day || !day.lessons.length) {
    appEl.innerHTML = '<p class="empty-state">Пар нет</p>';
    return;
  }

  var cards = day.lessons.map(function (lesson) {
    var room = lesson.room === null ? "Дистант" : "ауд. " + lesson.room;
    return '<article class="lesson-card" data-start="' + lesson.start + '" data-end="' + lesson.end + '">' +
      '<span class="lesson-num">' + escapeHtml(lesson.badge) + '</span>' +
      '<div class="lesson-body">' +
        '<div class="lesson-subject">' + escapeHtml(lesson.subject) + '</div>' +
        '<div class="lesson-meta">' + escapeHtml(lesson.start) + "–" + escapeHtml(lesson.end) +
          " · " + escapeHtml(lesson.teacher) + " · " + escapeHtml(room) + '</div>' +
      '</div>' +
    '</article>';
  }).join("");

  appEl.innerHTML = '<h2 class="day-title">' + escapeHtml(day.weekday) + '</h2>' + cards;
}

function selectDay(dayIndex) {
  dayButtons.forEach(function (button) {
    button.classList.toggle("active", Number(button.dataset.day) === dayIndex);
  });
  renderDay(dayIndex);
  updateTimer();
}

function updateFavorite() {
  var isFavorite = localStorage.getItem(FAV_KEY) === "ИСр24-1";
  favoriteButton.setAttribute("aria-pressed", String(isFavorite));
  favoriteButton.textContent = isFavorite ? "★ В избранном" : "☆ В избранное";
}

function toMinutes(value) {
  var parts = value.split(":");
  return Number(parts[0]) * 60 + Number(parts[1]);
}

function updateTimer() {
  var now = demoNow && !Number.isNaN(demoNow.getTime()) ? demoNow : new Date();
  var dayIndex = window.SCHEDULE.days.findIndex(function (day) {
    return day.date === getDateKey(now);
  });

  appEl.querySelectorAll(".lesson-card").forEach(function (card) {
    card.classList.remove("current");
  });

  if (dayIndex < 0) {
    timerEl.textContent = "";
    return;
  }

  var day = window.SCHEDULE.days[dayIndex];
  var currentMinutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  var currentLesson = day.lessons.find(function (lesson) {
    return currentMinutes >= toMinutes(lesson.start) && currentMinutes < toMinutes(lesson.end);
  });

  if (!currentLesson) {
    timerEl.textContent = day.lessons.length ? "Сейчас перерыв" : "Пар нет";
    return;
  }

  var card = Array.from(appEl.querySelectorAll(".lesson-card")).find(function (item) {
    return item.dataset.start === currentLesson.start && item.dataset.end === currentLesson.end;
  });

  if (card) {
    card.classList.add("current");
  }

  var end = toMinutes(currentLesson.end);
  var remaining = end - currentMinutes;
  timerEl.textContent = "До конца пары: " + Math.ceil(remaining) + " мин";
}

dayButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    demoNow = null;
    selectDay(Number(button.dataset.day));
  });
});

favoriteButton.addEventListener("click", function () {
  if (localStorage.getItem(FAV_KEY) === "ИСр24-1") {
    localStorage.removeItem(FAV_KEY);
  } else {
    localStorage.setItem(FAV_KEY, "ИСр24-1");
  }
  updateFavorite();
});

updateFavorite();

var initialDay = window.SCHEDULE.days.findIndex(function (day) {
  return day.date === getDateKey(selectedDate);
});
if (initialDay < 0 || !demoValue) {
  initialDay = 0;
}
selectDay(initialDay);

if (!demoNow) {
  window.setInterval(updateTimer, 1000);
}