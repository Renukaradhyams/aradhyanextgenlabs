const { pool } = require('../config/db');
const notificationService = require('../services/notificationService');

const getDashboardStats = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  try {
    const [[{ count: totalAppointments }]] = await pool.query('SELECT COUNT(*) AS count FROM appointments WHERE clinic_id = ?', [clinicId]);
    const [[{ count: totalPatients }]] = await pool.query('SELECT COUNT(*) AS count FROM patients WHERE clinic_id = ?', [clinicId]);
    const [[{ count: cancelledAppointments }]] = await pool.query('SELECT COUNT(*) AS count FROM appointments WHERE clinic_id = ? AND LOWER(status) = "cancelled"', [clinicId]);
    
    const [todayAppointments] = await pool.query(
      'SELECT a.*, p.isSentinel FROM appointments a LEFT JOIN patients p ON a.patientId = p.id AND p.clinic_id = ? WHERE a.clinic_id = ? AND (a.date = CURDATE() OR a.date = DATE_FORMAT(CURDATE(), "%Y-%m-%d")) ORDER BY a.timeSlot ASC',
      [clinicId, clinicId]
    );

    const [upcomingAppointments] = await pool.query(
      'SELECT a.*, p.isSentinel FROM appointments a LEFT JOIN patients p ON a.patientId = p.id AND p.clinic_id = ? WHERE a.clinic_id = ? AND a.date > CURDATE() AND a.date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) ORDER BY a.date ASC, a.timeSlot ASC',
      [clinicId, clinicId]
    );

    const [recentPatients] = await pool.query(
      `SELECT p.*, d.name as doctorName FROM patients p LEFT JOIN doctors d ON p.assignedDoctor = d.id AND d.clinic_id = ? WHERE p.clinic_id = ? ORDER BY p.createdAt DESC LIMIT 5`,
      [clinicId, clinicId]
    );

    return res.json({
      success: true,
      totalAppointments,
      totalPatients,
      cancelledAppointments,
      todayAppointments,
      upcomingAppointments,
      recentPatients
    });
  } catch (error) {
    console.error('admin.error: Failed to fetch dashboard stats:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
};

// Doctors
const getDoctors = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  try {
    const [rows] = await pool.query('SELECT * FROM doctors WHERE clinic_id = ? ORDER BY name ASC', [clinicId]);
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('admin.error: Failed to fetch doctors:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch doctors' });
  }
};

const createDoctor = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  const { name, specialization, qualification, experience, workingHoursStart, workingHoursEnd } = req.body;
  const id = `d${Date.now()}`;

  try {
    await pool.query(
      'INSERT INTO doctors (id, clinic_id, name, specialization, qualification, experience, workingHoursStart, workingHoursEnd) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, clinicId, name, specialization, qualification || '', experience || '', workingHoursStart || '04:30 PM', workingHoursEnd || '09:00 PM']
    );
    return res.json({ success: true, message: 'Doctor added successfully', id });
  } catch (error) {
    console.error('admin.error: Failed to create doctor:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to add doctor' });
  }
};

const updateDoctor = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  const { id } = req.params;
  const { name, specialization, qualification, experience } = req.body;

  try {
    await pool.query(
      'UPDATE doctors SET name = ?, specialization = ?, qualification = ?, experience = ? WHERE id = ? AND clinic_id = ?',
      [name, specialization, qualification, experience, id, clinicId]
    );
    return res.json({ success: true, message: 'Doctor updated' });
  } catch (error) {
    console.error('admin.error: Failed to update doctor:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to update doctor' });
  }
};

const deleteDoctor = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM doctors WHERE id = ? AND clinic_id = ?', [id, clinicId]);
    return res.json({ success: true, message: 'Doctor deleted' });
  } catch (error) {
    console.error('admin.error: Failed to delete doctor:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to delete doctor' });
  }
};

// Patients
const getAllPatients = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  try {
    const [rows] = await pool.query('SELECT * FROM patients WHERE clinic_id = ? ORDER BY createdAt DESC', [clinicId]);
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('admin.error: Failed to fetch patients:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch patients' });
  }
};

const getPatientById = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM patients WHERE id = ? AND clinic_id = ?', [id, clinicId]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Patient not found' });
    // Return a flat object directly on `data` so frontend can spread it
    const patient = rows[0];
    return res.json({ 
      success: true, 
      data: {
        ...patient,
        treatments: [],
        billingHistory: [],
      }
    });
  } catch (error) {
    console.error('admin.error: Failed to fetch patient:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch patient' });
  }
};

const updatePatient = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  const { id } = req.params;
  const { name, email, phone, age, gender, address, bloodGroup, assignedDoctor, status, isSentinel } = req.body;
  try {
    await pool.query(
      'UPDATE patients SET name = ?, email = ?, phone = ?, age = ?, gender = ?, address = ?, bloodGroup = ?, assignedDoctor = ?, status = ?, isSentinel = ? WHERE id = ? AND clinic_id = ?',
      [name, email, phone, age, gender, address, bloodGroup || null, assignedDoctor || null, status, isSentinel ? 1 : 0, id, clinicId]
    );
    return res.json({ success: true, message: 'Patient updated' });
  } catch (error) {
    console.error('admin.error: Failed to update patient:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to update patient' });
  }
};

const deletePatient = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM patients WHERE id = ? AND clinic_id = ?', [id, clinicId]);
    return res.json({ success: true, message: 'Patient deleted' });
  } catch (error) {
    console.error('admin.error: Failed to delete patient:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to delete patient' });
  }
};

const registerPatient = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  const { name, email, phone, age, gender, address, bloodGroup, assignedDoctorId, registeredDate, isSentinel } = req.body;
  
  if (!name) {
    return res.status(400).json({ success: false, message: 'Patient name is required' });
  }
  
  try {
    const prefix = clinicId === 'gouravi' ? 'GC' : clinicId.substring(0,2).toUpperCase();
    const [[{ maxId }]] = await pool.query(`SELECT MAX(CAST(SUBSTRING(id, ${prefix.length+1}) AS UNSIGNED)) as maxId FROM patients WHERE clinic_id = ? AND id LIKE '${prefix}%'`, [clinicId]);
    const nextNum = (maxId || 0) + 1;
    const id = `${prefix}${nextNum.toString().padStart(2, '0')}`;

    await pool.query(
      'INSERT INTO patients (id, clinic_id, name, email, phone, age, gender, address, status, registeredDate, assignedDoctor, isSentinel) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        id, clinicId,
        name, 
        email || null, 
        phone || null, 
        age ? Number(age) : null, 
        gender || null, 
        address || null, 
        'Active', 
        registeredDate || new Date().toISOString().split('T')[0],
        assignedDoctorId || null,
        isSentinel ? 1 : 0
      ]
    );

    // New: Automation - Notify Admins & Doctor
    try {
      await notificationService.create({
        type: 'info',
        title: 'New Patient Registered',
        message: `${name} has been registered with ID ${id}.`,
        targetRole: 'admin'
      });

      if (assignedDoctorId) {
        await notificationService.create({
          type: 'info',
          title: 'New Patient Assigned',
          message: `${name} has been registered and assigned to you.`,
          toUser: assignedDoctorId,
          targetRole: 'doctor'
        });
      }
    } catch (err) {
      console.error('admin.warn: failed to notify of new patient:', err.message);
    }

    return res.json({ success: true, message: 'Patient registered successfully', id });
  } catch (error) {
    console.error('admin.error: Failed to register patient:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to register patient: ' + error.message });
  }
};

const getMedicalHistory = async (req, res) => {
  const { patientId } = req.params;
  try {
    const [rows] = await pool.query(
      'SELECT * FROM medical_history WHERE patientId = ? ORDER BY date DESC',
      [patientId]
    );
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('admin.error: Failed to fetch medical history:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch medical history' });
  }
};

const addMedicalHistory = async (req, res) => {
  const { patientId } = req.params;
  const { condition, notes, date } = req.body;
  try {
    await pool.query(
      'INSERT INTO medical_history (patientId, condition_name, notes, date) VALUES (?, ?, ?, ?)',
      [patientId, condition, notes || null, date || new Date().toISOString().split('T')[0]]
    );
    return res.json({ success: true, message: 'Medical history added' });
  } catch (error) {
    console.error('admin.error: Failed to add medical history:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to add medical history' });
  }
};

const updateMedicalHistory = async (req, res) => {
  const { id } = req.params;
  const { condition, notes, date } = req.body;
  try {
    await pool.query(
      'UPDATE medical_history SET condition_name = ?, notes = ?, date = ? WHERE id = ?',
      [condition, notes || null, date, id]
    );
    return res.json({ success: true, message: 'Medical history updated' });
  } catch (error) {
    console.error('admin.error: Failed to update medical history:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to update medical history' });
  }
};

const deleteMedicalHistory = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM medical_history WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Medical history deleted' });
  } catch (error) {
    console.error('admin.error: Failed to delete medical history:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to delete medical history' });
  }
};

// Receptionists
const getAllReceptionists = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  try {
    const [rows] = await pool.query('SELECT * FROM receptionists WHERE clinic_id = ? ORDER BY name ASC', [clinicId]);
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('admin.error: Failed to fetch receptionists:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch receptionists' });
  }
};

// Appointments
const getAllAppointments = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  try {
    const [rows] = await pool.query('SELECT * FROM appointments WHERE clinic_id = ? ORDER BY date DESC, timeSlot ASC', [clinicId]);
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('admin.error: Failed to fetch appointments:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch appointments' });
  }
};

const updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required' });
  }

  try {
    const [existing] = await pool.query('SELECT doctorId, patientName, doctorName FROM appointments WHERE id = ?', [id]);
    
    await pool.query('UPDATE appointments SET status = ? WHERE id = ?', [status, id]);

    if (existing && existing.length > 0) {
      const { doctorId, patientName, doctorName } = existing[0];
      const isArrival = status === 'Waiting';
      try {
        await notificationService.create({
          type: isArrival ? 'warning' : 'info',
          title: isArrival ? 'Patient Arrived' : 'Appointment Status Updated',
          message: isArrival 
            ? `${patientName} has arrived and is waiting for you.`
            : `The status for ${patientName}'s appointment (with Dr. ${doctorName}) updated to ${status}.`,
          toUser: doctorId,
          targetRole: 'doctor',
          priority: isArrival ? 'urgent' : 'normal'
        });
      } catch (err) {
        console.error('admin.warn: failed to notify of status update:', err.message);
      }
    }

    return res.json({ success: true, message: 'Appointment status updated' });
  } catch (error) {
    console.error('admin.error: Failed to update appointment status:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to update status' });
  }
};

const rescheduleAppointment = async (req, res) => {
  const { id } = req.params;
  const { date, timeSlot } = req.body;

  if (!date || !timeSlot) {
    return res.status(400).json({ success: false, message: 'Date and Time Slot are required' });
  }

  try {
    const [appointmentRows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [id]);
    
    await pool.query('UPDATE appointments SET date = ?, timeSlot = ? WHERE id = ?', [date, timeSlot, id]);
    
    if (appointmentRows.length > 0) {
      const appt = appointmentRows[0];
      try {
        await notificationService.create({
          type: 'warning',
          title: 'Appointment Rescheduled',
          message: `${appt.patientName}'s appointment rescheduled to ${date} at ${timeSlot}.`,
          toUser: appt.doctorId,
          targetRole: 'doctor'
        });
        await notificationService.create({
          type: 'info',
          title: 'Appointment Rescheduled',
          message: `${appt.patientName}'s appointment with Dr. ${appt.doctorName} rescheduled to ${date} at ${timeSlot}.`,
          targetRole: 'admin'
        });
      } catch (err) {
        console.error('admin.warn: failed to notify about rescheduling:', err.message);
      }
    }

    return res.json({ success: true, message: 'Appointment rescheduled' });
  } catch (error) {
    console.error('admin.error: Failed to reschedule appointment:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to reschedule' });
  }
};

// Clinical / Dental Chart
const getDentalChart = async (req, res) => {
  const { patientId } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM dental_chart WHERE patientId = ?', [patientId]);
    return res.json(rows);
  } catch (error) {
    console.error('admin.error: Failed to fetch dental chart:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch dental chart' });
  }
};

const updateDentalChart = async (req, res) => {
  const { patientId } = req.params;
  const { toothId, status, treatment, notes } = req.body;
  try {
    await pool.query(`
      INSERT INTO dental_chart (patientId, toothId, status, treatment, notes)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        status = VALUES(status), 
        treatment = VALUES(treatment), 
        notes = VALUES(notes)
    `, [patientId, toothId, status, treatment, notes]);
    
    return res.json({ success: true, message: 'Dental chart updated' });
  } catch (error) {
    console.error('admin.error: Failed to update dental chart:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to update dental chart' });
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

    return res.json({
      success: true,
      patient: patient[0],
      appointments,
      prescriptions
    });
  } catch (error) {
    console.error('admin.error: Failed to fetch patient full history:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch history' });
  }
};

// Credentials Management
const getAllCredentials = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  try {
    const [rows] = await pool.query('SELECT id, userId, username, displayPassword, role, createdAt FROM user_credentials WHERE clinic_id = ? ORDER BY role ASC, username ASC', [clinicId]);
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('admin.error: Failed to fetch credentials:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch credentials' });
  }
};

const upsertCredentials = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  const { userId, username, password, displayPassword, role } = req.body;
  const bcrypt = require('bcryptjs');
  const hashedPassword = bcrypt.hashSync(password, 10);

  try {
    await pool.query(`
      INSERT INTO user_credentials (clinic_id, userId, username, password, displayPassword, role)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        username = VALUES(username), 
        password = VALUES(password), 
        displayPassword = VALUES(displayPassword)
    `, [clinicId, userId, username, hashedPassword, displayPassword || password, role]);
    
    return res.json({ success: true, message: 'Credentials updated successfully' });
  } catch (error) {
    console.error('admin.error: Failed to upsert credentials:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to update credentials' });
  }
};

const deleteCredentials = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM user_credentials WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Credentials deleted' });
  } catch (error) {
    console.error('admin.error: Failed to delete credentials:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to delete credentials' });
  }
};

const getUsersForCredentials = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  try {
    const [docs] = await pool.query('SELECT id, name, "doctor" as role FROM doctors WHERE clinic_id = ?', [clinicId]);
    const [staff] = await pool.query('SELECT id, name, "staff" as role FROM receptionists WHERE clinic_id = ?', [clinicId]);
    const [pharms] = await pool.query('SELECT id, name, "pharmacist" as role FROM pharmacists WHERE clinic_id = ?', [clinicId]);
    const [admins] = await pool.query('SELECT CAST(id AS CHAR) as id, name, "admin" as role FROM admins WHERE clinic_id = ?', [clinicId]);
    
    return res.json({ 
      success: true, 
      data: [...admins, ...docs, ...staff, ...pharms]
    });
  } catch (error) {
    console.error('admin.error: Failed to fetch users:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
};

const getAppointmentTrends = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  try {
    const [rows] = await pool.query(`
      SELECT 
        DATE_FORMAT(date, '%Y-%m-%d') as day,
        COUNT(*) as count
      FROM appointments
      WHERE clinic_id = ? AND date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY day
      ORDER BY day ASC
    `, [clinicId]);
    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error('admin.error: Failed to fetch appointment trends:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch trends' });
  }
};

const getLowStockMedicines = async (req, res) => {
  const clinicId = req.clinicId || 'gouravi';
  try {
    const [rows] = await pool.query('SELECT * FROM medicines WHERE clinic_id = ? AND stock < 20 ORDER BY stock ASC', [clinicId]);
    return res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error('admin.error: Failed to fetch low stock medicines:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch low stock medicines' });
  }
};

module.exports = {
  getDashboardStats,
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getAllPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  registerPatient,
  getMedicalHistory,
  addMedicalHistory,
  updateMedicalHistory,
  deleteMedicalHistory,
  getAllReceptionists,
  getAllAppointments,
  updateAppointmentStatus,
  rescheduleAppointment,
  getDentalChart,
  updateDentalChart,
  getPatientFullHistory,
  getAllCredentials,
  upsertCredentials,
  deleteCredentials,
  getUsersForCredentials,
  getLowStockMedicines,
  getAppointmentTrends,
};
