CREATE TABLE IF NOT EXISTS employees (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    role VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO employees (name, email, role) VALUES
    ('Aisha Khan', 'aisha@example.com', 'DevOps Engineer'),
    ('Rahul Kumar', 'rahul@example.com', 'Linux Administrator')
ON DUPLICATE KEY UPDATE name = VALUES(name), role = VALUES(role);
