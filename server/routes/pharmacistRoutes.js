const express = require('express');
const { 
  getMedicines, 
  createMedicine, 
  updateMedicine, 
  deleteMedicine, 
  getAllPrescriptions, 
  updatePrescriptionStatus 
} = require('../controllers/pharmacistController');

const router = express.Router();

router.get('/medicines', getMedicines);
router.post('/medicines', createMedicine);
router.patch('/medicines/:id', updateMedicine);
router.delete('/medicines/:id', deleteMedicine);

router.get('/prescriptions', getAllPrescriptions);
router.patch('/prescriptions/:id/status', updatePrescriptionStatus);

module.exports = router;
