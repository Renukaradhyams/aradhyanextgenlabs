const express = require('express');
const publicRoutes = require('./publicRoutes');
const authRoutes = require('./authRoutes');
const patientRoutes = require('./patientRoutes');
const staffRoutes = require('./staffRoutes');
const pharmacistRoutes = require('./pharmacistRoutes');
const doctorPortalRoutes = require('./doctorPortalRoutes');
const notificationRoutes = require('./notificationRoutes');
const clinicRoutes = require('./clinicRoutes');
const superAdminRoutes = require('./superAdminRoutes');
const { pool } = require('../config/db');

const apiRouter = express.Router();

// ─── Health & DB Verify ────────────────────────────────────────────────────
apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'Aradhya NextGen Labs API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    env: process.env.NODE_ENV || 'production',
  });
});

apiRouter.get('/db-verify', async (_req, res) => {
  try {
    const [tables] = await pool.query('SHOW TABLES');
    const [clinics] = await pool.query('SELECT id, name FROM clinics');
    const [doctorsCount] = await pool.query('SELECT COUNT(*) as count FROM doctors');
    const [appointmentsCount] = await pool.query('SELECT COUNT(*) as count FROM appointments');
    res.json({
      success: true,
      database: 'connected',
      tables: tables.map((t) => Object.values(t)[0]),
      clinics: clinics.map((c) => `${c.id}: ${c.name}`),
      counts: { doctors: doctorsCount[0].count, appointments: appointmentsCount[0].count },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Database verification failed', error: error.message });
  }
});

// ─── Clinic-ID Middleware ──────────────────────────────────────────────────
// Extracts clinic_id from: 1) X-Clinic-ID header, 2) query param ?clinicId
// Defaults to 'gouravi' for backward compatibility with existing deployments.
apiRouter.use((req, _res, next) => {
  req.clinicId =
    req.headers['x-clinic-id'] ||
    req.query.clinicId ||
    'gouravi';
  next();
});

// ─── Platform & Clinic Routes (no auth required) ───────────────────────────
apiRouter.use(clinicRoutes);
apiRouter.use(superAdminRoutes);

// ─── Prescription Seed (utility) ──────────────────────────────────────────
apiRouter.post('/admin/seed-prescriptions', async (req, res) => {
  const clinicId = req.clinicId;
  try {
    const [patients] = await pool.query('SELECT id, name FROM patients WHERE clinic_id = ? LIMIT 5', [clinicId]);
    const [doctors] = await pool.query('SELECT id, name FROM doctors WHERE clinic_id = ? LIMIT 2', [clinicId]);

    if (!patients.length || !doctors.length) {
      return res.json({ success: false, message: 'No patients or doctors found to seed prescriptions for.' });
    }

    const sampleMeds = [
      [{ name: 'Amoxicillin 500mg', dosage: '1 tablet 3x daily', duration: '5 days', quantity: 15, price: 8 }],
      [{ name: 'Ibuprofen 400mg', dosage: '1 tablet after meals', duration: '3 days', quantity: 9, price: 5 }],
    ];

    const statuses = ['Pending', 'Dispensed'];
    const now = new Date();
    let seeded = 0;

    for (let idx = 0; idx < sampleMeds.length; idx++) {
      const meds = sampleMeds[idx];
      const patient = patients[idx % patients.length];
      const doctor = doctors[idx % doctors.length];
      const date = new Date(now);
      date.setDate(date.getDate() - idx * 3);
      const dateStr = date.toISOString().split('T')[0];
      const totalAmount = meds.reduce((sum, m) => sum + m.quantity * m.price, 0);

      await pool.query(
        `INSERT IGNORE INTO prescriptions (id, clinic_id, patientId, patientName, doctorId, doctorName, date, medicines, totalAmount, status, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`rx-seed-${clinicId}-${idx + 1}`, clinicId, patient.id, patient.name,
         doctor.id, doctor.name, dateStr, JSON.stringify(meds), totalAmount,
         statuses[idx], `Seeded prescription - ${meds.map((m) => m.name).join(', ')}`]
      );
      seeded++;
    }
    return res.json({ success: true, message: `Seeded ${seeded} prescriptions for clinic: ${clinicId}` });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Authenticated Routes (clinic-scoped via middleware) ──────────────────
apiRouter.use(publicRoutes);
apiRouter.use(authRoutes);
apiRouter.use('/admin', patientRoutes);
apiRouter.use('/staff', staffRoutes);
apiRouter.use('/pharmacist', pharmacistRoutes);
apiRouter.use('/doctor', doctorPortalRoutes);
apiRouter.use('/notifications', notificationRoutes);

// ─── 404 fallback ─────────────────────────────────────────────────────────
apiRouter.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

module.exports = apiRouter;
