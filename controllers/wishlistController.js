const db = require("../config/db");

// Add to wishlist
exports.addToWishlist = async (req, res) => {
  const userId = req.user.userId;
  const { product_id } = req.body;

  try {
    const [check] = await db.query(
      `SELECT * FROM wishlist_items WHERE user_id = ? AND product_id = ?`,
      [userId, product_id]
    );

    if (check.length > 0) {
      return res.status(400).json({ error: "Product already in wishlist" });
    }

    await db.query(
      `INSERT INTO wishlist_items (user_id, product_id, added_at) VALUES (?, ?, NOW())`,
      [userId, product_id]
    );

    res.status(201).json({ message: "Added to wishlist" });
  } catch (err) {
    console.error("Add to wishlist error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// // Get user's wishlist
// exports.getUserWishlist = async (req, res) => {
//   const userId = req.user.userId;

//   try {
//     const [items] = await db.query(`
//       SELECT w.*, 
//              p.name AS product_name, p.price, p.color, p.size,
//              pi.path AS product_image
//       FROM wishlist_items w
//       JOIN product p ON w.product_id = p.product_id
//       LEFT JOIN product_images pi ON pi.product_id = p.product_id
//       WHERE w.user_id = ?
//       GROUP BY w.wishlist_item_id
//     `, [userId]);

//     res.json(items);
//   } catch (err) {
//     console.error("Get user wishlist error:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };

// // Get single wishlist item
// exports.getWishlistItemById = async (req, res) => {
//   const userId = req.user.userId;
//   const itemId = req.params.id;
  
//   try {
//     const [rows] = await db.query(
//       `SELECT * FROM wishlist_items WHERE wishlist_item_id = ? AND user_id = ?`,
//       [itemId, userId]
//     );

//     if (rows.length === 0) {
//       return res.status(404).json({ error: "Item not found" });
//     }

//     res.json(rows[0]);
//   } catch (err) {
//     console.error("Get wishlist item error:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };

// Get user's wishlist
exports.getUserWishlist = async (req, res) => {
  const userId = req.user.userId;

  try {
    const [items] = await db.query(`
      SELECT w.*, 
             p.*,
             pi.path AS product_image
      FROM wishlist_items w
      JOIN product p ON w.product_id = p.product_id
      LEFT JOIN product_images pi ON pi.product_id = p.product_id
      WHERE w.user_id = ?
      GROUP BY w.wishlist_item_id
    `, [userId]);

    res.json(items);
  } catch (err) {
    console.error("Get user wishlist error:", err);
    res.status(500).json({ error: "Server error" });
  }
};


// Get single wishlist item
exports.getWishlistItemById = async (req, res) => {
  const userId = req.user.userId;
  const itemId = req.params.id;

  try {
    const [rows] = await db.query(`
      SELECT w.*, 
             p.*, 
             pi.path AS product_image
      FROM wishlist_items w
      JOIN product p ON w.product_id = p.product_id
      LEFT JOIN product_images pi ON pi.product_id = p.product_id
      WHERE w.wishlist_item_id = ? AND w.user_id = ?
    `, [itemId, userId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Item not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Get wishlist item error:", err);
    res.status(500).json({ error: "Server error" });
  }
};


// Remove from wishlist
exports.removeFromWishlist = async (req, res) => {
  const userId = req.user.userId;
  const itemId = req.params.id;

  try {
    const [result] = await db.query(
      `DELETE FROM wishlist_items WHERE wishlist_item_id = ? AND user_id = ?`,
      [itemId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Item not found" });
    }

    res.json({ message: "Removed from wishlist" });
  } catch (err) {
    console.error("Remove from wishlist error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Admin - Get all wishlists with user & product details
exports.getAllWishlistsWithDetails = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT w.*, 
             u.user_id, u.email, u.phone,
             p.name AS product_name, p.brand, p.price, p.size,
             pi.path AS product_image
      FROM wishlist_items w
      JOIN user u ON w.user_id = u.user_id
      JOIN product p ON w.product_id = p.product_id
      LEFT JOIN product_images pi ON pi.product_id = p.product_id
      GROUP BY w.wishlist_item_id
    `);

    res.json(rows);
  } catch (err) {
    console.error("Admin get all wishlists error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Admin - Get wishlist by specific user ID
exports.getWishlistByUserId = async (req, res) => {
  const userId = req.params.id;

  try {
    const [items] = await db.query(`
      SELECT w.*, 
             p.name AS product_name, p.brand, p.price, p.size,
             pi.path AS product_image
      FROM wishlist_items w
      JOIN product p ON w.product_id = p.product_id
      LEFT JOIN product_images pi ON pi.product_id = p.product_id
      WHERE w.user_id = ?
      GROUP BY w.wishlist_item_id
    `, [userId]);

    res.json(items);
  } catch (err) {
    console.error("Admin get user wishlist error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getUserItemsCount = async (req, res) => {
  const userId = req.user?.userId;

  console.log("req.user:", req.user);
  console.log("User ID from request:", userId);

  if (!userId) {
    return res.status(400).json({ error: "User ID is missing" });
  }

  try {
    const [rows] = await db.query(`
      SELECT 
        (SELECT COUNT(*) FROM wishlist_items WHERE user_id = ?) AS wishlist_count,
        (SELECT COUNT(*) FROM cart_items WHERE user_id = ?) AS cart_count
    `, [userId, userId]);

    const result = rows[0];
    console.log("Result from DB:", result);

    res.json({
      wishlist_count: result.wishlist_count,
      cart_count: result.cart_count
    });

  } catch (err) {
    console.error("Get user items count error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

