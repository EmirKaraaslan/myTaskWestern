import { pool } from './server/db.js';

async function checkUsersSchema() {
    try {
        const [columns] = await pool.query('SHOW COLUMNS FROM users');
        console.log('Columns in users table:', columns.map(c => c.Field));
        process.exit(0);
    } catch (err) {
        console.error('Error checking schema:', err);
        process.exit(1);
    }
}

checkUsersSchema();
