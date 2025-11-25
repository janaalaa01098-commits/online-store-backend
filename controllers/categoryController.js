const db = require("../config/db");

exports.createCategory = async (req, res) => {
  const { name_ar, name_en, parent_id } = req.body;

  try {
    const [result] = await db.query(`
      INSERT INTO categories (name_ar, name_en, parent_id, create_at)
      VALUES (?, ?, ?, NOW())
    `, [name_ar, name_en, parent_id || null]);

    res.status(201).json({ message: "Category created", id: result.insertId });
  } catch (err) {
    console.error("Create category error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateCategory = async (req, res) => {
  const id = req.params.id;
  const { name_ar, name_en, parent_id } = req.body;

  try {
    const [result] = await db.query(`
      UPDATE categories SET 
        name_ar = ?, 
        name_en = ?, 
        parent_id = ?, 
        updated_at = NOW()
      WHERE categories_id = ?
    `, [name_ar, name_en, parent_id || null, id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json({ message: "Category updated" });
  } catch (err) {
    console.error("Update category error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteCategory = async (req, res) => {
  const id = req.params.id;

  try {
    const [result] = await db.query(`
      DELETE FROM categories WHERE categories_id = ?
    `, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json({ message: "Category deleted" });
  } catch (err) {
    console.error("Delete category error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getAllCategories = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.*, COUNT(p.product_id) AS product_count, pc.name_en AS parent_name
      FROM categories c
      LEFT JOIN product p ON p.categories_id = c.categories_id
      LEFT JOIN categories pc ON pc.categories_id = c.parent_id
      GROUP BY c.categories_id
      ORDER BY c.categories_id;
    `);
    res.json(rows);
  } catch (err) {
    console.error("Get all categories error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getMainCategories = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM categories WHERE parent_id IS NULL");
    res.json(rows);
  } catch (err) {
    console.error("Get main categories error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getSubcategoriesByParent = async (req, res) => {
  const parentId = req.params.parentId;

  try {
    const [rows] = await db.query("SELECT * FROM categories WHERE parent_id = ?", [parentId]);
    res.json(rows);
  } catch (err) {
    console.error("Get subcategories error:", err);
    res.status(500).json({ error: "Server error" });
  }
};



exports.getCategoryById = async (req, res) => {
  const id = req.params.id;

  try {
    const [rows] = await db.query(`
      SELECT c.*, pc.name_en AS parent_name
      FROM categories c
      LEFT JOIN categories pc ON pc.categories_id = c.parent_id
      WHERE c.categories_id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Category not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Get category by ID error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
