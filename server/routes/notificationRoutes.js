const express = require('express');
const { getNotifications, createNotification, markAsRead, markAllRead, deleteNotification } = require('../controllers/notificationController');

const router = express.Router();

router.get('/:userId/:role', getNotifications);
router.post('/', createNotification);
router.patch('/:id/read', markAsRead);
router.patch('/mark-all-read/:userId/:role', markAllRead);
router.delete('/:id', deleteNotification);

module.exports = router;
