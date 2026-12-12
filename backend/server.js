const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(express.json({ limit: '20kb' }));

const db = mysql.createPool({
  host: process.env.DB_HOST || 'mysql',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'appuser',
  password: process.env.DB_PASSWORD || 'apppassword',
  database: process.env.DB_NAME || 'employeedb',
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

function validateEmployee(req, res, next) {
  const { name, email, role } = req.body || {};
  if (![name, email, role].every(value => typeof value === 'string' && value.trim())) {
    return res.status(400).json({ error: 'Name, email and role are required.' });
  }
  if (name.trim().length > 100 || email.trim().length > 150 || role.trim().length > 100) {
    return res.status(400).json({ error: 'One or more fields exceed the allowed length.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  req.employee = { name: name.trim(), email: email.trim(), role: role.trim() };
  next();
}

app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.get('/api/employees', async (req, res, next) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, name, email, role FROM employees ORDER BY id DESC'
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

app.post('/api/employees', validateEmployee, async (req, res, next) => {
  try {
    const { name, email, role } = req.employee;
    const [result] = await db.execute(
      'INSERT INTO employees (name, email, role) VALUES (?, ?, ?)',
      [name, email, role]
    );
    res.status(201).json({ id: result.insertId, name, email, role });
  } catch (error) {
    next(error);
  }
});

app.put('/api/employees/:id', validateEmployee, async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid employee ID.' });
  }
  try {
    const { name, email, role } = req.employee;
    const [result] = await db.execute(
      'UPDATE employees SET name = ?, email = ?, role = ? WHERE id = ?',
      [name, email, role, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Employee not found.' });
    res.json({ id, name, email, role });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/employees/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid employee ID.' });
  }
  try {
    const [result] = await db.execute('DELETE FROM employees WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Employee not found.' });
    res.json({ message: 'Employee deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'This email address already exists.' });
  }
  res.status(500).json({ error: 'Internal server error.' });
});

async function startServer() {
  try {
    await db.query('SELECT 1');
    app.listen(port, '0.0.0.0', () => {
      console.log(`Employee API listening on port ${port}`);
    });
  } catch (error) {
    console.error('Could not connect to MySQL:', error.message);
    process.exit(1);
  }
}

startServer();
