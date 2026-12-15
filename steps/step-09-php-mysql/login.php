<?php
require __DIR__ . '/db.php';

if (isLoggedIn()) {
    header('Location: index.php');
    exit;
}

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';

    $stmt = $pdo->prepare('SELECT id, fio, role, password_hash FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password_hash'])) {
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int)$user['id'];
        $_SESSION['role'] = $user['role'];
        $_SESSION['fio'] = $user['fio'];

        header('Location: index.php');
        exit;
    }

    $error = 'Неверный e-mail или пароль';
}
?>
<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Вход · КИТиС-ДЭ</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<main>
<h1>Вход</h1>
<?php if (isset($_GET['registered'])): ?><p>Регистрация завершена. Теперь войдите.</p><?php endif; ?>
<form method="post" novalidate>
  <label>E-mail <input name="email" type="email" value="<?= e($_POST['email'] ?? '') ?>" required></label>
  <label>Пароль <input name="password" type="password" required></label>
  <button>Войти</button>
  <p class="err"><?= e($error) ?></p>
</form>
<p><a href="register.php">Нет аккаунта? Зарегистрироваться</a></p>
</main>
</body>
</html>