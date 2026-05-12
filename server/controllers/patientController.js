const { pool } = require('../config/db');

const getAllPatients = async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM patients ORDER BY createdAt DESC');
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('patients.error: Failed to fetch patients:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch patients' });
  }
};

module.exports = { getAllPatients };
