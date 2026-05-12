const { pool } = require('../config/db');
const notificationService = require('../services/notificationService');

const getNotifications = async (req, res) => {
  const { userId, role } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT * FROM notifications 
       WHERE (toUser = ? OR toUser = 'all') 
       AND (targetRole = ? OR targetRole = 'all') 
       ORDER BY createdAt DESC LIMIT 50`,
      [userId, role]
    );
    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error('notifications.get.error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
};

const createNotification = async (req, res) => {
  const result = await notificationService.create(req.body);
  if (result.success) {
    return res.json({ success: true, message: 'Notification created' });
  } else {
    return res.status(500).json({ success: false, message: 'Failed to create notification' });
  }
};

const markAsRead = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('UPDATE notifications SET isRead = 1 WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update notification' });
  }
};

const deleteNotification = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM notifications WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Notification deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete notification' });
  }
};

const markAllRead = async (req, res) => {
  const { userId, role } = req.params;
  const result = await notificationService.markAllAsRead(userId, role);
  if (result.success) {
    return res.json({ success: true, message: 'All notifications marked as read' });
  } else {
    return res.status(500).json({ success: false, message: 'Failed to mark notifications as read' });
  }
};

module.exports = {
  getNotifications,
  createNotification,
  markAsRead,
  markAllRead,
  deleteNotification
};
