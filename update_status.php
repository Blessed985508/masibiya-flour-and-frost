<?php
require 'db.php';
// TODO: once login exists, block anyone who is not an admin here too.

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id     = (int) ($_POST['id'] ?? 0);
    $status = $_POST['status'] ?? '';
    if ($id > 0 && in_array($status, ['pending', 'delivered'], true)) {
        $stmt = $conn->prepare('UPDATE orders SET status = ? WHERE id = ?');
        $stmt->bind_param('si', $status, $id);
        $stmt->execute();
    }
}
header('Location: admin.php?page=orders');
exit;
