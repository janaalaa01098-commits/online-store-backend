const db = require('../config/db'); // Adjust based on your setup
const { sendEmailMessage, sendPhoneMessage } = require('../utils/sendCustomMessage');

exports.createMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const adminId = req.user?.adminId;

    console.log('Admin ID:', adminId);

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    if (!adminId) {
      return res.status(400).json({ error: "Invalid admin token" });
    }

    await db.query(
      'INSERT INTO template_messages (admin_id, message, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
      [adminId, message]
    );

    res.status(201).json({ message: 'Template message created successfully.' });
  } catch (err) {
    console.error('Error in createMessage:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.updateMessage = async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;
  const adminId = req.user?.adminId; // Extract adminId from authenticated user

  if (!adminId) {
    return res.status(401).json({ error: 'Unauthorized: Admin only' });
  }

  if (!message) {
    return res.status(400).json({ error: 'Message content is required' });
  }

  try {
    const [existing] = await db.query(
      'SELECT * FROM template_messages WHERE message_id = ?',
      [id]
    );

    if (!existing.length) {
      return res.status(404).json({ error: 'Message not found' });
    }

    await db.query(
      'UPDATE template_messages SET message = ?, updated_at = NOW() WHERE message_id = ?',
      [message, id]
    );

    res.json({ message: 'Template message updated successfully' });
  } catch (err) {
    console.error('Error in updateMessage:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};


exports.getAllMessages = async (req, res) => {
  const [messages] = await db.query('SELECT * FROM template_messages ORDER BY created_at DESC');
  res.json(messages);
};

exports.getMessageById = async (req, res) => {
  const { id } = req.params;
  const [rows] = await db.query('SELECT * FROM template_messages WHERE message_id = ?', [id]);

  if (!rows.length) return res.status(404).json({ error: 'Message not found' });
  res.json(rows[0]);
};


exports.deleteMessage = async (req, res) => {
  const { id } = req.params;
  const [deleteResult] = await db.query('DELETE FROM template_messages WHERE message_id = ?', [id]);
  if (deleteResult.affectedRows === 0) return res.status(404).json({ error: 'Message not found' });

  res.json({ message: 'Message deleted successfully.' });
};

exports.sendMessageToAllUsers = async (req, res) => {
  const { id } = req.params;

  const [msgRows] = await db.query('SELECT message FROM template_messages WHERE message_id = ?', [id]);
  if (!msgRows.length) return res.status(404).json({ error: 'Message not found' });

  const messageText = msgRows[0].message;

  const [users] = await db.query('SELECT email, phone FROM user');

  for (const user of users) {
    if (user.email) await sendEmailMessage(user.email, messageText);
    if (user.phone) await sendPhoneMessage(user.phone, messageText);
  }

  res.json({ message: 'Message sent to all users.' });
};
