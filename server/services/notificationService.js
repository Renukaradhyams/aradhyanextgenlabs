const { pool } = require('../config/db');

/**
 * Centralized service for creating system notifications.
 */
const notificationService = {
  /**
   * Create a new notification in the database.
   * @param {Object} params
   * @param {string} params.type - 'info', 'success', 'warning', 'error'
   * @param {string} params.title - Notification title
   * @param {string} params.message - Notification message body
   * @param {string} params.fromUser - Source user name or 'System'
   * @param {string} [params.toUser='all'] - Specific target user ID or 'all'
   * @param {string} [params.targetRole='all'] - Target role (admin, doctor, staff, pharmacist) or 'all'
   * @param {string} [params.priority='normal'] - 'normal', 'urgent', 'emergency'
   */
  async create({ type, title, message, fromUser, toUser = 'all', targetRole = 'all', priority = 'normal' }) {
    try {
      await pool.query(
        `INSERT INTO notifications (type, title, message, fromUser, toUser, targetRole, priority) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [type || 'info', title, message, fromUser || 'System', toUser, targetRole, priority]
      );
      return { success: true };
    } catch (error) {
      console.error('notificationService.error:', error.message);
      return { success: false, error: error.message };
    }
  },

  async markAllAsRead(userId, role) {
    try {
      await pool.query(
        `UPDATE notifications 
         SET isRead = 1 
         WHERE (toUser = ? OR toUser = 'all') 
         AND (targetRole = ? OR targetRole = 'all')`,
        [userId, role]
      );
      return { success: true };
    } catch (error) {
      console.error('notificationService.markAllRead.error:', error.message);
      return { success: false, error: error.message };
    }
  }
};

module.exports = notificationService;
