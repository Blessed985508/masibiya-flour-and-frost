CREATE DATABASE IF NOT EXISTS masibiya CHARACTER SET utf8mb4;
USE masibiya;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  items VARCHAR(255) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status ENUM('pending','delivered') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- sample rows so you can see the page working
INSERT INTO orders (customer_name, phone, items, total, status) VALUES
('Thandi Mokoena', '071 234 5678', 'Wedding cake (3 tier)', 2800.00, 'pending'),
('Sipho Dlamini', '082 111 2222', 'Graduation cake', 650.00, 'delivered'),
('Lerato Nkosi', '060 987 6543', 'Birthday cake + cupcakes', 480.00, 'pending');
