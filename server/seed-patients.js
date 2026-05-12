require('dotenv').config();
const { pool } = require('./config/db');

async function seed() {
  try {
    console.log("Seeding test patients and appointments...");
    
    // 1. Clear existing test data if needed (optional, safer to JUST IGNORE)
    
    // 2. Insert Patients
    const patients = [
      ['GC01', 'Rahul Verma', 'rahul@example.com', '9876543210', 28, 'Male', '123 MG Road, Bangalore', 'Active', '2024-03-20', 'anita'],
      ['GC02', 'Priya Singh', 'priya@example.com', '9876543211', 24, 'Female', '456 JP Nagar, Bangalore', 'Active', '2024-03-21', 'rajesh'],
      ['GC03', 'Rohan Das', 'rohan@example.com', '9876543212', 35, 'Male', '789 Indiranagar, Bangalore', 'Active', '2024-03-22', 'anita'],
      ['GC04', 'Sneha Reddy', 'sneha@example.com', '9876543213', 31, 'Female', '321 Koramangala, Bangalore', 'Active', '2024-03-23', 'rajesh']
    ];

    for (const p of patients) {
      await pool.query(
        'INSERT IGNORE INTO patients (id, name, email, phone, age, gender, address, status, registeredDate, assignedDoctor) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        p
      );
    }

    // 3. Insert Appointments (for today and tomorrow)
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const appointments = [
      ['APT01', 'GC01', 'Rahul Verma', '9876543210', 'rahul@example.com', 'anita', 'Dr. Anita Sharma', today, '04:30 PM', '04:30 PM - 05:00 PM', 'Root Canal', 'Scheduled'],
      ['APT02', 'GC02', 'Priya Singh', '9876543211', 'priya@example.com', 'rajesh', 'Dr. Rajesh Kumar', today, '05:00 PM', '05:00 PM - 05:30 PM', 'Orthodontic Checkup', 'Scheduled'],
      ['APT03', 'GC03', 'Rohan Das', '9876543212', 'rohan@example.com', 'anita', 'Dr. Anita Sharma', tomorrow, '04:30 PM', '04:30 PM - 05:00 PM', 'Consultation', 'Scheduled'],
      ['APT04', 'GC04', 'Sneha Reddy', '9876543213', 'sneha@example.com', 'rajesh', 'Dr. Rajesh Kumar', tomorrow, '06:00 PM', '06:00 PM - 06:30 PM', 'Scaling', 'Scheduled']
    ];

    for (const a of appointments) {
      await pool.query(
        'INSERT IGNORE INTO appointments (id, patientId, patientName, patientPhone, patientEmail, doctorId, doctorName, date, time, timeSlot, treatmentType, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        a
      );
    }

    console.log("Seeding complete!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seed();
