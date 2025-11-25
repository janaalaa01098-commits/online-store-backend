const db = require("../config/db");
require("dotenv").config();



exports.createAddress = async (req, res) => {
  const userId = req.user.userId;
  const {
    countries_cities_id,
    name_address,
    address1,
    address2,
    street_address,
    postal_code,
    type
  } = req.body;

  try {
    // Convert countries_cities_id to integer
    const cityId = parseInt(countries_cities_id, 10);
    
    if (isNaN(cityId)) {
      return res.status(400).json({ error: "Invalid countries_cities_id" });
    }

    const [result] = await db.query(`
      INSERT INTO address (user_id, countries_cities_id, name_address, address1, address2, street_address, postal_code, type, create_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `, [userId, cityId, name_address, address1, address2, street_address, postal_code, type]);

    res.status(201).json({ message: "Address created successfully", address_id: result.insertId });
  } catch (err) {
    console.error("Create address error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getAddresses = async (req, res) => {
  const userId = req.user.userId;

  try {
    const [addresses] = await db.query(`
      SELECT 
        a.*,
        c.name_en as city_name_en,
        c.name_ar as city_name_ar,
        country.name_en as country_name_en,
        country.name_ar as country_name_ar
      FROM address a
      LEFT JOIN countries_cities c ON a.countries_cities_id = c.countries_cities_id
      LEFT JOIN countries_cities country ON c.parent_id = country.countries_cities_id
      WHERE a.user_id = ?
      ORDER BY a.create_at DESC
    `, [userId]);

    // Format the response to include city and country names
    const formattedAddresses = addresses.map(address => ({
      ...address,
      city_name: address.city_name_en || address.city_name_ar,
      country_name: address.country_name_en || address.country_name_ar
    }));

    res.json(formattedAddresses);
  } catch (err) {
    console.error("Get addresses error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.getAddressById = async (req, res) => {
  const userId = req.user.userId;
  const addressId = req.params.id;

  try {
    const [rows] = await db.query(`
      SELECT 
        a.*,
        c.name_en as city_name_en,
        c.name_ar as city_name_ar,
        country.name_en as country_name_en,
        country.name_ar as country_name_ar
      FROM address a
      LEFT JOIN countries_cities c ON a.countries_cities_id = c.countries_cities_id
      LEFT JOIN countries_cities country ON c.parent_id = country.countries_cities_id
      WHERE a.address_id = ? AND a.user_id = ?
    `, [addressId, userId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Address not found" });
    }

    // Format the response to include city and country names
    const address = {
      ...rows[0],
      city_name: rows[0].city_name_en || rows[0].city_name_ar,
      country_name: rows[0].country_name_en || rows[0].country_name_ar
    };

    res.json(address);
  } catch (err) {
    console.error("Get address by ID error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateAddress = async (req, res) => {
  const userId = req.user.userId;
  const addressId = req.params.id;
  const {
    countries_cities_id,
    name_address,
    address1,
    address2,
    street_address,
    postal_code,
    type
  } = req.body;

  try {
    // Convert countries_cities_id to integer
    const cityId = parseInt(countries_cities_id, 10);
    
    if (isNaN(cityId)) {
      return res.status(400).json({ error: "Invalid countries_cities_id" });
    }

    const [result] = await db.query(`
      UPDATE address SET
        countries_cities_id = ?,
        name_address = ?,
        address1 = ?,
        address2 = ?,
        street_address = ?,
        postal_code = ?,
        type = ?,
        updated_at = NOW()
      WHERE address_id = ? AND user_id = ?
    `, [
      cityId,
      name_address,
      address1,
      address2,
      street_address,
      postal_code,
      type,
      addressId,
      userId
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Address not found or not authorized" });
    }

    res.json({ message: "Address updated successfully" });
  } catch (err) {
    console.error("Update address error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.deleteAddress = async (req, res) => {
  const userId = req.user.userId;
  const addressId = req.params.id;

  try {
    const [result] = await db.query(`
      DELETE FROM address WHERE address_id = ? AND user_id = ?
    `, [addressId, userId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Address not found or not authorized" });
    }

    res.json({ message: "Address deleted successfully" });
  } catch (err) {
    console.error("Delete address error:", err);
    res.status(500).json({ error: "Server error" });
  }
};