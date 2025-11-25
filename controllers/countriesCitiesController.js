const db = require("../config/db");

exports.createCountryOrCity = async (req, res) => {
  const { name_ar, name_en, parent_id } = req.body;

  try {
    const [result] = await db.query(`
      INSERT INTO countries_cities (name_ar, name_en, parent_id, create_at)
      VALUES (?, ?, ?, NOW())
    `, [name_ar, name_en, parent_id || null]);

    res.status(201).json({ message: "Location created", id: result.insertId });
  } catch (err) {
    console.error("Create error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateCountryOrCity = async (req, res) => {
  const id = req.params.id;
  const { name_ar, name_en, parent_id } = req.body;

  try {
    const [result] = await db.query(`
      UPDATE countries_cities SET name_ar = ?, name_en = ?, parent_id = ?, updated_at = NOW()
      WHERE countries_cities_id = ?
    `, [name_ar, name_en, parent_id || null, id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Location not found" });
    }

    res.json({ message: "Location updated" });
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteCountryOrCity = async (req, res) => {
  const id = req.params.id;

  try {
    const [result] = await db.query(`
      DELETE FROM countries_cities WHERE countries_cities_id = ?
    `, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Location not found" });
    }

    res.json({ message: "Location deleted" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM countries_cities");
    res.json(rows);
  } catch (err) {
    console.error("Get all error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getCountries = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM countries_cities WHERE parent_id IS NULL");
    res.json(rows);
  } catch (err) {
    console.error("Get countries error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getCitiesByCountry = async (req, res) => {
  const countryId = req.params.countryId;

  try {
    const [rows] = await db.query("SELECT * FROM countries_cities WHERE parent_id = ?", [countryId]);
    res.json(rows);
  } catch (err) {
    console.error("Get cities error:", err);
    res.status(500).json({ error: "Server error" });
  }
};


exports.getCountryOrCityById = async (req, res) => {
  const id = req.params.id;

  try {
    const [rows] = await db.query(`
      SELECT c.*, parent.name_en AS parent_name
      FROM countries_cities c
      LEFT JOIN countries_cities parent ON c.parent_id = parent.countries_cities_id
      WHERE c.countries_cities_id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Location not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Get location by ID error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getCities = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.*, parent.name_en AS country_name
      FROM countries_cities c
      LEFT JOIN countries_cities parent ON c.parent_id = parent.countries_cities_id
      WHERE c.parent_id IS NOT NULL
    `);
    res.json(rows);
  } catch (err) {
    console.error("Get cities error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
