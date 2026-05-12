const express = require('express');
const { getDoctors, getAvailableSlots } = require('../controllers/doctorsController');

const router = express.Router();

router.get('/doctors', getDoctors);
router.get('/available-slots', getAvailableSlots);

module.exports = router;
