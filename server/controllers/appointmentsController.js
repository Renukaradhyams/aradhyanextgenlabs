const { pool } = require('../config/db');
const { sendConfirmationEmail, sendClinicNotificationEmail } = require('../mailer');
const { getNextId } = require('../services/sequenceService');
const notificationService = require('../services/notificationService');

const createAppointment = async (req, res) => {
  let {
    patientName,
    patientEmail,
    patientPhone,
    patientId: bodyPatientId,
    doctorId: bodyDoctorId,
    doctor: bodyDoctor,
    doctorName,
    date,
    timeSlot,
    treatmentType,
    problem,
  } = req.body;

  const doctorId = bodyDoctorId || bodyDoctor;
  let patientId = bodyPatientId;

  // Resolve patientName from DB if missing but patientId exists
  if (!patientName && patientId) {
    try {
      const [pRows] = await pool.query("SELECT name, email, phone FROM patients WHERE id = ?", [patientId]);
      if (pRows && pRows.length > 0) {
        patientName = pRows[0].name;
        patientEmail = patientEmail || pRows[0].email;
        patientPhone = patientPhone || pRows[0].phone;
      }
    } catch (err) {
      console.warn('appointments.warn: Could not pre-resolve patient from ID:', err.message);
    }
  }

  if (!patientName || !doctorId || !date || !timeSlot || !treatmentType) {
    const missing = [];
    if (!patientName) missing.push('patientName');
    if (!doctorId) missing.push('doctorId');
    if (!date) missing.push('date');
    if (!timeSlot) missing.push('timeSlot');
    if (!treatmentType) missing.push('treatmentType');
    
    console.error('appointments.400: Missing fields:', missing.join(', '));
    return res.status(400).json({ 
      message: 'Missing required fields', 
      details: `Required: ${missing.join(', ')}. Received keys: ${Object.keys(req.body).join(', ') || 'none'}` 
    });
  }

  try {
    const [existing] = await pool.query(
      "SELECT id FROM appointments WHERE date = ? AND doctorId = ? AND timeSlot = ? AND LOWER(status) != 'cancelled' LIMIT 1",
      [date, doctorId, timeSlot]
    );

    if (existing.length > 0) {
      return res.status(409).json({ message: 'This slot is already booked' });
    }

    // Patient Persistence logic
    let patientId = req.body.patientId;
    
    if (!patientId) {
      const [existingPatient] = await pool.query(
        "SELECT id FROM patients WHERE phone = ? OR (email IS NOT NULL AND email = ?) LIMIT 1", 
        [patientPhone, patientEmail]
      );
      
      if (existingPatient && existingPatient.length > 0) {
        patientId = existingPatient[0].id;
        await pool.query(
          "UPDATE patients SET name = ?, lastVisit = CURDATE() WHERE id = ?",
          [patientName, patientId]
        );
      } else {
        const [[{ maxId }]] = await pool.query(
          "SELECT MAX(CAST(SUBSTRING(id, 3) AS UNSIGNED)) as maxId FROM patients WHERE id LIKE 'GC%'"
        );
        const nextNum = (maxId || 0) + 1;
        patientId = `GC${nextNum.toString().padStart(2, '0')}`;
        await pool.query(
          `INSERT INTO patients (id, name, email, phone, registeredDate, status) 
           VALUES (?, ?, ?, ?, CURDATE(), 'Active')`,
          [patientId, patientName, patientEmail || null, patientPhone || null]
        );
      }
    } else {
      await pool.query(
        "UPDATE patients SET name = ?, lastVisit = CURDATE() WHERE id = ?",
        [patientName, patientId]
      );
    }

    const id = await getNextId('appointment_id', 'SMC');

    await pool.query(`
      INSERT INTO appointments (id, patientId, patientName, patientEmail, patientPhone, doctorId, doctorName, date, timeSlot, time, treatmentType, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id,
      patientId,
      patientName,
      patientEmail || null,
      patientPhone || null,
      doctorId,
      doctorName || '',
      date,
      timeSlot,
      timeSlot.split(' ')[0],
      treatmentType,
      problem || null
    ]);

    const appointment = { id, patientName, patientEmail, patientPhone, doctorId, doctorName, date, timeSlot, treatmentType };

    try {
      await sendConfirmationEmail(appointment);
    } catch (error) {
      console.error('appointments.warn: failed to send confirmation email:', error.message);
    }

    try {
      await sendClinicNotificationEmail(appointment);
    } catch (error) {
      console.error('appointments.warn: failed to send clinic notification:', error.message);
    }

    // New: Automation - Send System Notification to Doctor and Admins
    try {
      // Notify Doctor
      await notificationService.create({
        type: 'info',
        title: 'New Appointment Booked',
        message: `${patientName} has booked a slot on ${date} at ${timeSlot}.`,
        toUser: doctorId,
        targetRole: 'doctor'
      });

      // Notify Admin
      await notificationService.create({
        type: 'info',
        title: 'Appointment Alert',
        message: `${patientName} booked with Dr. ${doctorName} for ${date}.`,
        targetRole: 'admin'
      });
    } catch (err) {
      console.error('appointments.warn: failed to create system notifications:', err.message);
    }

    return res.status(201).json({ message: 'Appointment booked successfully', appointment });
  } catch (error) {
    console.error('appointments.error: failed to create appointment:', error.message);
    return res.status(500).json({
      message: 'Failed to create appointment',
    });
  }
};

const trackAppointment = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query(`
      SELECT a.*, d.name as doctorName
      FROM appointments a
      JOIN doctors d ON a.doctorId = d.id
      WHERE a.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const appointment = rows[0];
    return res.json({
      id: appointment.id,
      patientName: appointment.patientName,
      doctorName: appointment.doctorName,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
      status: appointment.status,
      treatmentType: appointment.treatmentType,
    });
  } catch (error) {
    console.error('appointments.error: failed to track appointment:', error.message);
    return res.status(500).json({ message: 'Failed to track appointment' });
  }
};

module.exports = {
  createAppointment,
  trackAppointment,
};
