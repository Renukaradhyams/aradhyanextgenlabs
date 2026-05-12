const express = require('express');
const {
  createAppointment,
  trackAppointment,
} = require('../controllers/appointmentsController');
const {
  getDoctors,
  getAvailableSlots,
} = require('../controllers/publicController');

const router = express.Router();

router.get('/doctors', getDoctors);
router.get('/available-slots', getAvailableSlots);
router.post('/appointments', createAppointment);
router.get('/appointments/track/:id', trackAppointment);

module.exports = router;
