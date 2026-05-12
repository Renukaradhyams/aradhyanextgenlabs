const express = require('express');
const { createAppointment, trackAppointment } = require('../controllers/appointmentsController');

const router = express.Router();

router.post('/appointments', createAppointment);
router.get('/appointments/track/:id', trackAppointment);

module.exports = router;
