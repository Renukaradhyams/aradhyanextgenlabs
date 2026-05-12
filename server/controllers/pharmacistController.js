const { pool } = require('../config/db');
const notificationService = require('../services/notificationService');

// Medicines (Inventory)
const getMedicines = async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM medicines ORDER BY name ASC');
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('pharma.error: Failed to fetch medicines:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch inventory' });
  }
};

const createMedicine = async (req, res) => {
  const { name, type, price, stock, expiry } = req.body;
  
  try {
    // Get max numeric ID from medicines (assuming format M01, M02...)
    const [[{ maxId }]] = await pool.query("SELECT MAX(CAST(SUBSTRING(id, 2) AS UNSIGNED)) as maxId FROM medicines WHERE id LIKE 'M%' OR id LIKE 'm%'");
    const nextNum = (maxId || 0) + 1;
    const id = `M${nextNum.toString().padStart(2, '0')}`;

    await pool.query(
      'INSERT INTO medicines (id, name, type, price, stock, expiry) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, type || 'Tablet', price || 0, stock || 0, expiry]
    );
    return res.json({ success: true, message: 'Medicine added', id });
  } catch (error) {
    console.error('pharma.error: Failed to add medicine:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to add medicine' });
  }
};

const updateMedicine = async (req, res) => {
  const { id } = req.params;
  const { name, type, price, stock, expiry } = req.body;
  try {
    await pool.query(
      'UPDATE medicines SET name = ?, type = ?, price = ?, stock = ?, expiry = ? WHERE id = ?',
      [name, type, price, stock, expiry, id]
    );
    return res.json({ success: true, message: 'Medicine updated' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update medicine' });
  }
};

const deleteMedicine = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM medicines WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Medicine deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete medicine' });
  }
};

const getAllPrescriptions = async (_req, res) => {
  try {
    const query = `
      SELECT 
        pr.*, 
        p.name as patientName, 
        d.name as doctorName 
      FROM prescriptions pr
      LEFT JOIN patients p ON pr.patientId = p.id
      LEFT JOIN doctors d ON pr.doctorId = d.id
      ORDER BY pr.date DESC, pr.id DESC
    `;
    const [rows] = await pool.query(query);
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('pharma.error: Failed to fetch prescriptions:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch prescriptions' });
  }
};

const updatePrescriptionStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const [existing] = await pool.query('SELECT doctorId, patientId FROM prescriptions WHERE id = ?', [id]);
    
    await pool.query('UPDATE prescriptions SET status = ? WHERE id = ?', [status, id]);

    // Notify doctor and admin
    if (existing && existing.length > 0) {
      const { doctorId } = existing[0];
      try {
        await notificationService.create({
          type: 'info',
          title: 'Prescription Updated',
          message: `Prescription ${id} has been marked as ${status}.`,
          fromUser: 'Pharmacy',
          toUser: doctorId,
          targetRole: 'doctor'
        });
        // Also notify admins
        await notificationService.create({
          type: 'info',
          title: 'Prescription Status',
          message: `Prescription ${id} marked as ${status} for patient.`,
          fromUser: 'Pharmacy',
          targetRole: 'admin'
        });
      } catch (err) {
        console.error('pharma.warn: failed to notify on status update:', err.message);
      }
    }

    return res.json({ success: true, message: 'Status updated' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update status' });
  }
};

module.exports = {
  getMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  getAllPrescriptions,
  updatePrescriptionStatus,
};
