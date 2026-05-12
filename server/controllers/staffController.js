const { pool } = require('../config/db');

const getStaffDashboardStats = async (_req, res) => {
  try {
    const [todayAppointments] = await pool.query(
      `SELECT * FROM appointments 
       WHERE date = CURDATE() 
       OR date = DATE_FORMAT(CURDATE(), "%Y-%m-%d") 
       ORDER BY timeSlot ASC`
    );

    const [upcomingAppointments] = await pool.query(
      'SELECT * FROM appointments WHERE date > CURDATE() AND date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) ORDER BY date ASC, timeSlot ASC'
    );

    const waiting = todayAppointments.filter(a => ['Scheduled', 'Waiting'].includes(a.status));
    const inProgress = todayAppointments.filter(a => ['In Progress', 'In Treatment'].includes(a.status));
    const completed = todayAppointments.filter(a => ['Completed'].includes(a.status));

    return res.json({
      success: true,
      todayAppointments,
      upcomingAppointments,
      stats: {
        total: todayAppointments.length,
        waiting: waiting.length,
        inProgress: inProgress.length,
        completed: completed.length
      }
    });
  } catch (error) {
    console.error('staff.error: Failed to fetch dashboard stats:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
};

const getLiveQueue = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, patientName, doctorName, treatmentType, status, timeSlot 
       FROM appointments 
       WHERE (date = CURDATE() OR date = DATE_FORMAT(CURDATE(), "%Y-%m-%d"))
       AND LOWER(status) NOT IN ('cancelled', 'completed')
       ORDER BY timeSlot ASC`
    );
    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error('staff.error: Failed to fetch live queue:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch queue' });
  }
};

module.exports = {
  getStaffDashboardStats,
  getLiveQueue,
};
