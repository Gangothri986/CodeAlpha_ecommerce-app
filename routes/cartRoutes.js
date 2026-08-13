const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

function getCart(userId) {
  const items = db
    .prepare(
      `SELECT ci.id, ci.quantity, p.id as product_id, p.name, p.price, p.image_url, p.stock
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ?
       ORDER BY ci.id DESC`
    )
    .all(userId);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return { items, total: Math.round(total * 100) / 100 };
}

// GET /api/cart
router.get('/', (req, res) => {
  res.json(getCart(req.user.id));
});

// POST /api/cart  { productId, quantity }
router.post('/', (req, res) => {
  const { productId, quantity } = req.body || {};
  const qty = Number(quantity) || 1;

  if (!productId || qty < 1) {
    return res.status(400).json({ error: 'A valid productId and quantity are required.' });
  }

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  if (product.stock < qty) {
    return res.status(400).json({ error: `Only ${product.stock} left in stock.` });
  }

  const existing = db
    .prepare('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?')
    .get(req.user.id, productId);

  if (existing) {
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(
      existing.quantity + qty,
      existing.id
    );
  } else {
    db.prepare(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)'
    ).run(req.user.id, productId, qty);
  }

  res.status(201).json(getCart(req.user.id));
});

// PUT /api/cart/:productId  { quantity }
router.put('/:productId', (req, res) => {
  const qty = Number((req.body || {}).quantity);
  if (!qty || qty < 1) {
    return res.status(400).json({ error: 'Quantity must be at least 1.' });
  }

  const result = db
    .prepare('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?')
    .run(qty, req.user.id, req.params.productId);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Item not found in cart.' });
  }

  res.json(getCart(req.user.id));
});

// DELETE /api/cart/:productId
router.delete('/:productId', (req, res) => {
  db.prepare('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?').run(
    req.user.id,
    req.params.productId
  );
  res.json(getCart(req.user.id));
});

// DELETE /api/cart
router.delete('/', (req, res) => {
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
  res.json(getCart(req.user.id));
});

module.exports = router;
