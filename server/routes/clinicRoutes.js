const express = require('express');
const { pool } = require('../config/db');

const router = express.Router();

const ALL_TIME_SLOTS = [
  '04:30 PM - 05:00 PM',
  '05:00 PM - 05:30 PM',
  '05:30 PM - 06:00 PM',
  '06:00 PM - 06:30 PM',
  '06:30 PM - 07:00 PM',
  '07:00 PM - 07:30 PM',
  '07:30 PM - 08:00 PM',
  '08:00 PM - 08:30 PM',
  '08:30 PM - 09:00 PM',
  '09:00 AM - 09:30 AM',
  '09:30 AM - 10:00 AM',
  '10:00 AM - 10:30 AM',
  '10:30 AM - 11:00 AM',
  '11:00 AM - 11:30 AM',
  '11:30 AM - 12:00 PM',
  '12:00 PM - 12:30 PM',
  '04:00 PM - 04:30 PM',
];

// GET /api/clinics — public list of all active clinics
router.get('/clinics', async (_req, res) => {
  try {
    const [clinics] = await pool.query(
      'SELECT * FROM clinics WHERE is_active = 1 ORDER BY name ASC'
    );
    const [allDoctors] = await pool.query(
      'SELECT id, clinic_id, name, specialization, qualification, experience, workingHoursStart, workingHoursEnd FROM doctors'
    );

    const clinicsWithDoctors = clinics.map((clinic) => ({
      ...clinic,
      doctors: allDoctors.filter((d) => d.clinic_id === clinic.id),
    }));

    return res.json({ success: true, data: clinicsWithDoctors });
  } catch (err) {
    console.error('clinics.error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/clinics/:clinicId — single clinic info
router.get('/clinics/:clinicId', async (req, res) => {
  const { clinicId } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM clinics WHERE id = ?', [clinicId]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Clinic not found' });
    const [doctors] = await pool.query(
      'SELECT * FROM doctors WHERE clinic_id = ?', [clinicId]
    );
    return res.json({ success: true, data: { ...rows[0], doctors } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/smart-slots
 * Cross-clinic availability search.
 * Query params: date, timePreference, treatment, clinicId (optional)
 *
 * Returns available slots grouped by clinic and doctor.
 */
router.get('/smart-slots', async (req, res) => {
  const { date, timePreference, treatment, clinicId } = req.query;

  if (!date) {
    return res.status(400).json({ success: false, message: 'date is required' });
  }

  try {
    // Determine which clinics to search
    let clinicsQuery = 'SELECT id, name, short_name, phone, address FROM clinics WHERE is_active = 1';
    const clinicsParams = [];
    if (clinicId) {
      clinicsQuery += ' AND id = ?';
      clinicsParams.push(clinicId);
    }
    const [clinics] = await pool.query(clinicsQuery, clinicsParams);

    const results = [];

    for (const clinic of clinics) {
      // Get doctors for this clinic
      const [doctors] = await pool.query(
        'SELECT id, name, specialization, workingHoursStart, workingHoursEnd, slotDuration FROM doctors WHERE clinic_id = ?',
        [clinic.id]
      );

      for (const doctor of doctors) {
        // Get booked slots for this doctor on this date
        const [booked] = await pool.query(
          "SELECT timeSlot FROM appointments WHERE clinic_id = ? AND doctorId = ? AND date = ? AND LOWER(status) != 'cancelled'",
          [clinic.id, doctor.id, date]
        );
        const bookedSlots = new Set(booked.map((b) => b.timeSlot));

        // Determine valid time slots for this doctor's hours
        const doctorSlots = ALL_TIME_SLOTS.filter((slot) => {
          // Simple check: slot start time falls within doctor working hours
          const slotHour = parseSlotHour(slot.split(' - ')[0]);
          const startHour = parseSlotHour(doctor.workingHoursStart);
          const endHour = parseSlotHour(doctor.workingHoursEnd);
          return slotHour >= startHour && slotHour < endHour;
        });

        // Filter by time preference if provided
        let filteredSlots = doctorSlots.filter((s) => !bookedSlots.has(s));

        if (timePreference) {
          const prefHour = parseTimePreference(timePreference);
          if (prefHour !== null) {
            filteredSlots = filteredSlots.sort((a, b) => {
              const aHour = parseSlotHour(a.split(' - ')[0]);
              const bHour = parseSlotHour(b.split(' - ')[0]);
              return Math.abs(aHour - prefHour) - Math.abs(bHour - prefHour);
            });
          }
        }

        if (filteredSlots.length > 0) {
          results.push({
            clinicId: clinic.id,
            clinicName: clinic.name,
            clinicShortName: clinic.short_name,
            clinicPhone: clinic.phone,
            clinicAddress: clinic.address,
            doctorId: doctor.id,
            doctorName: doctor.name,
            specialization: doctor.specialization,
            availableSlots: filteredSlots.slice(0, 5), // top 5 slots
            nextAvailable: filteredSlots[0] || null,
          });
        }
      }
    }

    return res.json({
      success: true,
      date,
      treatment: treatment || null,
      results,
      totalAvailable: results.reduce((acc, r) => acc + r.availableSlots.length, 0),
    });
  } catch (err) {
    console.error('smart-slots.error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Parse time string like "04:30 PM" → decimal hours (16.5)
 */
function parseSlotHour(timeStr) {
  if (!timeStr) return 0;
  const trimmed = timeStr.trim();
  const match = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  let hour = parseInt(match[1], 10);
  const min = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hour !== 12) hour += 12;
  if (period === 'AM' && hour === 12) hour = 0;
  return hour + min / 60;
}

/**
 * Parse user preference like "17:00", "5pm", "5:30 PM" → decimal hours
 */
function parseTimePreference(pref) {
  if (!pref) return null;
  // "17:00" or "5:00 PM"
  const match = pref.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!match) return null;
  let hour = parseInt(match[1], 10);
  const min = parseInt(match[2] || '0', 10);
  const period = match[3]?.toUpperCase();
  if (period === 'PM' && hour !== 12) hour += 12;
  if (period === 'AM' && hour === 12) hour = 0;
  // If no AM/PM given and hour < 12, assume PM (afternoon preference)
  if (!period && hour < 12) hour += 12;
  return hour + min / 60;
}

module.exports = router;
