const db = require("../config/db");

// Add product to cart
exports.addToCart = async (req, res) => {
  const userId = req.user.userId;
  const { product_id, quantity } = req.body;

  try {
    const [existing] = await db.query(
      `SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?`,
      [userId, product_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: "Product already in cart" });
    }

    await db.query(
      `INSERT INTO cart_items (user_id, product_id, quantity, added_at) VALUES (?, ?, ?, NOW())`,
      [userId, product_id, quantity]
    );

    res.status(201).json({ message: "Added to cart" });
  } catch (err) {
    console.error("Add to cart error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Update quantity
exports.updateCartItemQuantity = async (req, res) => {
  const userId = req.user.userId;
  const cartItemId = req.params.id;
  const { quantity } = req.body;

  try {
    const [result] = await db.query(
      `UPDATE cart_items SET quantity = ? WHERE cart_item_id = ? AND user_id = ?`,
      [quantity, cartItemId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Cart item not found" });
    }

    res.json({ message: "Quantity updated" });
  } catch (err) {
    console.error("Update cart quantity error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get user's cart
exports.getUserCart = async (req, res) => {
  const userId = req.user.userId;

  try {
    const [items] = await db.query(`
      SELECT c.*, 
             p.name AS product_name, p.price, p.color, p.size,
             MIN(pi.path) AS product_image
      FROM cart_items c
      JOIN product p ON c.product_id = p.product_id
      LEFT JOIN product_images pi ON pi.product_id = p.product_id
      WHERE c.user_id = ?
      GROUP BY c.cart_item_id
    `, [userId]);

    res.json(items);
  } catch (err) {
    console.error("Get user cart error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get single cart item
exports.getCartItemById = async (req, res) => {
  const userId = req.user.userId;
  const cartItemId = req.params.id;

  try {
    const [rows] = await db.query(
      `SELECT c.*, 
             p.name AS product_name, p.price, p.color, p.size,
             MIN(pi.path) AS product_image
      FROM cart_items c
      JOIN product p ON c.product_id = p.product_id
      LEFT JOIN product_images pi ON pi.product_id = p.product_id
      WHERE cart_item_id = ? AND user_id = ?`,
      [cartItemId, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Item not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Get cart item error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Remove from cart
exports.removeFromCart = async (req, res) => {
  const userId = req.user.userId;
  const cartItemId = req.params.id;

  try {
    const [result] = await db.query(
      `DELETE FROM cart_items WHERE cart_item_id = ? AND user_id = ?`,
      [cartItemId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Item not found" });
    }

    res.json({ message: "Removed from cart" });
  } catch (err) {
    console.error("Remove from cart error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Admin - Get all carts with details
exports.getAllCartsWithDetails = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.*, 
             u.user_id, u.email, u.phone,
             p.name AS product_name, p.brand, p.price, p.size,
             MIN(pi.path) AS product_image
      FROM cart_items c
      JOIN user u ON c.user_id = u.user_id
      JOIN product p ON c.product_id = p.product_id
      LEFT JOIN product_images pi ON pi.product_id = p.product_id
      GROUP BY c.cart_item_id
    `);

    res.json(rows);
  } catch (err) {
    console.error("Admin get all carts error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Admin - Get cart by user ID
exports.getCartByUserId = async (req, res) => {
  const userId = req.params.id;

  try {
    const [items] = await db.query(`
      SELECT c.*, 
             p.name AS product_name, p.brand, p.price, p.size,
             MIN(pi.path) AS product_image
      FROM cart_items c
      JOIN product p ON c.product_id = p.product_id
      LEFT JOIN product_images pi ON pi.product_id = p.product_id
      WHERE c.user_id = ?
      GROUP BY c.cart_item_id
    `, [userId]);

    res.json(items);
  } catch (err) {
    console.error("Admin get user cart error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
