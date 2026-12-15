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

function renderDay(dayIndex) {
  var app = document.getElementById("app");
  var day = window.SCHEDULE && window.SCHEDULE.days[dayIndex];

  if (!day || !day.lessons.length) {
    app.innerHTML = '<p class="empty-state">Пар нет</p>';
    return;
  }

  var cards = day.lessons.map(function (lesson) {
    var room = lesson.room === null ? "Дистант" : "ауд. " + lesson.room;
    return '<article class="lesson-card" style="--subject-color:' + escapeHtml(lesson.color) + '">' +
      '<span class="lesson-num">' + escapeHtml(lesson.badge) + '</span>' +
      '<div class="lesson-body">' +
        '<div class="lesson-subject">' + escapeHtml(lesson.subject) + '</div>' +
        '<div class="lesson-meta">' + escapeHtml(lesson.start) + "–" + escapeHtml(lesson.end) +
          " · " + escapeHtml(lesson.teacher) + " · " + escapeHtml(room) + '</div>' +
      '</div>' +
    '</article>';
  }).join("");

  app.innerHTML = '<h2 class="day-title">' + escapeHtml(day.weekday) + '</h2>' + cards;
}

renderDay(0);