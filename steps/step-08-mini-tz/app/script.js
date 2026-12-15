(function () {
  "use strict";

  var USERS_KEY = "kitis-de:users";
  var SESSION_KEY = "kitis-de:session";
  var BOOKINGS_KEY = "kitis-de:bookings";
  var ROOMS = ["104", "105", "201", "403", "109м"];
  var app = document.getElementById("app");
  var message = "";

  function readList(key) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (error) {
      return [];
    }
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[char];
    });
  }

  function getCurrentUser() {
    var session;
    try {
      session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (error) {
      return null;
    }

    if (!session || !session.email) return null;

    return readList(USERS_KEY).find(function (user) {
      return user.email === session.email;
    }) || null;
  }

  function saveBookings(bookings) {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  }

  function today() {
    var date = new Date();
    var month = String(date.getMonth() + 1).padStart(2, "0");
    var day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
  }

  function renderLogin() {
    app.innerHTML =
      '<section class="panel auth-panel">' +
        '<h2>Вход в приложение</h2>' +
        '<p class="muted">Используй аккаунт, созданный на шаге 6.</p>' +
        '<form id="login-form">' +
          '<label>E-mail<input name="email" type="email" autocomplete="email" required></label>' +
          '<label>Пароль<input name="password" type="password" autocomplete="current-password" required></label>' +
          '<button type="submit">Войти</button>' +
          '<p class="form-message" role="alert">' + escapeHtml(message) + '</p>' +
        '</form>' +
        '<p>Нет аккаунта? <a href="../../step-06-forms/index.html">Перейти к регистрации</a>.</p>' +
      '</section>';
  }

  function renderBookingForm() {
    var roomOptions = ROOMS.map(function (room) {
      return '<option value="' + escapeHtml(room) + '">' + escapeHtml(room) + '</option>';
    }).join("");
    var pairOptions = [1, 2, 3, 4, 5, 6].map(function (pair) {
      return '<option value="' + pair + '">' + pair + '</option>';
    }).join("");

    return '<section class="panel">' +
      '<h2>Новая заявка</h2>' +
      '<form id="booking-form" class="booking-form">' +
        '<label>Аудитория<select name="room" required>' + roomOptions + '</select></label>' +
        '<label>Дата<input name="date" type="date" min="' + today() + '" required></label>' +
        '<label>Пара<select name="pair" required>' + pairOptions + '</select></label>' +
        '<label class="full-width">Цель<textarea name="purpose" rows="3" maxlength="255" required placeholder="Например, репетиция защиты проекта"></textarea></label>' +
        '<div class="full-width"><button type="submit">Отправить заявку</button></div>' +
      '</form>' +
    '</section>';
  }

  function renderBookings(bookings, isAdmin) {
    if (!bookings.length) {
      return '<section class="panel"><h2>' + (isAdmin ? "Все заявки" : "Мои заявки") + '</h2><p class="muted">Заявок пока нет.</p></section>';
    }

    var rows = bookings.map(function (booking) {
      var owner = isAdmin
        ? '<td>' + escapeHtml(booking.fio) + '<br><small>' + escapeHtml(booking.email) + '</small></td>'
        : "";
      var status = {
        new: "Новая",
        approved: "Подтверждена",
        rejected: "Отклонена"
      }[booking.status] || booking.status;
      var actions = "";

      if (isAdmin && booking.status === "new") {
        actions = '<td><div class="actions">' +
          '<form class="decision-form" data-id="' + escapeHtml(booking.id) + '" data-status="approved">' +
            '<button type="submit">Подтвердить</button>' +
          '</form>' +
          '<form class="decision-form reject-form" data-id="' + escapeHtml(booking.id) + '" data-status="rejected">' +
            '<input name="reason" maxlength="255" placeholder="Причина отказа" required>' +
            '<button class="secondary-button" type="submit">Отклонить</button>' +
          '</form>' +
        '</div></td>';
      } else if (isAdmin) {
        actions = '<td><span class="muted">Обработана</span></td>';
      }

      return '<tr>' + owner +
        '<td>' + escapeHtml(booking.room) + '</td>' +
        '<td>' + escapeHtml(booking.date) + '</td>' +
        '<td>' + escapeHtml(booking.pair) + '</td>' +
        '<td>' + escapeHtml(booking.purpose) + '</td>' +
        '<td><span class="status status-' + escapeHtml(booking.status) + '">' + escapeHtml(status) + '</span></td>' +
        '<td>' + escapeHtml(booking.reason || "—") + '</td>' +
        actions +
      '</tr>';
    }).join("");

    return '<section class="panel">' +
      '<h2>' + (isAdmin ? "Все заявки" : "Мои заявки") + '</h2>' +
      '<div class="table-wrap"><table><thead><tr>' +
        (isAdmin ? "<th>Автор</th>" : "") +
        '<th>Аудитория</th><th>Дата</th><th>Пара</th><th>Цель</th><th>Статус</th><th>Причина отказа</th>' +
        (isAdmin ? "<th>Действия</th>" : "") +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '</section>';
  }

  function render() {
    var user = getCurrentUser();
    if (!user) {
      renderLogin();
      return;
    }

    var isAdmin = user.role === "admin";
    var bookings = readList(BOOKINGS_KEY);
    var visibleBookings = isAdmin
      ? bookings
      : bookings.filter(function (booking) { return booking.userEmail === user.email; });

    app.innerHTML =
      '<section class="welcome panel">' +
        '<div><p class="eyebrow">' + (isAdmin ? "Панель администратора" : "Личный кабинет") + '</p>' +
        '<h2>Здравствуйте, ' + escapeHtml(user.fio || user.email) + '!</h2></div>' +
        '<button id="logout-button" class="secondary-button" type="button">Выйти</button>' +
      '</section>' +
      (isAdmin ? '<p class="notice">Администратор видит заявки всех пользователей.</p>' : renderBookingForm()) +
      '<p class="form-message" role="status">' + escapeHtml(message) + '</p>' +
      renderBookings(visibleBookings, isAdmin);

    message = "";
  }

  function handleLogin(form) {
    var email = form.elements.email.value.trim().toLowerCase();
    var password = form.elements.password.value;
    var user = readList(USERS_KEY).find(function (item) {
      return item.email === email && item.password === password;
    });

    if (!user) {
      message = "Неверный e-mail или пароль.";
      render();
      return;
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify({ email: user.email }));
    message = "";
    render();
  }

  function createBooking(form, user) {
    var data = new FormData(form);
    var room = String(data.get("room") || "");
    var date = String(data.get("date") || "");
    var pair = Number(data.get("pair"));
    var purpose = String(data.get("purpose") || "").trim();

    if (!ROOMS.includes(room) || !date || date < today() ||
        !Number.isInteger(pair) || pair < 1 || pair > 6 || !purpose) {
      message = "Заполните все поля корректно. Дата не может быть в прошлом.";
      render();
      return;
    }

    var bookings = readList(BOOKINGS_KEY);
    bookings.push({
      id: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 8),
      userEmail: user.email,
      fio: user.fio || user.email,
      room: room,
      date: date,
      pair: pair,
      purpose: purpose,
      status: "new",
      reason: "",
      createdAt: new Date().toISOString()
    });

    saveBookings(bookings);
    message = "Заявка отправлена.";
    render();
  }

  function decideBooking(form) {
    var id = form.dataset.id;
    var status = form.dataset.status;
    var reasonInput = form.elements.reason;
    var reason = reasonInput ? reasonInput.value.trim() : "";

    if (status === "rejected" && !reason) {
      message = "Для отказа укажите причину.";
      render();
      return;
    }

    var bookings = readList(BOOKINGS_KEY);
    var booking = bookings.find(function (item) {
      return item.id === id;
    });

    if (!booking || booking.status !== "new") {
      message = "Заявка уже обработана или не найдена.";
      render();
      return;
    }

    if (status === "approved") {
      var conflict = bookings.some(function (item) {
        return item.id !== booking.id &&
          item.status === "approved" &&
          item.room === booking.room &&
          item.date === booking.date &&
          item.pair === booking.pair;
      });

      if (conflict) {
        message = booking.room + " уже занята на " + booking.date.split("-").reverse().join(".") +
          ", " + booking.pair + " пара.";
        render();
        return;
      }
    }

    if (status !== "approved" && status !== "rejected") {
      message = "Недопустимое действие.";
      render();
      return;
    }

    booking.status = status;
    booking.reason = status === "rejected" ? reason : "";
    saveBookings(bookings);
    message = status === "approved" ? "Заявка подтверждена." : "Заявка отклонена.";
    render();
  }

  app.addEventListener("submit", function (event) {
    var form = event.target;
    if (!(form instanceof HTMLFormElement)) return;

    if (form.id === "login-form") {
      event.preventDefault();
      handleLogin(form);
      return;
    }

    if (form.id === "booking-form") {
      event.preventDefault();
      createBooking(form, getCurrentUser());
      return;
    }

    if (form.classList.contains("decision-form")) {
      event.preventDefault();
      decideBooking(form);
    }
  });

  app.addEventListener("click", function (event) {
    if (event.target.id !== "logout-button") return;
    localStorage.removeItem(SESSION_KEY);
    message = "";
    render();
  });

  render();
}());