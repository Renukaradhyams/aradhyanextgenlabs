const express = require('express');
const { getDoctorDashboardStats, createPrescription, getPatientFullHistory, getAllPatients } = require('../controllers/doctorsController');

const router = express.Router();

router.get('/dashboard-stats/:doctorId', getDoctorDashboardStats);
router.post('/prescription', createPrescription);
router.get('/patient/:id', getPatientFullHistory);
router.get('/patients', getAllPatients);

module.exports = router;
