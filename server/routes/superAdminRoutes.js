const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const router = express.Router();

const verifySuperAdmin = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  try {
    const decoded = jwt.verify(auth.slice(7), process.env.JWT_SECRET || 'secret');
    if (decoded.role !== 'super_admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Super Admin access required' });
    }
    req.superAdmin = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// POST /api/super-admin/login
router.post('/super-admin/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required' });
  }
  try {
    const [rows] = await pool.query(
      'SELECT * FROM super_admins WHERE email = ? LIMIT 1', [email]
    );
    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }
    const admin = rows[0];
    const ok = await bcrypt.compare(password, admin.password);
    if (!ok) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: 'super_admin' },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '12h' }
    );
    return res.json({ success: true, token, superAdmin: { id: admin.id, name: admin.name, email: admin.email } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/super-admin/analytics — platform-wide + per-clinic stats
router.get('/super-admin/analytics', verifySuperAdmin, async (_req, res) => {
  try {
    const [[{ totalPatients }]] = await pool.query('SELECT COUNT(*) AS totalPatients FROM patients');
    const [[{ totalAppointments }]] = await pool.query('SELECT COUNT(*) AS totalAppointments FROM appointments');
    const [[{ todayAppointments }]] = await pool.query(
      "SELECT COUNT(*) AS todayAppointments FROM appointments WHERE date = CURDATE()"
    );
    const [[{ totalDoctors }]] = await pool.query('SELECT COUNT(*) AS totalDoctors FROM doctors');
    const [clinics] = await pool.query('SELECT id, name, short_name FROM clinics WHERE is_active = 1');

    const perClinic = [];
    for (const clinic of clinics) {
      const [[{ patients }]] = await pool.query(
        'SELECT COUNT(*) AS patients FROM patients WHERE clinic_id = ?', [clinic.id]
      );
      const [[{ appointments }]] = await pool.query(
        'SELECT COUNT(*) AS appointments FROM appointments WHERE clinic_id = ?', [clinic.id]
      );
      const [[{ todayApts }]] = await pool.query(
        "SELECT COUNT(*) AS todayApts FROM appointments WHERE clinic_id = ? AND date = CURDATE()", [clinic.id]
      );
      const [[{ doctors }]] = await pool.query(
        'SELECT COUNT(*) AS doctors FROM doctors WHERE clinic_id = ?', [clinic.id]
      );
      perClinic.push({
        clinicId: clinic.id,
        clinicName: clinic.name,
        shortName: clinic.short_name,
        patients,
        appointments,
        todayAppointments: todayApts,
        doctors,
      });
    }

    return res.json({
      success: true,
      data: {
        platform: { totalPatients, totalAppointments, todayAppointments, totalDoctors, totalClinics: clinics.length },
        clinics: perClinic,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/super-admin/clinics — manage all clinics
router.get('/super-admin/clinics', verifySuperAdmin, async (_req, res) => {
  try {
    const [clinics] = await pool.query('SELECT * FROM clinics ORDER BY name ASC');
    return res.json({ success: true, data: clinics });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/super-admin/clinics — add a new clinic
router.post('/super-admin/clinics', verifySuperAdmin, async (req, res) => {
  const { id, name, short_name, tagline, address, city, phone, email, working_hours, established, logo_letter, primary_color, accent_color } = req.body;
  if (!id || !name || !short_name) {
    return res.status(400).json({ success: false, message: 'id, name, short_name are required' });
  }
  try {
    await pool.query(
      `INSERT INTO clinics (id, name, short_name, tagline, address, city, phone, email, working_hours, established, logo_letter, primary_color, accent_color)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, short_name, tagline||'', address||'', city||'', phone||'', email||'',
       working_hours||'', established||'', logo_letter||id[0].toUpperCase(),
       primary_color||'hsl(173, 80%, 36%)', accent_color||'hsl(45, 90%, 55%)']
    );
    // Seed sequence for new clinic
    await pool.query(
      `INSERT IGNORE INTO sequences (clinic_id, name, current_value) VALUES (?, 'appointment_id', 3100)`,
      [id]
    );
    return res.status(201).json({ success: true, message: `Clinic '${name}' created` });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/super-admin/clinics/:id/toggle — activate/deactivate
router.patch('/super-admin/clinics/:id/toggle', verifySuperAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('UPDATE clinics SET is_active = 1 - is_active WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Clinic status toggled' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
