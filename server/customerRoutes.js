const express = require('express');
const router = express.Router();
const db = require('./db');

// Create Customer 
router.post('/customers', (req, res) => {
  const { first_name, last_name, phone_number } = req.body;
  if (!first_name || !last_name || !phone_number) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const sql = `INSERT INTO customers (first_name, last_name, phone_number) VALUES (?, ?, ?)`;
  db.run(sql, [first_name, last_name, phone_number], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: 'Customer created', customerId: this.lastID });
  });
});

// Read Customers with filters
router.get('/customers', (req, res) => {
  const { search, city, state, pin_code, page = 1, limit = 10, sort = 'id', order = 'ASC' } = req.query;
  let params = [];
  let where = [];

  if (search) {
    where.push(`(first_name LIKE ? OR last_name LIKE ? OR phone_number LIKE ?)`);
    const sparam = `%${search}%`;
    params.push(sparam, sparam, sparam);
  }
  if (city) {
    where.push(`id IN (SELECT customer_id FROM addresses WHERE city = ?)`);
    params.push(city);
  }
  if (state) {
    where.push(`id IN (SELECT customer_id FROM addresses WHERE state = ?)`);
    params.push(state);
  }
  if (pin_code) {
    where.push(`id IN (SELECT customer_id FROM addresses WHERE pin_code = ?)`);
    params.push(pin_code);
  }

  const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const offset = (page - 1) * limit;

  const sql = `SELECT * FROM customers ${whereClause} ORDER BY ${sort} ${order} LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(400).json({ error: err.message });

    db.get(`SELECT COUNT(*) as count FROM customers ${whereClause}`, params.slice(0, -2), (err2, result) => {
      if (err2) return res.status(400).json({ error: err2.message });
      res.json({ message: 'success', data: rows, total: result.count });
    });
  });
});

// Read Customer details and addresses
router.get('/customers/:id', (req, res) => {
  const custId = req.params.id;
  db.get(`SELECT * FROM customers WHERE id = ?`, [custId], (err, customer) => {
    if (err || !customer) return res.status(404).json({ error: 'Customer not found' });

    db.all(`SELECT * FROM addresses WHERE customer_id = ?`, [custId], (err2, addresses) => {
      if (err2) return res.status(400).json({ error: err2.message });

      res.json({ message: 'success', data: { customer, addresses } });
    });
  });
});

// Update customer
router.put('/customers/:id', (req, res) => {
  const custId = req.params.id;
  const { first_name, last_name, phone_number } = req.body;

  const sql = `UPDATE customers SET first_name = ?, last_name = ?, phone_number = ? WHERE id = ?`;
  db.run(sql, [first_name, last_name, phone_number, custId], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: 'Customer updated' });
  });
});

// Delete customer 
router.delete('/customers/:id', (req, res) => {
  const custId = req.params.id;
  db.get(`SELECT COUNT(*) as addressCount FROM addresses WHERE customer_id = ?`, [custId], (err, addrRow) => {
    if (err) return res.status(400).json({ error: err.message });

    if (addrRow.addressCount > 0) {
      return res.status(400).json({ error: 'Cannot delete customer with addresses' });
    }

    db.run(`DELETE FROM customers WHERE id = ?`, [custId], function(delErr) {
      if (delErr) return res.status(400).json({ error: delErr.message });
      res.json({ message: 'Customer deleted' });
    });
  });
});

module.exports = router;
