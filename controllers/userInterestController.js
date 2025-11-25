const db = require("../config/db");

// Create (Add interests)
exports.addUserInterests = async (req, res) => {
  const { interests } = req.body; // array of interest_id
  const userId = req.user.userId; // from auth middleware

  if (!interests || !Array.isArray(interests)) {
    return res.status(400).json({ message: 'Invalid interests format' });
  }

  try {
    // Delete old interests if exist
    await db.query('DELETE FROM user_interests WHERE user_id = ?', [userId]);

    // Insert new interests
    const values = interests.map(interest => [userId, interest]);
    await db.query('INSERT INTO user_interests (user_id, interest_id) VALUES ?', [values]);

    res.status(200).json({ message: 'Interests saved successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Read - Get interests for logged-in user
exports.getUserInterests = async (req, res) => {
  const userId = req.user.userId;
  try {
    const [rows] = await db.query('SELECT interest_id FROM user_interests WHERE user_id = ?', [userId]);
    res.status(200).json({ interests: rows.map(r => r.interest_id) });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin - Get interests of specific user
exports.getUserInterestsByAdmin = async (req, res) => {
  const { userId } = req.params;
  try {
    const [rows] = await db.query('SELECT interest_id FROM user_interests WHERE user_id = ?', [userId]);
    res.status(200).json({ interests: rows.map(r => r.interest_id) });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin - Get all users with interests
exports.getAllUserInterests = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT u.user_id, u.email, ui.interest_id
      FROM user u
      LEFT JOIN user_interests ui ON u.user_id = ui.user_id
      ORDER BY u.user_id
    `);
    
    // Group by user_id
    const result = {};
    rows.forEach(row => {
      if (!result[row.user_id]) {
        result[row.user_id] = {
          email: row.email,
          interests: []
        };
      }
      if (row.interest_id) result[row.user_id].interests.push(row.interest_id);
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
