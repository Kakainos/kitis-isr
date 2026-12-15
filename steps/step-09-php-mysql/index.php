<?php
require __DIR__ . '/db.php';
requireLogin();

$rooms = ['104', '105', '201', '403', '109м'];
$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $room = $_POST['room'] ?? '';
    $date = $_POST['date'] ?? '';
    $pair = filter_var($_POST['pair'] ?? null, FILTER_VALIDATE_INT);
    $purpose = trim($_POST['purpose'] ?? '');

    $bookingDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
    $validDate = $bookingDate && $bookingDate->format('Y-m-d') === $date;

    if (!in_array($room, $rooms, true)) {
        $errors[] = 'Выберите аудиторию из списка.';
    }
    if (!$validDate || $date < date('Y-m-d')) {
        $errors[] = 'Выберите корректную дату не в прошлом.';
    }
    if ($pair === false || $pair < 1 || $pair > 6) {
        $errors[] = 'Выберите пару от 1 до 6.';
    }
    if ($purpose === '' || mb_strlen($purpose) > 255) {
        $errors[] = 'Укажите цель заявки (до 255 символов).';
    }

    if (!$errors) {
        $stmt = $pdo->prepare(
            'INSERT INTO bookings (user_id, room, date, pair, purpose) VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->execute([$_SESSION['user_id'], $room, $date, $pair, $purpose]);

        header('Location: index.php');
        exit;
    }
}

$stmt = $pdo->prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC');
$stmt->execute([$_SESSION['user_id']]);
$bookings = $stmt->fetchAll();

$statusRu = ['new' => 'новая', 'approved' => 'подтверждена', 'rejected' => 'отклонена'];
?>
<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Мои заявки · КИТиС-ДЭ</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<main>
<h1>Бронирование аудитории</h1>
<p>Привет, <?= e($_SESSION['fio'] ?? '') ?>!
  <?php if (($_SESSION['role'] ?? '') === 'admin'): ?><a href="admin.php">Админка</a> · <?php endif; ?>
  <a href="logout.php">Выйти</a></p>

<h2>Новая заявка</h2>
<form method="post" novalidate>
  <label>Аудитория
    <select name="room" required>
      <?php foreach ($rooms as $roomOption): ?><option value="<?= e($roomOption) ?>" <?= ($_POST['room'] ?? '') === $roomOption ? 'selected' : '' ?>><?= e($roomOption) ?></option><?php endforeach; ?>
    </select>
  </label>
  <label>Дата <input name="date" type="date" min="<?= e(date('Y-m-d')) ?>" value="<?= e($_POST['date'] ?? '') ?>" required></label>
  <label>Пара
    <select name="pair" required>
      <?php for ($i = 1; $i <= 6; $i++): ?><option value="<?= $i ?>" <?= (string)($_POST['pair'] ?? '') === (string)$i ? 'selected' : '' ?>><?= $i ?></option><?php endfor; ?>
    </select>
  </label>
  <label>Цель <input name="purpose" maxlength="255" value="<?= e($_POST['purpose'] ?? '') ?>" placeholder="Например: репетиция защиты проекта" required></label>
  <button>Отправить заявку</button>
  <?php foreach ($errors as $error): ?><p class="err"><?= e($error) ?></p><?php endforeach; ?>
</form>

<h2>Мои заявки</h2>
<?php if (!$bookings): ?>
  <p>Заявок пока нет.</p>
<?php else: ?>
<table>
  <thead><tr><th>Аудитория</th><th>Дата</th><th>Пара</th><th>Цель</th><th>Статус</th><th>Причина</th></tr></thead>
  <tbody>
  <?php foreach ($bookings as $booking): ?>
    <tr>
      <td><?= e($booking['room']) ?></td>
      <td><?= e($booking['date']) ?></td>
      <td><?= e($booking['pair']) ?></td>
      <td><?= e($booking['purpose']) ?></td>
      <td><span class="status status-<?= e($booking['status']) ?>"><?= e($statusRu[$booking['status']] ?? $booking['status']) ?></span></td>
      <td><?= e($booking['reason'] ?? '') ?></td>
    </tr>
  <?php endforeach; ?>
  </tbody>
</table>
<?php endif; ?>
</main>
</body>
</html>