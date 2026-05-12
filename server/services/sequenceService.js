const { pool } = require('../config/db');

/**
 * Gets the next sequential ID for a given sequence name.
 * @param {string} name The name of the sequence (e.g., 'appointment_id')
 * @param {string} prefix Optional prefix (e.g., 'SMC')
 * @returns {Promise<string>} The generated sequential ID
 */
const getNextId = async (name, prefix = 'SMC') => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Increment and get the new value
    await connection.query(
      'UPDATE sequences SET current_value = current_value + 1 WHERE name = ?',
      [name]
    );

    const [rows] = await connection.query(
      'SELECT current_value FROM sequences WHERE name = ?',
      [name]
    );

    if (rows.length === 0) {
      throw new Error(`Sequence '${name}' not found.`);
    }

    const value = rows[0].current_value;
    await connection.commit();

    // Format: PREFIX-VALUE (padded to 4 digits e.g. SMC-1101)
    return `${prefix}-${value.toString().padStart(4, '0')}`;
  } catch (error) {
    await connection.rollback();
    console.error(`sequence.error: Failed to get next ID for ${name}:`, error.message);
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = { getNextId };
