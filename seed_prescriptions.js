// Seed script: adds sample prescriptions to the database
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'u510366842_smilecare_user',
  password: 'Smilecare@2026',
  database: 'u510366842_smilecare',
});

async function seed() {
  try {
    // First get real patient and doctor IDs from the DB
    const [patients] = await pool.query('SELECT id, name FROM patients LIMIT 5');
    const [doctors] = await pool.query('SELECT id, name FROM doctors LIMIT 2');

    if (patients.length === 0) {
      console.log('No patients found — skipping prescription seed.');
      process.exit(0);
    }

    if (doctors.length === 0) {
      console.log('No doctors found — skipping prescription seed.');
      process.exit(0);
    }

    const sampleMedicines = [
      [{ name: 'Amoxicillin 500mg', dosage: '1 tablet 3x daily', duration: '5 days', quantity: 15, price: 8 }],
      [{ name: 'Ibuprofen 400mg', dosage: '1 tablet after meals', duration: '3 days', quantity: 9, price: 5 }, { name: 'Paracetamol 500mg', dosage: '1 tablet if needed', duration: '3 days', quantity: 9, price: 3 }],
      [{ name: 'Chlorhexidine Mouthwash', dosage: 'Rinse 30ml twice daily', duration: '7 days', quantity: 1, price: 85 }],
      [{ name: 'Metronidazole 400mg', dosage: '1 tablet 2x daily', duration: '5 days', quantity: 10, price: 6 }, { name: 'Vitamin C 500mg', dosage: '1 tablet daily', duration: '30 days', quantity: 30, price: 2 }],
      [{ name: 'Diclophenac Gel', dosage: 'Apply on affected area 3x daily', duration: '5 days', quantity: 1, price: 85 }],
    ];

    const prescriptions = [];
    const now = new Date();

    sampleMedicines.forEach((meds, idx) => {
      const patient = patients[idx % patients.length];
      const doctor = doctors[idx % doctors.length];
      const daysAgo = idx * 3;
      const date = new Date(now);
      date.setDate(date.getDate() - daysAgo);
      const dateStr = date.toISOString().split('T')[0];
      const totalAmount = meds.reduce((sum, m) => sum + m.quantity * m.price, 0);
      const statuses = ['Pending', 'Prepared', 'Dispensed', 'Pending', 'Dispensed'];

      prescriptions.push({
        id: `rx-seed-${Date.now()}-${idx}`,
        patientId: patient.id,
        patientName: patient.name,
        doctorId: doctor.id,
        doctorName: doctor.name,
        date: dateStr,
        medicines: JSON.stringify(meds),
        totalAmount,
        status: statuses[idx],
        notes: `Prescribed after dental procedure on ${dateStr}`,
      });
    });

    // Add the patientName/doctorName columns if missing
    try {
      await pool.query('ALTER TABLE prescriptions ADD COLUMN patientName VARCHAR(120) NULL');
      console.log('Added patientName column');
    } catch (e) { /* column already exists */ }

    try {
      await pool.query('ALTER TABLE prescriptions ADD COLUMN doctorName VARCHAR(120) NULL');
      console.log('Added doctorName column');
    } catch (e) { /* column already exists */ }

    try {
      await pool.query('ALTER TABLE prescriptions ADD COLUMN notes TEXT NULL');
      console.log('Added notes column');
    } catch (e) { /* already exists */ }

    for (const rx of prescriptions) {
      await pool.query(
        `INSERT IGNORE INTO prescriptions 
         (id, patientId, patientName, doctorId, doctorName, date, medicines, totalAmount, status, notes) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [rx.id, rx.patientId, rx.patientName, rx.doctorId, rx.doctorName, rx.date, rx.medicines, rx.totalAmount, rx.status, rx.notes]
      );
    }

    console.log(`✅ Successfully seeded ${prescriptions.length} prescriptions`);
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    process.exit(0);
  }
}

seed();
