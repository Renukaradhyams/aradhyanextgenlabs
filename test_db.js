const mysql = require('mysql2/promise');
const pool = mysql.createPool({ 
  host: 'localhost', 
  user: 'u510366842_smilecare_user', 
  password: 'Smilecare@2026', 
  database: 'u510366842_smilecare' 
}); 

async function run() {
  try {
    await pool.query("DELETE FROM patients WHERE id IN ('P-1001', 'P-1002')");
    await pool.query("DELETE FROM appointments WHERE id = 'A-DEMO001'");
    console.log('Deleted dummy patients and appointments');
  } catch(e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}

run();
