var USERS_KEY = "kitis-de:users";
var SESSION_KEY = "kitis-de:session";

function showError(name, message) {
  var element = document.querySelector('[data-error-for="' + name + '"]');
  if (element) element.textContent = message;
}

function clearErrors(form) {
  form.querySelectorAll("[data-error-for]").forEach(function (element) {
    element.textContent = "";
  });
}

function getUsers() {
  try {
    var users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return Array.isArray(users) ? users : [];
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function formatPhone(value) {
  var digits = value.replace(/\D/g, "");
  if (digits.charAt(0) === "7" || digits.charAt(0) === "8") {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);

  var result = "+7";
  if (digits.length) result += "(" + digits.slice(0, 3);
  if (digits.length >= 3) result += ")";
  if (digits.length > 3) result += "-" + digits.slice(3, 6);
  if (digits.length > 6) result += "-" + digits.slice(6, 8);
  if (digits.length > 8) result += "-" + digits.slice(8, 10);
  return result;
}

document.getElementById("phone").addEventListener("input", function () {
  this.value = formatPhone(this.value);
});

document.getElementById("reg-form").addEventListener("submit", function (event) {
  event.preventDefault();
  clearErrors(this);
  document.getElementById("reg-success").textContent = "";

  var fio = document.getElementById("fio").value.trim();
  var phone = document.getElementById("phone").value.trim();
  var email = document.getElementById("email").value.trim().toLowerCase();
  var password = document.getElementById("password").value;
  var password2 = document.getElementById("password2").value;
  var users = getUsers();
  var hasErrors = false;

  if (!/^[А-ЯЁ][А-ЯЁа-яё-]+(?:\s+[А-ЯЁ][А-ЯЁа-яё-]+){1,2}$/u.test(fio)) {
    showError("fio", "Введите ФИО кириллицей: 2–3 слова.");
    hasErrors = true;
  }

  if (!/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/.test(phone)) {
    showError("phone", "Введите полный номер телефона.");
    hasErrors = true;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("email", "Введите корректный e-mail.");
    hasErrors = true;
  } else if (users.some(function (user) { return user.email === email; })) {
    showError("email", "Этот e-mail уже зарегистрирован.");
    hasErrors = true;
  }

  if (password.length < 8 || !/[A-Za-zА-Яа-яЁё]/.test(password) || !/\d/.test(password)) {
    showError("password", "Пароль: минимум 8 символов, буквы и цифры.");
    hasErrors = true;
  }

  if (password !== password2) {
    showError("password2", "Пароли не совпадают.");
    hasErrors = true;
  }

  if (hasErrors) return;

  users.push({ fio: fio, phone: phone, email: email, password: password });
  saveUsers(users);
  document.getElementById("reg-success").textContent = "Готово! Теперь войди.";
  this.reset();
});

document.getElementById("login-form").addEventListener("submit", function (event) {
  event.preventDefault();
  var errorEl = document.getElementById("login-error");
  errorEl.textContent = "";

  var email = document.getElementById("login-email").value.trim().toLowerCase();
  var password = document.getElementById("login-password").value;
  var user = getUsers().find(function (item) {
    return item.email === email && item.password === password;
  });

  if (!user) {
    errorEl.textContent = "Неверный e-mail или пароль";
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: user.email }));
  errorEl.textContent = "Вы успешно вошли.";
}