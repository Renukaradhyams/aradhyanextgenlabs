const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

/**
 * Multi-clinic login using the user_credentials table.
 * clinic_id is taken from the X-Clinic-ID header (via req.clinicId middleware).
 */
const login = async (req, res) => {
  const { email, password, role } = req.body;
  const clinicId = req.clinicId || 'gouravi';

  if (!email || !password || !role) {
    return res.status(400).json({ success: false, message: 'Email, password, and role are required' });
  }

  try {
    const lookupRole = role.toLowerCase() === 'staff' ? 'staff' : role.toLowerCase();

    // Look up credentials scoped to clinic
    const [rows] = await pool.query(
      'SELECT * FROM user_credentials WHERE username = ? AND role = ? AND clinic_id = ? LIMIT 1',
      [email, lookupRole, clinicId]
    );

    if (rows.length === 0) {
      // Check if credential exists in another clinic
      const [otherClinic] = await pool.query(
        'SELECT clinic_id, role FROM user_credentials WHERE username = ?',
        [email]
      );
      const hint = otherClinic.length > 0
        ? `Credentials found in: ${otherClinic.map((r) => `${r.clinic_id}(${r.role})`).join(', ')}`
        : `User not found: ${email}`;
      return res.status(400).json({ success: false, message: hint });
    }

    const cred = rows[0];
    const isMatch = await bcrypt.compare(password, cred.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    // Fetch full profile
    let profile = { id: cred.userId, name: cred.username, email: cred.username, clinic_id: clinicId };

    if (lookupRole === 'admin') {
      const [p] = await pool.query('SELECT * FROM admins WHERE id = ? AND clinic_id = ?', [cred.userId, clinicId]);
      if (p.length > 0) profile = { ...p[0], clinic_id: clinicId };
    } else if (lookupRole === 'doctor') {
      const [p] = await pool.query('SELECT * FROM doctors WHERE id = ? AND clinic_id = ?', [cred.userId, clinicId]);
      if (p.length > 0) profile = { ...p[0], clinic_id: clinicId };
    } else if (lookupRole === 'staff') {
      const [p] = await pool.query('SELECT * FROM receptionists WHERE id = ? AND clinic_id = ?', [cred.userId, clinicId]);
      if (p.length > 0) profile = { ...p[0], clinic_id: clinicId };
    } else if (lookupRole === 'pharmacist') {
      const [p] = await pool.query('SELECT * FROM pharmacists WHERE id = ? AND clinic_id = ?', [cred.userId, clinicId]);
      if (p.length > 0) profile = { ...p[0], clinic_id: clinicId };
    }

    const token = jwt.sign(
      { id: cred.userId, role: cred.role, username: cred.username, clinicId },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '24h' }
    );

    const roleKey = role === 'staff' ? 'staff' : role;
    return res.json({ success: true, token, clinicId, [roleKey]: profile });
  } catch (error) {
    console.error(`auth.error: ${role} login failed:`, error);
    return res.status(500).json({ success: false, message: `Internal login error: ${error.message}` });
  }
};

module.exports = { login };
