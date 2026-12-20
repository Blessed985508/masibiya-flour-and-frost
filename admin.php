<?php
require 'db.php';
// TODO: once login exists, add at the top:
// session_start();
// if (($_SESSION['role'] ?? '') !== 'admin') { header('Location: login.php'); exit; }

$page   = ($_GET['page'] ?? 'dashboard') === 'orders' ? 'orders' : 'dashboard';
$filter = $_GET['status'] ?? 'all';
if (!in_array($filter, ['all', 'pending', 'delivered'], true)) $filter = 'all';

// Counts for the dashboard
$counts = ['pending' => 0, 'delivered' => 0];
$res = $conn->query('SELECT status, COUNT(*) AS n FROM orders GROUP BY status');
while ($r = $res->fetch_assoc()) $counts[$r['status']] = (int) $r['n'];
$totalOrders = $counts['pending'] + $counts['delivered'];

// Orders list
if ($filter === 'all') {
    $orders = $conn->query('SELECT * FROM orders ORDER BY created_at DESC');
} else {
    $stmt = $conn->prepare('SELECT * FROM orders WHERE status = ? ORDER BY created_at DESC');
    $stmt->bind_param('s', $filter);
    $stmt->execute();
    $orders = $stmt->get_result();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin | Masibiya | Flour and Frost</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Playfair+Display:wght@600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="admin.css">
</head>
<body>

<aside class="sidebar" id="sidebar">
  <div class="brand">
    <span class="brand-name">Masibiya</span>
    <span class="brand-sub">Flour and Frost</span>
  </div>

  <nav>
    <a href="admin.php?page=dashboard" class="<?= $page === 'dashboard' ? 'active' : '' ?>">
      <i class="fa-solid fa-chart-pie"></i> Dashboard
    </a>
    <a href="admin.php?page=orders" class="<?= $page === 'orders' ? 'active' : '' ?>">
      <i class="fa-solid fa-cake-candles"></i> Orders
      <?php if ($counts['pending'] > 0): ?>
        <span class="badge"><?= $counts['pending'] ?></span>
      <?php endif; ?>
    </a>
  </nav>

  <div class="sidebar-foot">
    <a href="index.html"><i class="fa-solid fa-arrow-up-right-from-square"></i> View website</a>
  </div>
</aside>

<main class="content">
  <header class="topbar">
    <button class="menu-btn" onclick="document.getElementById('sidebar').classList.toggle('open')" aria-label="Toggle menu">
      <i class="fa-solid fa-bars"></i>
    </button>
    <h1><?= $page === 'orders' ? 'Orders' : 'Dashboard' ?></h1>
  </header>

  <?php if ($page === 'dashboard'): ?>

    <section class="stats">
      <div class="stat"><span class="stat-num"><?= $totalOrders ?></span><span class="stat-label">Total orders</span></div>
      <div class="stat pending"><span class="stat-num"><?= $counts['pending'] ?></span><span class="stat-label">Pending</span></div>
      <div class="stat delivered"><span class="stat-num"><?= $counts['delivered'] ?></span><span class="stat-label">Delivered</span></div>
    </section>
    <p class="hint">Open <a href="admin.php?page=orders">Orders</a> to update an order's status.</p>

  <?php else: ?>

    <div class="tabs">
      <a href="admin.php?page=orders&status=all"       class="<?= $filter === 'all' ? 'on' : '' ?>">All</a>
      <a href="admin.php?page=orders&status=pending"   class="<?= $filter === 'pending' ? 'on' : '' ?>">Pending</a>
      <a href="admin.php?page=orders&status=delivered" class="<?= $filter === 'delivered' ? 'on' : '' ?>">Delivered</a>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>#</th><th>Customer</th><th>Phone</th><th>Order</th><th>Total</th><th>Placed</th><th>Status</th></tr>
        </thead>
        <tbody>
        <?php if ($orders->num_rows === 0): ?>
          <tr><td colspan="7" class="empty">No orders here yet. New orders will show up as customers place them.</td></tr>
        <?php endif; ?>
        <?php while ($o = $orders->fetch_assoc()): ?>
          <tr>
            <td><?= (int) $o['id'] ?></td>
            <td><?= htmlspecialchars($o['customer_name']) ?></td>
            <td><?= htmlspecialchars($o['phone']) ?></td>
            <td><?= htmlspecialchars($o['items']) ?></td>
            <td>R<?= number_format($o['total'], 2) ?></td>
            <td><?= date('d M Y', strtotime($o['created_at'])) ?></td>
            <td>
              <form method="post" action="update_status.php">
                <input type="hidden" name="id" value="<?= (int) $o['id'] ?>">
                <select name="status" class="status <?= $o['status'] ?>" onchange="this.form.submit()">
                  <option value="pending"   <?= $o['status'] === 'pending' ? 'selected' : '' ?>>Pending</option>
                  <option value="delivered" <?= $o['status'] === 'delivered' ? 'selected' : '' ?>>Delivered</option>
                </select>
              </form>
            </td>
          </tr>
        <?php endwhile; ?>
        </tbody>
      </table>
    </div>

  <?php endif; ?>
</main>

</body>
</html>
