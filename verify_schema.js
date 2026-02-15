import { pool } from './server/db.js';

async function checkSchema() {
    try {
        const [columns] = await pool.query('SHOW COLUMNS FROM tasks');
        console.log('Columns in tasks table:', columns.map(c => c.Field));
        process.exit(0);
    } catch (err) {
        console.error('Error checking schema:', err);
        process.exit(1);
    }
}

checkSchema();
