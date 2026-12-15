<?php
require __DIR__ . '/db.php';
requireAdmin();

$message = '';
$statusRu = ['new' => 'новая', 'approved' => 'подтверждена', 'rejected' => 'отклонена'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT);
    $status = $_POST['status'] ?? '';
    $reason = trim($_POST['reason'] ?? '');

    if (!$id || !in_array($status, ['approved', 'rejected'], true)) {
        $message = 'Некорректный запрос.';
    } elseif ($status === 'rejected' && $reason === '') {
        $message = 'Укажите причину отказа.';
    } else {
        $pdo->beginTransaction();

        try {
            $stmt = $pdo->prepare('SELECT id, room, date, pair, status FROM bookings WHERE id = ? FOR UPDATE');
            $stmt->execute([$id]);
            $booking = $stmt->fetch();

            if (!$booking || $booking['status'] !== 'new') {
                $message = 'Заявка уже обработана или не найдена.';
                $pdo->rollBack();
            } else {
                $conflict = false;

                if ($status === 'approved') {
                    $stmt = $pdo->prepare(
                        "SELECT id FROM bookings
                         WHERE room = ? AND date = ? AND pair = ?
                           AND status = 'approved' AND id <> ?
                         LIMIT 1 FOR UPDATE"
                    );
                    $stmt->execute([$booking['room'], $booking['date'], $booking['pair'], $id]);
                    $conflict = (bool)$stmt->fetch();
                }

                if ($conflict) {
                    $message = 'Аудитория ' . $booking['room'] . ' уже занята на ' .
                        date('d.m', strtotime($booking['date'])) . ', ' . $booking['pair'] . ' пара.';
                    $pdo->rollBack();
                } else {
                    $stmt = $pdo->prepare('UPDATE bookings SET status = ?, reason = ? WHERE id = ? AND status = ?');
                    $stmt->execute([
                        $status,
                        $status === 'rejected' ? $reason : null,
                        $id,
                        'new'
                    ]);
                    $pdo->commit();
                    $message = $status === 'approved' ? 'Заявка подтверждена.' : 'Заявка отклонена.';
                }
            }
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $error;
        }
    }
}

$stmt = $pdo->query(
    'SELECT b.*, u.fio, u.email
     FROM bookings b
     JOIN users u ON u.id = b.user_id
     ORDER BY b.created_at DESC'
);
$bookings = $stmt->fetchAll();
?>
<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Админка · КИТиС-ДЭ</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<main>
<h1>Все заявки</h1>
<p><a href="index.php">Мои заявки</a> · <a href="logout.php">Выйти</a></p>
<p class="message"><?= e($message) ?></p>

<?php if (!$bookings): ?>
  <p>Заявок пока нет.</p>
<?php else: ?>
<div class="table-wrap">
<table>
  <thead><tr><th>Автор</th><th>Аудитория</th><th>Дата</th><th>Пара</th><th>Цель</th><th>Статус</th><th>Причина</th><th>Действия</th></tr></thead>
  <tbody>
  <?php foreach ($bookings as $booking): ?>
    <tr>
      <td><?= e($booking['fio']) ?><br><small><?= e($booking['email']) ?></small></td>
      <td><?= e($booking['room']) ?></td>
      <td><?= e($booking['date']) ?></td>
      <td><?= e($booking['pair']) ?></td>
      <td><?= e($booking['purpose']) ?></td>
      <td><span class="status status-<?= e($booking['status']) ?>"><?= e($statusRu[$booking['status']] ?? $booking['status']) ?></span></td>
      <td><?= e($booking['reason'] ?? '') ?></td>
      <td>
        <?php if ($booking['status'] === 'new'): ?>
          <form method="post" class="inline-form">
            <input type="hidden" name="id" value="<?= e($booking['id']) ?>">
            <input type="hidden" name="status" value="approved">
            <button type="submit">Подтвердить</button>
          </form>
          <form method="post" class="inline-form">
            <input type="hidden" name="id" value="<?= e($booking['id']) ?>">
            <input type="hidden" name="status" value="rejected">
            <input name="reason" placeholder="Причина отказа" maxlength="255" required>
            <button type="submit">Отклонить</button>
          </form>
        <?php else: ?>
          <span>Обработана</span>
        <?php endif; ?>
      </td>
    </tr>
  <?php endforeach; ?>
  </tbody>
</table>
</div>
<?php endif; ?>
</main>
</body>
</html>