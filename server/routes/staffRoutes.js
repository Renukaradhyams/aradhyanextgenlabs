const express = require('express');
const { getStaffDashboardStats, getLiveQueue } = require('../controllers/staffController');
const { getAllPatients, getAllAppointments, updateAppointmentStatus } = require('../controllers/adminController');

const router = express.Router();

router.get('/dashboard-stats', getStaffDashboardStats);
router.get('/live-queue', getLiveQueue);
router.get('/patients', getAllPatients);
router.get('/appointments', getAllAppointments);
router.patch('/appointments/:id/status', updateAppointmentStatus);

module.exports = router;
