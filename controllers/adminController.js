const db = require("../config/db");

// Get all user profiles (Admin only)
exports.getAllUserProfiles = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        u.user_id,
        u.email AS user_email,
        u.phone AS user_phone,
        p.first_name,
        p.last_name,
        p.gender,
        p.date_of_birth,
        p.email AS profile_email,
        p.phone,
        p.profile_picture,
        p.create_at AS profile_created_at
      FROM user u
      LEFT JOIN profile p ON u.user_id = p.user_id
    `);

    res.json(rows);
  } catch (err) {
    console.error("Error fetching user profiles:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get single user + profile by user_id
exports.getUserProfileById = async (req, res) => {
  const userId = req.params.id;

  try {
    const [rows] = await db.query(`
      SELECT 
        u.user_id,
        u.email AS user_email,
        u.phone AS user_phone,
        u.is_email_otp,
        u.is_phone_otp,
        u.is_id_verified,
        u.create_at AS user_created_at,
        u.updated_at AS user_updated_at,

        p.profile_id,
        p.first_name,
        p.last_name,
        p.gender,
        p.date_of_birth,
        p.email AS profile_email,
        p.phone AS profile_phone,
        p.profile_picture,
        p.create_at AS profile_created_at,
        p.updated_at AS profile_updated_at

      FROM user u
      LEFT JOIN profile p ON u.user_id = p.user_id
      WHERE u.user_id = ?
    `, [userId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Error fetching user by ID:", err);
    res.status(500).json({ error: "Server error" });
  }
};


// Fetch All Users' Full Data: orders / wishlist / cart / address / profile
exports.getAllUserDataWithRelations = async (req, res) => {
  try {
    const [users] =  await db.query(`
      SELECT 
        u.user_id,
        u.email AS user_email,
        u.phone AS user_phone,
        u.is_email_otp,
        u.is_phone_otp,
        u.is_id_verified,
        u.create_at AS user_created_at,
        u.updated_at AS user_updated_at,

        p.profile_id,
        p.first_name,
        p.last_name,
        p.gender,
        p.date_of_birth,
        p.email AS profile_email,
        p.phone AS profile_phone,
        p.profile_picture,
        p.create_at AS profile_created_at,
        p.updated_at AS profile_updated_at

      FROM user u
      LEFT JOIN profile p ON u.user_id = p.user_id
    `);

    const data = await Promise.all(
      users.map(async (user) => {
        const [orders] = await db.query(`SELECT * FROM orders WHERE user_id = ?`, [user.user_id]);

        const [wishlist] = await db.query(`
          SELECT w.*, p.name AS product_name, p.price, pi.path AS product_image
          FROM wishlist_items w
          JOIN product p ON w.product_id = p.product_id
          LEFT JOIN product_images pi ON pi.product_id = p.product_id
          WHERE w.user_id = ?
        `, [user.user_id]);

        const [cart] = await db.query(`
          SELECT c.*, p.name AS product_name, p.price, pi.path AS product_image
          FROM cart_items c
          JOIN product p ON c.product_id = p.product_id
          LEFT JOIN product_images pi ON pi.product_id = p.product_id
          WHERE c.user_id = ?
        `, [user.user_id]);

        const [address] = await db.query(`
          SELECT a.*, cc.name_en AS city_name_en, cc.name_ar AS city_name_ar
          FROM address a
          LEFT JOIN countries_cities cc ON a.countries_cities_id = cc.countries_cities_id
          WHERE a.user_id = ?
        `, [user.user_id]);

        const [reviews] = await db.query(`
          SELECT r.*, p.name AS product_name, p.price, pi.path AS product_image
          FROM reviews r
          JOIN product p ON r.product_id = p.product_id
          LEFT JOIN product_images pi ON pi.product_id = p.product_id
          WHERE r.user_id = ?
        `, [user.user_id]);

        return {
          user_id: user.user_id,
          user_email: user.user_email,
          user_phone: user.user_phone,
          is_email_otp: user.is_email_otp,
          is_phone_otp: user.is_phone_otp,
          is_id_verified: user.is_id_verified,
          user_created_at: user.user_created_at,
          user_updated_at: user.user_updated_at,
          profile_id: user.profile_id,
          first_name: user.first_name,
          last_name: user.last_name,
          gender: user.gender,
          date_of_birth: user.date_of_birth,
          profile_email: user.profile_email,
          profile_phone: user.profile_phone,
          profile_picture: user.profile_picture,
          profile_created_at: user.profile_created_at,
          profile_updated_at: user.profile_updated_at,
          orders,
          wishlist,
          cart,
          address,
          reviews
        };
      })
    );

    res.json(data);
  } catch (err) {
    console.error("Error fetching all users' data:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Fetch Single User's Full Data by ID
exports.getSingleUserDataWithRelations = async (req, res) => {
  const userId = req.params.id;

  try {
    const [users] = await db.query(`SELECT 
      u.user_id,
      u.email AS user_email,
      u.phone AS user_phone,
      u.is_email_otp,
      u.is_phone_otp,
      u.is_id_verified,
      u.create_at AS user_created_at,
      u.updated_at AS user_updated_at,

      p.profile_id,
      p.first_name,
      p.last_name,
      p.gender,
      p.date_of_birth,
      p.email AS profile_email,
      p.phone AS profile_phone,
      p.profile_picture,
      p.create_at AS profile_created_at,
      p.updated_at AS profile_updated_at

    FROM user u
    LEFT JOIN profile p ON u.user_id = p.user_id
    WHERE u.user_id = ?`, [userId]);
    if (users.length === 0) return res.status(404).json({ error: "User not found" });

    const user = users[0];

    const [orders] = await db.query(`SELECT * FROM orders WHERE user_id = ?`, [userId]);

    const [wishlist] = await db.query(`
      SELECT w.*, p.name AS product_name, p.price, pi.path AS product_image
      FROM wishlist_items w
      JOIN product p ON w.product_id = p.product_id
      LEFT JOIN product_images pi ON pi.product_id = p.product_id
      WHERE w.user_id = ?
    `, [userId]);

    const [cart] = await db.query(`
      SELECT c.*, p.name AS product_name, p.price, pi.path AS product_image
      FROM cart_items c
      JOIN product p ON c.product_id = p.product_id
      LEFT JOIN product_images pi ON pi.product_id = p.product_id
      WHERE c.user_id = ?
    `, [userId]);

    const [address] = await db.query(`
      SELECT a.*, cc.name_en AS city_name_en, cc.name_ar AS city_name_ar
      FROM address a
      LEFT JOIN countries_cities cc ON a.countries_cities_id = cc.countries_cities_id
      WHERE a.user_id = ?
    `, [userId]);

    const [reviews] = await db.query(`
      SELECT r.*, p.name AS product_name, p.price, pi.path AS product_image
      FROM reviews r
      JOIN product p ON r.product_id = p.product_id
      LEFT JOIN product_images pi ON pi.product_id = p.product_id
      WHERE r.user_id = ?
    `, [userId]);
    

    res.json({
      user_id: user.user_id,
      user_email: user.user_email,
      user_phone: user.user_phone,
      is_email_otp: user.is_email_otp,
      is_phone_otp: user.is_phone_otp,
      is_id_verified: user.is_id_verified,
      user_created_at: user.user_created_at,
      user_updated_at: user.user_updated_at,
      profile_id: user.profile_id,
      first_name: user.first_name,
      last_name: user.last_name,
      gender: user.gender,
      date_of_birth: user.date_of_birth,
      profile_email: user.profile_email,
      profile_phone: user.profile_phone,
      profile_picture: user.profile_picture,
      profile_created_at: user.profile_created_at,
      profile_updated_at: user.profile_updated_at,
      orders,
      wishlist,
      cart,
      address,
      reviews
    });
  } catch (err) {
    console.error("Error fetching user data by ID:", err);
    res.status(500).json({ error: "Server error" });
  }
};


exports.getAllUsersAddresses = async (req, res) => {
  try {
    // Step 1: هات كل المستخدمين
    const [users] = await db.query(`
      SELECT user_id, email, phone FROM user
    `);

    // Step 2: هات كل العناوين ومعاها بيانات المدينة
    const [addresses] = await db.query(`
      SELECT 
        a.*, 
        cc.name_en AS city_name_en, 
        cc.name_ar AS city_name_ar
      FROM address a
      LEFT JOIN countries_cities cc ON a.countries_cities_id = cc.countries_cities_id
    `);

    // Step 3: ربط المستخدمين بالعناوين
    const result = users.map(user => {
      const userAddresses = addresses.filter(addr => addr.user_id === user.user_id);
      return {
        ...user,
        addresses: userAddresses
      };
    });

    res.status(200).json(result);
  } catch (err) {
    console.error("Error fetching all user addresses:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get user data by ID
exports.getUserAddressesById = async (req, res) => {
  const userId = req.params.id;

  try {
    const [userRows] = await db.query(`
      SELECT user_id, email, phone, create_at 
      FROM user 
      WHERE user_id = ?
    `, [userId]);

    if (userRows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const [addresses] = await db.query(`
      SELECT * FROM address WHERE user_id = ?
    `, [userId]);

    res.json({
      ...userRows[0],
      addresses
    });
  } catch (err) {
    console.error("Error fetching user by ID:", err);
    res.status(500).json({ error: "Server error" });
  }
};