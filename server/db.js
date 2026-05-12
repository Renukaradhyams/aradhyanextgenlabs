const Database = require('better-sqlite3');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const dbPath = process.env.DB_PATH || path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Enable WAL mode
db.pragma('journal_mode = WAL');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    specialization TEXT NOT NULL,
    qualification TEXT,
    experience TEXT,
    image TEXT,
    workingHoursStart TEXT,
    workingHoursEnd TEXT,
    slotDuration INTEGER DEFAULT 30
  );

  CREATE TABLE IF NOT EXISTS patients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    age INTEGER,
    gender TEXT,
    address TEXT,
    bloodGroup TEXT,
    status TEXT DEFAULT 'Active',
    registeredDate TEXT
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    patientId TEXT,
    patientName TEXT NOT NULL,
    patientPhone TEXT,
    patientEmail TEXT,
    doctorId TEXT NOT NULL,
    doctorName TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    timeSlot TEXT NOT NULL,
    treatmentType TEXT NOT NULL,
    status TEXT DEFAULT 'Scheduled',
    notes TEXT,
    reminderSent INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (doctorId) REFERENCES doctors(id)
  );

  CREATE TABLE IF NOT EXISTS medical_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patientId TEXT NOT NULL,
    condition TEXT NOT NULL,
    notes TEXT,
    date TEXT NOT NULL,
    FOREIGN KEY (patientId) REFERENCES patients(id)
  );

  CREATE TABLE IF NOT EXISTS dental_charts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patientId TEXT NOT NULL,
    toothId TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'normal',
    treatment TEXT,
    notes TEXT,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(patientId, toothId),
    FOREIGN KEY (patientId) REFERENCES patients(id)
  );
`);

const ensureColumn = (tableName, columnName, definition) => {
  const tableInfo = db.prepare(`PRAGMA table_info(${tableName})`).all();
  const columnNames = tableInfo.map((col) => col.name);

  if (!columnNames.includes(columnName)) {
    console.log(`Migrating ${tableName} table: Adding ${columnName} column...`);
    db.prepare(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`).run();
  }
};

// Migration: Check and add missing columns for legacy SQLite schemas
try {
  ensureColumn('patients', 'status', "TEXT DEFAULT 'Active'");
  ensureColumn('patients', 'registeredDate', "TEXT DEFAULT (date('now'))");

  ensureColumn('appointments', 'patientId', 'TEXT');
  ensureColumn('appointments', 'time', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('appointments', 'timeSlot', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('appointments', 'treatmentType', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('appointments', 'status', "TEXT DEFAULT 'Scheduled'");
  ensureColumn('appointments', 'notes', 'TEXT');
  ensureColumn('appointments', 'reminderSent', 'INTEGER DEFAULT 0');
  ensureColumn('appointments', 'createdAt', 'DATETIME DEFAULT CURRENT_TIMESTAMP');
} catch (error) {
  console.error('Migration failed:', error);
}

// Seed minimal baseline data (idempotent)
try {
  const bcrypt = require('bcryptjs');
  const adminHash = bcrypt.hashSync('admin123', 10);

  db.prepare(`
    INSERT OR IGNORE INTO doctors (id, name, specialization, qualification, experience, image, workingHoursStart, workingHoursEnd, slotDuration)
    VALUES
      ('priya', 'Dr. Priya Sharma', 'General Dentistry', 'BDS', '8 years', '', '09:00', '17:00', 30),
      ('rajesh', 'Dr. Rajesh Kumar', 'Orthodontics', 'MDS', '10 years', '', '09:00', '17:00', 30)
  `).run();

  db.prepare(`
    INSERT OR IGNORE INTO admins (email, name, password)
    VALUES ('admin@smilecare.in', 'Gouravi Admin', ?)
  `).run(adminHash);

  db.prepare(`
    INSERT OR IGNORE INTO patients (id, name, email, phone, status, registeredDate)
    VALUES
      ('P-1001', 'Rahul Mehta', 'rahul@example.com', '+91 9876511111', 'Active', date('now')),
      ('P-1002', 'Sneha Patel', 'sneha@example.com', '+91 9876522222', 'Active', date('now'))
  `).run();
} catch (error) {
  console.error('Seed baseline data failed:', error.message);
}

module.exports = db;
