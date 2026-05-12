const cron = require('node-cron');
const { pool } = require('../config/db');
const { sendOneHourReminderEmail } = require('../mailer');

/**
 * Parses time strings like "04:30 PM - 05:00 PM" into a Date object for today
 */
const parseTimeSlotToDate = (timeSlot, dateStr) => {
  try {
    const startTimeStr = timeSlot.split(' - ')[0]; // "04:30 PM"
    const [time, modifier] = startTimeStr.split(' ');
    let [hours, minutes] = time.split(':');

    if (hours === '12') hours = '00';
    if (modifier === 'PM') hours = parseInt(hours, 10) + 12;

    const date = new Date(dateStr);
    date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
    return date;
  } catch (err) {
    return null;
  }
};

const checkAndSendReminders = async () => {
  console.log('scheduler.status: Checking for upcoming appointments (1-hour window)...');
  
  try {
    // 1. Get appointments for today that haven't had a reminder sent
    const [rows] = await pool.query(
      `SELECT * FROM appointments 
       WHERE (date = CURDATE() OR date = DATE_FORMAT(CURDATE(), "%Y-%m-%d"))
       AND status NOT IN ('Cancelled', 'Completed')
       AND reminderSent = 0`
    );

    const now = new Date();
    const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);
    const fifteenMinsBuffer = 15 * 60 * 1000;

    for (const appt of rows) {
      const apptTime = parseTimeSlotToDate(appt.timeSlot, appt.date);
      if (!apptTime) continue;

      // Check if the appointment is within the next 60 minutes (with 15 min buffer for the cron interval)
      const diff = apptTime.getTime() - now.getTime();
      const isWithinWindow = diff > 0 && diff <= (60 * 60 * 1000 + fifteenMinsBuffer);

      if (isWithinWindow && appt.patientEmail) {
        console.log(`scheduler.status: Triggering 1-hour reminder for ${appt.patientName} (${appt.timeSlot})`);
        
        await sendOneHourReminderEmail(appt);
        
        // Update database to prevent double sending
        await pool.query('UPDATE appointments SET reminderSent = 1 WHERE id = ?', [appt.id]);
      }
    }
  } catch (error) {
    console.error('scheduler.error: Failed during reminder check:', error.message);
  }
};

// Run every 15 minutes
const startScheduler = () => {
  console.log('scheduler.status: Appointment notification service started (15m interval)');
  
  // Initial check on startup
  checkAndSendReminders();
  
  // Scheduled checks
  cron.schedule('*/15 * * * *', () => {
    checkAndSendReminders();
  });
};

module.exports = { startScheduler };
