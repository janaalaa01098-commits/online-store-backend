const db = require('../config/db');

// Utility to remove Arabic diacritics
const normalizeArabic = (text) => {
  if (!text) return '';
  return text
    .replace(/[\u064B-\u065F]/g, '') // Remove Tashkeel
    .replace(/[\u0621-\u064A]/g, (c) => ({
      'أ': 'ا', 'إ': 'ا', 'آ': 'ا',
      'ى': 'ي', 'ئ': 'ي', 'ؤ': 'و',
    }[c] || c));
};


// Search for users based on various fields
const searchUser = async (req, res) => {
  const { query } = req.query;

  if (!query || query.trim() === '') {
    return res.status(400).json({ error: 'Query is required' });
  }

  try {
    const [results] = await db.query(
      `
      SELECT 
        p.product_id,
        p.name AS product_name,
        p.brand,
        p.model,
        p.color,
        p.price,
        p.size,
        p.type,
        p.description,
        p.status,
        c.name_en AS category_name_en,
        c.name_ar AS category_name_ar,
        pi.path AS image_path
      FROM product p
      LEFT JOIN categories c ON p.categories_id = c.categories_id
      LEFT JOIN product_images pi ON p.product_id = pi.product_id
      WHERE 
        p.name LIKE ? OR
        p.brand LIKE ? OR
        p.model LIKE ? OR
        p.color LIKE ? OR
        p.description LIKE ? OR
        p.type LIKE ? OR
        c.name_en LIKE ? OR
        c.name_ar LIKE ?
      GROUP BY p.product_id
      LIMIT 10
      `,
      Array(8).fill(`%${query}%`)
    );

    res.json(results);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};







const searchAllTest = async (req, res) => {
  const { query } = req.query;

  if (!query || query.trim() === '') {
    return res.status(400).json({ error: 'Query is required' });
  }

  const keyword = `%${query}%`;

  try {
    const [
      [products],
      [categories],
      [users],
      [profiles],
      [addresses],
      [orders],
      [reviews]
    ] = await Promise.all([
      db.query(`
        SELECT p.*, pi.path AS image_path, c.name_ar AS category_ar, c.name_en AS category_en
        FROM product p
        LEFT JOIN categories c ON p.categories_id = c.categories_id
        LEFT JOIN product_images pi ON pi.product_id = p.product_id
        WHERE 
          p.name LIKE ? OR
          p.brand LIKE ? OR
          p.model LIKE ? OR
          p.color LIKE ? OR
          p.type LIKE ? OR
          p.description LIKE ? OR
          c.name_ar LIKE ? OR
          c.name_en LIKE ?
        GROUP BY p.product_id
        LIMIT 10
      `, Array(8).fill(keyword)),

      db.query(`
        SELECT * FROM categories 
        WHERE name_ar LIKE ? OR name_en LIKE ?
        LIMIT 10
      `, [keyword, keyword]),

      db.query(`
        SELECT * FROM user 
        WHERE email LIKE ? OR phone LIKE ?
        LIMIT 10
      `, [keyword, keyword]),

      db.query(`
        SELECT * FROM profile 
        WHERE first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR phone LIKE ?
        LIMIT 10
      `, Array(4).fill(keyword)),

      db.query(`
        SELECT * FROM address 
        WHERE name_address LIKE ? OR address1 LIKE ? OR address2 LIKE ? OR street_address LIKE ? OR postal_code LIKE ?
        LIMIT 10
      `, Array(5).fill(keyword)),

      db.query(`
        SELECT * FROM orders 
        WHERE status LIKE ?
        LIMIT 10
      `, [keyword]),

      db.query(`
        SELECT r.*, p.name AS product_name 
        FROM reviews r
        LEFT JOIN product p ON r.product_id = p.product_id
        WHERE r.comment LIKE ? OR p.name LIKE ?
        LIMIT 10
      `, [keyword, keyword])
    ]);

    res.json({
      products,
      categories,
      users,
      profiles,
      addresses,
      orders,
      reviews
    });

  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};





const searchAll = async (req, res) => {
  let { query, page = 1, limit = 10, sortBy = 'create_at', sortOrder = 'desc' } = req.query;
  if (!query || query.trim() === '') {
    return res.status(400).json({ error: 'Query is required' });
  }

  page = parseInt(page);
  limit = parseInt(limit);
  const offset = (page - 1) * limit;

  const normalizedQuery = `%${normalizeArabic(query)}%`;
  const orderBy = ['asc', 'desc'].includes(sortOrder.toLowerCase()) ? sortOrder : 'desc';

  try {
    const [
      [products],
      [categories],
      [users],
      [profiles],
      [addresses],
      [orders],
      [reviews]
    ] = await Promise.all([
      db.query(`
        SELECT p.*, pi.path AS image_path, c.name_ar AS category_ar, c.name_en AS category_en
        FROM product p
        LEFT JOIN categories c ON p.categories_id = c.categories_id
        LEFT JOIN product_images pi ON pi.product_id = p.product_id
        WHERE 
          REPLACE(p.name, 'أ','ا') LIKE ? OR
          REPLACE(p.brand, 'أ','ا') LIKE ? OR
          REPLACE(p.model, 'أ','ا') LIKE ? OR
          REPLACE(p.color, 'أ','ا') LIKE ? OR
          REPLACE(p.type, 'أ','ا') LIKE ? OR
          REPLACE(p.description, 'أ','ا') LIKE ? OR
          REPLACE(c.name_ar, 'أ','ا') LIKE ? OR
          REPLACE(c.name_en, 'أ','ا') LIKE ?
        GROUP BY p.product_id
        ORDER BY p.${sortBy} ${orderBy}
        LIMIT ? OFFSET ?
      `, [...Array(8).fill(normalizedQuery), limit, offset]),

      db.query(`
        SELECT * FROM categories 
        WHERE REPLACE(name_ar, 'أ','ا') LIKE ? OR REPLACE(name_en, 'أ','ا') LIKE ?
        ORDER BY ${sortBy} ${orderBy}
        LIMIT ? OFFSET ?
      `, [normalizedQuery, normalizedQuery, limit, offset]),

      db.query(`
        SELECT * FROM user 
        WHERE email LIKE ? OR phone LIKE ?
        ORDER BY ${sortBy} ${orderBy}
        LIMIT ? OFFSET ?
      `, [normalizedQuery, normalizedQuery, limit, offset]),

      db.query(`
        SELECT * FROM profile 
        WHERE REPLACE(first_name, 'أ','ا') LIKE ? OR REPLACE(last_name, 'أ','ا') LIKE ? OR email LIKE ? OR phone LIKE ?
        ORDER BY ${sortBy} ${orderBy}
        LIMIT ? OFFSET ?
      `, [...Array(4).fill(normalizedQuery), limit, offset]),

      db.query(`
        SELECT * FROM address 
        WHERE REPLACE(name_address, 'أ','ا') LIKE ? OR address1 LIKE ? OR address2 LIKE ? OR street_address LIKE ? OR postal_code LIKE ?
        ORDER BY ${sortBy} ${orderBy}
        LIMIT ? OFFSET ?
      `, [...Array(5).fill(normalizedQuery), limit, offset]),

      db.query(`
        SELECT * FROM orders 
        WHERE status LIKE ?
        ORDER BY ${sortBy} ${orderBy}
        LIMIT ? OFFSET ?
      `, [normalizedQuery, limit, offset]),

      db.query(`
        SELECT r.*, p.name AS product_name 
        FROM reviews r
        LEFT JOIN product p ON r.product_id = p.product_id
        WHERE REPLACE(r.comment, 'أ','ا') LIKE ? OR REPLACE(p.name, 'أ','ا') LIKE ?
        ORDER BY r.${sortBy} ${orderBy}
        LIMIT ? OFFSET ?
      `, [normalizedQuery, normalizedQuery, limit, offset])
    ]);

    res.json({
      page,
      limit,
      sortBy,
      sortOrder,
      data: {
        products,
        categories,
        users,
        profiles,
        addresses,
        orders,
        reviews
      }
    });

  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};




/****************************************************************************************************************************************************/


const searchProducts = async (req, res) => {
  const { query = '', page = 1, limit = 10, sortBy = 'p.name', order = 'ASC' } = req.query;
  const offset = (page - 1) * limit;

  try {
    const [results] = await db.query(
      `
      SELECT p.*, c.name_ar AS category_name_ar, c.name_en AS category_name_en, pi.path AS image_path
      FROM product p
      LEFT JOIN categories c ON p.categories_id = c.categories_id
      LEFT JOIN product_images pi ON p.product_id = pi.product_id
      WHERE
        p.name LIKE ? OR p.brand LIKE ? OR p.model LIKE ? OR p.color LIKE ? OR
        p.type LIKE ? OR p.description LIKE ? OR c.name_ar LIKE ? OR c.name_en LIKE ?
      GROUP BY p.product_id
      ORDER BY ${db.escapeId(sortBy)} ${order === 'DESC' ? 'DESC' : 'ASC'}
      LIMIT ? OFFSET ?
      `,
      Array(8).fill(`%${normalizeArabic(query)}%`).concat([+limit, +offset])
    );

    res.json(results);
  } catch (err) {
    console.error('Product Search Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};



const searchCategories = async (req, res) => {
  const { query = '', page = 1, limit = 10, sortBy = 'name_en', order = 'ASC' } = req.query;
  const offset = (page - 1) * limit;

  try {
    const [results] = await db.query(
      `
      SELECT * FROM categories
      WHERE name_ar LIKE ? OR name_en LIKE ?
      ORDER BY ${db.escapeId(sortBy)} ${order === 'DESC' ? 'DESC' : 'ASC'}
      LIMIT ? OFFSET ?
      `,
      [`%${normalizeArabic(query)}%`, `%${normalizeArabic(query)}%`, +limit, +offset]
    );

    res.json(results);
  } catch (err) {
    console.error('Category Search Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};



const searchUsers = async (req, res) => {
  const { query = '', page = 1, limit = 10, sortBy = 'email', order = 'ASC' } = req.query;
  const offset = (page - 1) * limit;

  try {
    const [results] = await db.query(
      `
      SELECT * FROM user
      WHERE email LIKE ? OR phone LIKE ?
      ORDER BY ${db.escapeId(sortBy)} ${order === 'DESC' ? 'DESC' : 'ASC'}
      LIMIT ? OFFSET ?
      `,
      [`%${normalizeArabic(query)}%`, `%${normalizeArabic(query)}%`, +limit, +offset]
    );

    res.json(results);
  } catch (err) {
    console.error('User Search Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};



const searchProfiles = async (req, res) => {
  const { query = '', page = 1, limit = 10, sortBy = 'first_name', order = 'ASC' } = req.query;
  const offset = (page - 1) * limit;

  try {
    const [results] = await db.query(
      `
      SELECT * FROM profile
      WHERE first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR phone LIKE ?
      ORDER BY ${db.escapeId(sortBy)} ${order === 'DESC' ? 'DESC' : 'ASC'}
      LIMIT ? OFFSET ?
      `,
      Array(4).fill(`%${normalizeArabic(query)}%`).concat([+limit, +offset])
    );

    res.json(results);
  } catch (err) {
    console.error('Profile Search Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};



const searchAddresses = async (req, res) => {
  const { query = '', page = 1, limit = 10, sortBy = 'name_address', order = 'ASC' } = req.query;
  const offset = (page - 1) * limit;

  try {
    const [results] = await db.query(
      `
      SELECT * FROM address
      WHERE name_address LIKE ? OR address1 LIKE ? OR address2 LIKE ? OR street_address LIKE ? OR postal_code LIKE ?
      ORDER BY ${db.escapeId(sortBy)} ${order === 'DESC' ? 'DESC' : 'ASC'}
      LIMIT ? OFFSET ?
      `,
      Array(5).fill(`%${normalizeArabic(query)}%`).concat([+limit, +offset])
    );

    res.json(results);
  } catch (err) {
    console.error('Address Search Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};


const searchOrders = async (req, res) => {
  const { query = '', page = 1, limit = 10, sortBy = 'create_at', order = 'DESC' } = req.query;
  const offset = (page - 1) * limit;

  try {
    const [results] = await db.query(
      `
      SELECT * FROM orders
      WHERE status LIKE ?
      ORDER BY ${db.escapeId(sortBy)} ${order === 'DESC' ? 'DESC' : 'ASC'}
      LIMIT ? OFFSET ?
      `,
      [`%${normalizeArabic(query)}%`, +limit, +offset]
    );

    res.json(results);
  } catch (err) {
    console.error('Order Search Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};


const searchReviews = async (req, res) => {
  const { query = '', page = 1, limit = 10, sortBy = 'create_at', order = 'DESC' } = req.query;
  const offset = (page - 1) * limit;

  try {
    const [results] = await db.query(
      `
      SELECT * FROM reviews
      WHERE comment LIKE ?
      ORDER BY ${db.escapeId(sortBy)} ${order === 'DESC' ? 'DESC' : 'ASC'}
      LIMIT ? OFFSET ?
      `,
      [`%${normalizeArabic(query)}%`, +limit, +offset]
    );

    res.json(results);
  } catch (err) {
    console.error('Review Search Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};




module.exports = {
    searchUser,
    searchAllTest,
    searchAll,
    searchCategories,
    searchProducts,
    searchUsers,
    searchProfiles,
    searchAddresses,
    searchOrders,
    searchReviews,
    searchProducts
};
