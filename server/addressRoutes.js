const express = require('express');
const router = express.Router();
const db = require('./db');

// Add address
router.post('/customers/:id/addresses', (req, res) => {
  const custId = req.params.id;
  const { address_details, city, state, pin_code } = req.body;

  if (!address_details || !city || !state || !pin_code) {
    return res.status(400).json({ error: 'Missing required address fields' });
  }

  const sql = `INSERT INTO addresses (customer_id, address_details, city, state, pin_code) VALUES (?, ?, ?, ?, ?)`;
  db.run(sql, [custId, address_details, city, state, pin_code], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: 'Address added', addressId: this.lastID });
  });
});

// Update address
router.put('/addresses/:addressId', (req, res) => {
  const aid = req.params.addressId;
  const { address_details, city, state, pin_code } = req.body;

  const sql = `UPDATE addresses SET address_details = ?, city = ?, state = ?, pin_code = ? WHERE id = ?`;
  db.run(sql, [address_details, city, state, pin_code, aid], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: 'Address updated' });
  });
});

// Delete address
router.delete('/addresses/:addressId', (req, res) => {
  const aid = req.params.addressId;
  db.run(`DELETE FROM addresses WHERE id = ?`, [aid], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ message: 'Address deleted' });
  });
});

module.exports = router;
