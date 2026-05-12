const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

const toInt = (value, fallback) => {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missing = requiredEnvVars.filter((key) => !process.env[key]);
const hasRequiredDbConfig = missing.length === 0;

if (!hasRequiredDbConfig) {
  console.error(`db.error: Missing required DB environment variables: ${missing.join(', ')}`);
}

const dbConfigError = hasRequiredDbConfig
  ? null
  : new Error(`Missing required DB environment variables: ${missing.join(', ')}`);

const createUnavailablePool = () => ({
  query: async () => { throw dbConfigError; },
  getConnection: async () => { throw dbConfigError; },
});

const pool = hasRequiredDbConfig
  ? mysql.createPool({
      host: process.env.DB_HOST,
      port: toInt(process.env.DB_PORT, 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: toInt(process.env.DB_CONNECTION_LIMIT, 10),
      connectTimeout: 10000,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    })
  : createUnavailablePool();

const ensureColumn = async (tableName, columnName, definition) => {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS count
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [tableName, columnName]
  );
  if (!rows[0]?.count) {
    await pool.query(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
    console.log(`db.migration: Added missing column ${tableName}.${columnName}`);
  }
};

const initializeDatabase = async () => {
  if (!hasRequiredDbConfig) throw dbConfigError;

  try {
    // ─── MASTER: clinics table ────────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS clinics (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(190) NOT NULL,
        short_name VARCHAR(60) NOT NULL,
        tagline VARCHAR(255) NULL,
        address TEXT NULL,
        city VARCHAR(100) NULL,
        phone VARCHAR(30) NULL,
        email VARCHAR(190) NULL,
        working_hours VARCHAR(100) NULL,
        established VARCHAR(10) NULL,
        logo_letter VARCHAR(5) DEFAULT 'C',
        primary_color VARCHAR(60) DEFAULT 'hsl(173, 80%, 36%)',
        accent_color VARCHAR(60) DEFAULT 'hsl(45, 90%, 55%)',
        is_active TINYINT DEFAULT 1,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // ─── MASTER: super_admins table ───────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS super_admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // ─── Admins (per-clinic) ──────────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NOT NULL,
        password VARCHAR(255) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_admin_email_clinic (email, clinic_id)
      )
    `);

    // ─── Doctors (per-clinic) ─────────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS doctors (
        id VARCHAR(50) NOT NULL,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        name VARCHAR(120) NOT NULL,
        specialization VARCHAR(120) NOT NULL,
        qualification VARCHAR(190) NULL,
        experience VARCHAR(60) NULL,
        email VARCHAR(190) NULL,
        password VARCHAR(255) NULL,
        phone VARCHAR(30) NULL,
        image TEXT NULL,
        workingHoursStart VARCHAR(20) DEFAULT '04:30 PM',
        workingHoursEnd VARCHAR(20) DEFAULT '09:00 PM',
        slotDuration INT DEFAULT 30,
        PRIMARY KEY (id, clinic_id)
      )
    `);

    // ─── Patients (per-clinic) ────────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS patients (
        id VARCHAR(50) NOT NULL,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NULL,
        phone VARCHAR(30) NULL,
        age INT NULL,
        gender VARCHAR(20) NULL,
        address TEXT NULL,
        bloodGroup VARCHAR(10) NULL,
        status VARCHAR(20) DEFAULT 'Active',
        registeredDate DATE NULL,
        lastVisit DATE NULL,
        assignedDoctor VARCHAR(50) NULL,
        isSentinel TINYINT DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id, clinic_id)
      )
    `);

    // ─── Appointments (per-clinic) ────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id VARCHAR(50) NOT NULL,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        patientId VARCHAR(50) NULL,
        patientName VARCHAR(120) NOT NULL,
        patientPhone VARCHAR(30) NULL,
        patientEmail VARCHAR(190) NULL,
        doctorId VARCHAR(50) NOT NULL,
        doctorName VARCHAR(120) NOT NULL,
        date VARCHAR(20) NOT NULL,
        time VARCHAR(20) NOT NULL,
        timeSlot VARCHAR(20) NOT NULL,
        treatmentType VARCHAR(190) NOT NULL,
        status VARCHAR(40) DEFAULT 'Scheduled',
        notes TEXT NULL,
        reminderSent TINYINT DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id, clinic_id)
      )
    `);

    // ─── Receptionists (per-clinic) ───────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS receptionists (
        id VARCHAR(50) NOT NULL,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NULL,
        password VARCHAR(255) NULL,
        phone VARCHAR(30) NULL,
        avatar VARCHAR(10) DEFAULT '👩‍💼',
        role VARCHAR(50) DEFAULT 'Receptionist',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id, clinic_id)
      )
    `);

    // ─── Pharmacists (per-clinic) ─────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS pharmacists (
        id VARCHAR(50) NOT NULL,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NULL,
        password VARCHAR(255) NOT NULL,
        avatar VARCHAR(10) DEFAULT '💊',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id, clinic_id)
      )
    `);

    // ─── Medicines (per-clinic) ───────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS medicines (
        id VARCHAR(50) NOT NULL,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        name VARCHAR(120) NOT NULL,
        type VARCHAR(50) DEFAULT 'Tablet',
        price DECIMAL(10, 2) DEFAULT 0.00,
        stock INT DEFAULT 0,
        expiry DATE NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id, clinic_id)
      )
    `);

    // ─── Prescriptions (per-clinic) ───────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS prescriptions (
        id VARCHAR(50) NOT NULL,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        appointmentId VARCHAR(50) NULL,
        patientId VARCHAR(50) NOT NULL,
        patientName VARCHAR(120) NULL,
        doctorId VARCHAR(50) NOT NULL,
        doctorName VARCHAR(120) NULL,
        date VARCHAR(20) NOT NULL,
        medicines JSON NOT NULL,
        totalAmount DECIMAL(10, 2) DEFAULT 0.00,
        notes TEXT NULL,
        status VARCHAR(40) DEFAULT 'Pending',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id, clinic_id)
      )
    `);

    // ─── Dental Chart (per-clinic) ────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS dental_chart (
        patientId VARCHAR(50) NOT NULL,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        toothId VARCHAR(10) NOT NULL,
        status VARCHAR(50) DEFAULT 'normal',
        treatment TEXT NULL,
        notes TEXT NULL,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (patientId, clinic_id, toothId)
      )
    `);

    // ─── Medical History (per-clinic) ─────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS medical_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        patientId VARCHAR(50) NOT NULL,
        condition_name VARCHAR(255) NOT NULL,
        notes TEXT NULL,
        date DATE NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_patient_clinic (patientId, clinic_id)
      )
    `);

    // ─── Notifications (per-clinic) ───────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        type VARCHAR(20) DEFAULT 'info',
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        fromUser VARCHAR(120) DEFAULT 'System',
        toUser VARCHAR(50) DEFAULT 'all',
        targetRole VARCHAR(50) DEFAULT 'all',
        isRead TINYINT DEFAULT 0,
        priority VARCHAR(20) DEFAULT 'normal',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_toUser_role_clinic (toUser, targetRole, clinic_id),
        INDEX idx_createdAt (createdAt)
      )
    `);

    // ─── Sequences (per-clinic) ───────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS sequences (
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        name VARCHAR(50) NOT NULL,
        current_value INT DEFAULT 0,
        PRIMARY KEY (clinic_id, name)
      )
    `);

    // ─── User Credentials (per-clinic) ───────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_credentials (
        id INT AUTO_INCREMENT PRIMARY KEY,
        clinic_id VARCHAR(50) NOT NULL DEFAULT 'gouravi',
        userId VARCHAR(50) NOT NULL,
        username VARCHAR(190) NOT NULL,
        password VARCHAR(255) NOT NULL,
        displayPassword VARCHAR(255) NULL,
        role VARCHAR(50) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_role_clinic (userId, role, clinic_id)
      )
    `);

    // ─────────────────────────────────────────────────────────────
    // Migration: ensure clinic_id column exists in legacy tables
    // ─────────────────────────────────────────────────────────────
    const legacyTables = [
      'admins','doctors','patients','appointments','receptionists',
      'pharmacists','medicines','prescriptions','dental_chart',
      'medical_history','notifications','user_credentials'
    ];
    for (const t of legacyTables) {
      await ensureColumn(t, 'clinic_id', "VARCHAR(50) NOT NULL DEFAULT 'gouravi'");
    }

    // ─── Seed: Master clinic records ─────────────────────────────
    await pool.query(`
      INSERT IGNORE INTO clinics (id, name, short_name, tagline, address, city, phone, email, working_hours, established, logo_letter, primary_color, accent_color)
      VALUES
        ('gouravi', 'GowraVi Facio-Dental Clinic', 'GowraVi', 'Excellence in Dental Care',
         '2nd Main 3rd Cross Rd, MCC B Block, Kuvempu Nagar, Davanagere, Karnataka 577004',
         'Davanagere', '+91 98765 43210', 'info@gouravi.aradhyanextgenlabs.space',
         '4:30 PM – 9:00 PM', '1999', 'G', 'hsl(173, 80%, 36%)', 'hsl(45, 90%, 55%)'),
        ('aradhya', 'Aradhya Dental Clinic', 'Aradhya', 'Your Smile, Our Pride',
         '1st Floor, Sai Complex, PB Road, Davanagere, Karnataka 577002',
         'Davanagere', '+91 90123 45678', 'info@aradhyadental.aradhyanextgenlabs.space',
         '9:00 AM – 1:00 PM, 4:00 PM – 8:00 PM', '2015', 'A', 'hsl(232, 70%, 50%)', 'hsl(38, 95%, 55%)')
    `);

    // ─── Seed: Super Admin ────────────────────────────────────────
    const superAdminHash = bcrypt.hashSync('superadmin123', 10);
    await pool.query(
      `INSERT IGNORE INTO super_admins (name, email, password) VALUES (?, ?, ?)`,
      ['Platform Super Admin', 'superadmin@aradhyanextgenlabs.space', superAdminHash]
    );

    // ─── Seed: GowraVi clinic doctors ────────────────────────────
    await pool.query(`
      INSERT IGNORE INTO doctors (id, clinic_id, name, specialization, qualification, experience, workingHoursStart, workingHoursEnd, slotDuration)
      VALUES
        ('anita', 'gouravi', 'Dr. Anita Sharma', 'General Dentistry', 'BDS, MDS', '8 years', '04:30 PM', '09:00 PM', 30),
        ('rajesh', 'gouravi', 'Dr. Rajesh Kumar', 'Orthodontics', 'BDS, MDS (Ortho)', '10 years', '04:30 PM', '09:00 PM', 30)
    `);

    // ─── Seed: Aradhya clinic doctors ─────────────────────────────
    await pool.query(`
      INSERT IGNORE INTO doctors (id, clinic_id, name, specialization, qualification, experience, workingHoursStart, workingHoursEnd, slotDuration)
      VALUES
        ('priya', 'aradhya', 'Dr. Priya Sharma', 'Cosmetic Dentistry', 'BDS, MDS (Cosmetic)', '12 years', '09:00 AM', '01:00 PM', 30),
        ('vikram', 'aradhya', 'Dr. Vikram Nair', 'Implantology', 'BDS, MDS, FICOI', '8 years', '04:00 PM', '08:00 PM', 30)
    `);

    const defaultAdminHash = bcrypt.hashSync('admin123', 10);
    const defaultHash = bcrypt.hashSync('password123', 10);

    // ─── Seed: GowraVi admin ─────────────────────────────────────
    await pool.query(
      `INSERT IGNORE INTO admins (clinic_id, name, email, password) VALUES (?, ?, ?, ?)`,
      ['gouravi', 'GowraVi Admin', 'admin@smilecare.in', defaultAdminHash]
    );

    // ─── Seed: Aradhya admin ──────────────────────────────────────
    await pool.query(
      `INSERT IGNORE INTO admins (clinic_id, name, email, password) VALUES (?, ?, ?, ?)`,
      ['aradhya', 'Aradhya Admin', 'admin@aradhyadental.in', defaultAdminHash]
    );

    // ─── Seed: GowraVi receptionist & pharmacist ─────────────────
    await pool.query(`
      INSERT IGNORE INTO receptionists (id, clinic_id, name, email, avatar, role)
      VALUES ('s1', 'gouravi', 'Meera Kulkarni', 'meera@staff.smilecare.in', '👩‍💼', 'Receptionist')
    `);

    await pool.query(`
      INSERT IGNORE INTO pharmacists (id, clinic_id, name, email, password)
      VALUES ('ph1', 'gouravi', 'Ravi Shankar', 'ravi@smilecare.in', ?)
    `, [defaultHash]);

    // ─── Seed: Aradhya receptionist & pharmacist ──────────────────
    await pool.query(`
      INSERT IGNORE INTO receptionists (id, clinic_id, name, email, avatar, role)
      VALUES ('s2', 'aradhya', 'Sunita Rao', 'sunita@staff.aradhyadental.in', '👩‍⚕️', 'Receptionist')
    `);

    await pool.query(`
      INSERT IGNORE INTO pharmacists (id, clinic_id, name, email, password)
      VALUES ('ph2', 'aradhya', 'Kiran Bhat', 'kiran@aradhyadental.in', ?)
    `, [defaultHash]);

    // ─── Seed: Sequences ─────────────────────────────────────────
    await pool.query(`
      INSERT IGNORE INTO sequences (clinic_id, name, current_value)
      VALUES ('gouravi', 'appointment_id', 1100), ('aradhya', 'appointment_id', 2100)
    `);

    // ─── Seed: Medicines (shared template per clinic) ─────────────
    const medicines = [
      ['m1','Paracetamol 500mg','Tablet',25.00,500,'2027-06-15'],
      ['m2','Ibuprofen 400mg','Tablet',35.00,320,'2027-08-20'],
      ['m3','Amoxicillin 500mg','Capsule',60.00,200,'2027-03-10'],
      ['m4','Azithromycin 250mg','Tablet',80.00,150,'2027-05-25'],
      ['m5','Dolo 650','Tablet',30.00,600,'2027-09-12'],
      ['m6','Metronidazole 400mg','Tablet',40.00,220,'2027-05-14'],
      ['m7','Clindamycin 300mg','Capsule',95.00,160,'2027-09-28'],
      ['m8','Dental Pain Relief Gel','Gel',150.00,100,'2027-08-08'],
    ];

    for (const clinic of ['gouravi', 'aradhya']) {
      for (const [id, name, type, price, stock, expiry] of medicines) {
        await pool.query(
          `INSERT IGNORE INTO medicines (id, clinic_id, name, type, price, stock, expiry)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [`${id}-${clinic}`, clinic, name, type, price, stock, expiry]
        );
      }
    }

    // ─── Sync User Credentials (all roles, both clinics) ─────────
    try {
      console.log('db.migration: Syncing user credentials for all clinics...');

      // Admins → user_credentials
      await pool.query(`
        INSERT INTO user_credentials (clinic_id, userId, username, password, displayPassword, role)
        SELECT clinic_id, CAST(id AS CHAR), email, password, 'admin123', 'admin' FROM admins
        ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password)
      `);

      // Doctors → user_credentials
      await pool.query(`
        INSERT INTO user_credentials (clinic_id, userId, username, password, displayPassword, role)
        SELECT clinic_id, id, COALESCE(email, CONCAT(id, '@smilecare.in')), COALESCE(password, ?), 'password123', 'doctor'
        FROM doctors
        ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password)
      `, [defaultHash]);

      // Receptionists → user_credentials
      await pool.query(`
        INSERT INTO user_credentials (clinic_id, userId, username, password, displayPassword, role)
        SELECT clinic_id, id, COALESCE(email, CONCAT(id, '@staff.smilecare.in')), COALESCE(password, ?), 'password123', 'staff'
        FROM receptionists
        ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password)
      `, [defaultHash]);

      // Pharmacists → user_credentials
      await pool.query(`
        INSERT INTO user_credentials (clinic_id, userId, username, password, displayPassword, role)
        SELECT clinic_id, id, COALESCE(email, CONCAT(id, '@pharmacy.smilecare.in')), COALESCE(password, ?), 'password123', 'pharmacist'
        FROM pharmacists
        ON DUPLICATE KEY UPDATE username = VALUES(username), password = VALUES(password)
      `, [defaultHash]);

      console.log('db.migration: Credentials sync complete.');
    } catch (migErr) {
      console.error('db.error: Credentials sync failed:', migErr.message);
    }

    console.log('db.status: All tables ready. Multi-clinic schema active. Clinics: gouravi, aradhya');
  } catch (error) {
    console.error('db.error: Failed to initialize tables:', error.message, '| code:', error.code);
    throw error;
  }
};

const testDatabaseConnection = async () => {
  if (!hasRequiredDbConfig) throw dbConfigError;
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.query('SELECT 1 AS db_ok');
    console.log('db.status: MySQL connection established');
  } catch (error) {
    console.error('db.error: Failed to connect to MySQL:', error.message);
    throw error;
  } finally {
    if (connection) connection.release();
  }
};

module.exports = { pool, initializeDatabase, testDatabaseConnection, hasRequiredDbConfig, dbConfigError };
