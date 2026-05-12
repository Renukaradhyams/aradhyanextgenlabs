const express = require('express');
const { 
  getAllPatients, 
  getPatientById,
  updatePatient,
  deletePatient,
  registerPatient,
  getMedicalHistory,
  addMedicalHistory,
  updateMedicalHistory,
  deleteMedicalHistory,
  getAllAppointments, 
  updateAppointmentStatus,
  rescheduleAppointment,
  getDentalChart,
  updateDentalChart,
  getPatientFullHistory,
  getDashboardStats,
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getAllReceptionists,
  getAllCredentials,
  upsertCredentials,
  deleteCredentials,
  getUsersForCredentials,
  getLowStockMedicines,
  getAppointmentTrends
} = require('../controllers/adminController');

const router = express.Router();

// Dashboard
router.get('/dashboard-stats', getDashboardStats);
router.get('/low-stock', getLowStockMedicines);
router.get('/appointment-trends', getAppointmentTrends);

// Patients
router.get('/patients', getAllPatients);
router.post('/patients', registerPatient);
router.get('/patients/:id', getPatientById);
router.patch('/patients/:id', updatePatient);
router.delete('/patients/:id', deletePatient);

// Doctors
router.get('/doctors', getDoctors);
router.post('/doctors', createDoctor);
router.patch('/doctors/:id', updateDoctor);
router.delete('/doctors/:id', deleteDoctor);

// Receptionists
router.get('/receptionists', getAllReceptionists);

// Appointments
router.get('/appointments', getAllAppointments);
router.patch('/appointments/:id/status', updateAppointmentStatus);
router.patch('/appointments/:id/reschedule', rescheduleAppointment);

// Clinical
router.get('/patients/:patientId/dental-chart', getDentalChart);
router.post('/patients/:patientId/dental-chart', updateDentalChart);
router.get('/patients/:id/full-history', getPatientFullHistory);
router.get('/patients/:patientId/medical-history', getMedicalHistory);
router.post('/patients/:patientId/medical-history', addMedicalHistory);
router.patch('/medical-history/:id', updateMedicalHistory);
router.delete('/medical-history/:id', deleteMedicalHistory);

// Credentials Management
router.get('/credentials', getAllCredentials);
router.post('/credentials', upsertCredentials);
router.delete('/credentials/:id', deleteCredentials);
router.get('/credentials/users', getUsersForCredentials);

module.exports = router;
