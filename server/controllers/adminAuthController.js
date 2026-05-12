const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, password FROM admins WHERE email = ? LIMIT 1',
      [email]
    );

    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Admin not found' });
    }

    const admin = rows[0];

    const validPassword = await bcrypt.compare(password, admin.password);
    if (!validPassword) {
      return res.status(400).json({ success: false, message: 'Invalid password' });
    }

    const jwtSecret = process.env.JWT_SECRET || 'smilecare-default-jwt-secret';
    const token = jwt.sign({ id: admin.id, email: admin.email }, jwtSecret, { expiresIn: '1d' });

    return res.json({
      success: true,
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error('auth.error: admin login failed:', error.message);
    return res.status(500).json({ success: false, message: 'Login failed' });
  }
};

module.exports = { loginAdmin };
