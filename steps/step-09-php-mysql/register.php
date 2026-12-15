<?php
require __DIR__ . '/db.php';

if (isLoggedIn()) {
    header('Location: index.php');
    exit;
}

$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $fio = trim($_POST['fio'] ?? '');
    $phone = trim($_POST['phone'] ?? '');
    $email = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';
    $password2 = $_POST['password2'] ?? '';

    if (!preg_match('/^[А-ЯЁ][А-ЯЁа-яё-]+(?:\s+[А-ЯЁ][А-ЯЁа-яё-]+){1,2}$/u', $fio)) {
        $errors['fio'] = 'Введите ФИО кириллицей: 2–3 слова.';
    }

    if (!preg_match('/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/', $phone)) {
        $errors['phone'] = 'Введите телефон в формате +7(XXX)-XXX-XX-XX.';
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Введите корректный e-mail.';
    }

    if (strlen($password) < 8 || !preg_match('/[A-Za-zА-Яа-яЁё]/u', $password) || !preg_match('/\d/', $password)) {
        $errors['password'] = 'Пароль должен содержать минимум 8 символов, буквы и цифры.';
    }

    if ($password !== $password2) {
        $errors['password2'] = 'Пароли не совпадают.';
    }

    if (!$errors) {
        $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            $errors['email'] = 'Этот e-mail уже зарегистрирован.';
        }
    }

    if (!$errors) {
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare(
            'INSERT INTO users (fio, phone, email, password_hash) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$fio, $phone, $email, $hash]);

        header('Location: login.php?registered=1');
        exit;
    }
}
?>
<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Регистрация · КИТиС-ДЭ</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<main>
<h1>Регистрация</h1>
<form method="post" novalidate>
  <label>ФИО <input name="fio" value="<?= e($_POST['fio'] ?? '') ?>" required></label>
  <span class="err"><?= e($errors['fio'] ?? '') ?></span>

  <label>Телефон <input name="phone" value="<?= e($_POST['phone'] ?? '') ?>" placeholder="+7(___)-___-__-__" required></label>
  <span class="err"><?= e($errors['phone'] ?? '') ?></span>

  <label>E-mail <input name="email" type="email" value="<?= e($_POST['email'] ?? '') ?>" required></label>
  <span class="err"><?= e($errors['email'] ?? '') ?></span>

  <label>Пароль <input name="password" type="password" required></label>
  <span class="err"><?= e($errors['password'] ?? '') ?></span>

  <label>Повтори пароль <input name="password2" type="password" required></label>
  <span class="err"><?= e($errors['password2'] ?? '') ?></span>

  <button>Зарегистрироваться</button>
</form>
<p><a href="login.php">Уже есть аккаунт? Войти</a></p>
</main>
</body>
</html>