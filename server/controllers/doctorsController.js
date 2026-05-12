const { pool } = require('../config/db');
const notificationService = require('../services/notificationService');

const ALL_TIME_SLOTS = [
  '04:30 PM - 05:00 PM', '05:00 PM - 05:30 PM',
  '05:30 PM - 06:00 PM', '06:00 PM - 06:30 PM',
  '06:30 PM - 07:00 PM', '07:00 PM - 07:30 PM',
  '07:30 PM - 08:00 PM', '08:00 PM - 08:30 PM',
  '08:30 PM - 09:00 PM',
];

const getDoctors = async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM doctors ORDER BY name ASC');
    return res.json(rows);
  } catch (error) {
    console.error('doctors.error:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch doctors' });
  }
};

const getAvailableSlots = async (req, res) => {
  const { date, doctorId } = req.query;
  if (!date || !doctorId) return res.status(400).json({ message: 'Date and Doctor ID required' });

  try {
    const [rows] = await pool.query(
      "SELECT timeSlot, patientName FROM appointments WHERE date = ? AND doctorId = ? AND status != 'Cancelled'",
      [date, doctorId]
    );

    const maskName = (name) => {
      if (!name) return "Patient";
      const parts = name.split(" ");
      if (parts.length > 1) return parts[0] + " " + parts[1][0] + ".";
      return parts[0];
    };

    const booked = rows.map(r => ({ slot: r.timeSlot, patient: maskName(r.patientName) }));
    const slots = ALL_TIME_SLOTS.map(slot => {
      const b = booked.find(bk => bk.slot === slot);
      return { time: slot, isAvailable: !b, bookedBy: b ? b.patient : null };
    });

    return res.json({ success: true, slots });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch slots' });
  }
};

const getDoctorDashboardStats = async (req, res) => {
  const { doctorId } = req.params;
  try {
    const [patients] = await pool.query(
      'SELECT DISTINCT p.* FROM patients p JOIN appointments a ON p.id = a.patientId WHERE a.doctorId = ?',
      [doctorId]
    );
    const [todayAppts] = await pool.query(
      'SELECT a.*, p.isSentinel FROM appointments a LEFT JOIN patients p ON a.patientId = p.id WHERE a.doctorId = ? AND (a.date = CURDATE() OR a.date = DATE_FORMAT(CURDATE(), "%Y-%m-%d")) ORDER BY a.timeSlot ASC',
      [doctorId]
    );
    const [activeCases] = await pool.query(
      "SELECT COUNT(*) as count FROM appointments WHERE doctorId = ? AND status = 'In Progress'",
      [doctorId]
    );

    const [upcomingAppts] = await pool.query(
      'SELECT a.*, p.isSentinel FROM appointments a LEFT JOIN patients p ON a.patientId = p.id WHERE a.doctorId = ? AND a.date > CURDATE() AND a.date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) ORDER BY a.date ASC, a.timeSlot ASC',
      [doctorId]
    );

    return res.json({
      success: true,
      stats: {
        totalPatients: patients.length,
        todayAppointments: todayAppts.length,
        activeCases: activeCases[0].count,
        avgVisitTime: '30 min'
      },
      appointments: todayAppts,
      upcomingAppointments: upcomingAppts,
      patients
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
};

const createPrescription = async (req, res) => {
  const { patientId, doctorId, medicines, totalAmount } = req.body;
  const id = `rx${Date.now()}`;
  const date = new Date().toISOString().split('T')[0];
  try {
    await pool.query(
      'INSERT INTO prescriptions (id, patientId, doctorId, date, medicines, totalAmount, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, patientId, doctorId, date, JSON.stringify(medicines), totalAmount, 'Pending']
    );

    // New: Automation - Notify Pharmacists
    try {
      await notificationService.create({
        type: 'success',
        title: 'New Prescription',
        message: `A new prescription has been issued and is pending preparation.`,
        fromUser: doctorId,
        targetRole: 'pharmacist'
      });
    } catch (err) {
      console.error('doctors.warn: failed to notify pharmacists:', err.message);
    }

    return res.json({ success: true, message: 'Prescription created', id });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create prescription' });
  }
};

const getPatientFullHistory = async (req, res) => {
  const { id } = req.params;
  try {
    const [patient] = await pool.query('SELECT * FROM patients WHERE id = ?', [id]);
    if (patient.length === 0) return res.status(404).json({ success: false, message: 'Patient not found' });

    const [appointments] = await pool.query(
      'SELECT a.*, d.name as doctorName FROM appointments a LEFT JOIN doctors d ON a.doctorId = d.id WHERE a.patientId = ? ORDER BY a.date DESC',
      [id]
    );

    const [prescriptions] = await pool.query(
      'SELECT pr.*, d.name as doctorName FROM prescriptions pr LEFT JOIN doctors d ON pr.doctorId = d.id WHERE pr.patientId = ? ORDER BY pr.date DESC',
      [id]
    );

    const [medicalHistory] = await pool.query(
      'SELECT * FROM medical_history WHERE patientId = ? ORDER BY date DESC',
      [id]
    ).catch(() => [[]]);

    return res.json({
      success: true,
      patient: patient[0],
      appointments,
      prescriptions,
      medicalHistory
    });
  } catch (error) {
    console.error('doctors.error: Failed to fetch patient full history:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch history' });
  }
};

const getAllPatients = async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM patients ORDER BY name ASC');
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('doctors.error: Failed to fetch all patients:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch patients' });
  }
};

module.exports = {
  getDoctors,
  getAvailableSlots,
  getDoctorDashboardStats,
  createPrescription,
  getPatientFullHistory,
  getAllPatients,
};
