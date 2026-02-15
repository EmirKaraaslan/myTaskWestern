import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function setupDatabase() {
  const connectionConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  };

  try {
    const connection = await mysql.createConnection(connectionConfig);
    console.log('Connected to MySQL server.');

    // Create Database
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'task_manager'}`);
    console.log(`Database "${process.env.DB_NAME || 'task_manager'}" created or already exists.`);

    // Switch to database
    await connection.changeUser({ database: process.env.DB_NAME || 'task_manager' });

    // Create Users Table (Updated with email and 2FA)
    // We strive to alter if exists, or just create new. 
    // For simplicity in this script, we'll try to add columns if they don't exist via separate queries or just create table.
    // If the table exists, we'll attempt to ADD COLUMNS.

    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        email VARCHAR(255) UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        two_factor_code VARCHAR(6),
        two_factor_expires TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Attempt to add columns to users table if they don't exist
    try {
      await connection.query("ALTER TABLE users ADD COLUMN email VARCHAR(255) UNIQUE");
    } catch (e) { /* Ignore if exists */ }
    try {
      await connection.query("ALTER TABLE users ADD COLUMN two_factor_code VARCHAR(6)");
    } catch (e) { /* Ignore if exists */ }
    try {
      await connection.query("ALTER TABLE users ADD COLUMN two_factor_expires TIMESTAMP");
    } catch (e) { /* Ignore if exists */ }
    try {
      await connection.query("ALTER TABLE users ADD COLUMN full_name VARCHAR(255)");
    } catch (e) { /* Ignore if exists */ }
    try {
      await connection.query("ALTER TABLE users MODIFY COLUMN profile_pic LONGTEXT");
    } catch (e) {
      // If modify fails (maybe column doesn't exist yet), try adding it as LONGTEXT
      try {
        await connection.query("ALTER TABLE users ADD COLUMN profile_pic LONGTEXT");
      } catch (err) { /* Ignore */ }
    }

    console.log('Table "users" setup (created or updated).');

    // Create Tasks Table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id VARCHAR(36) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        due_date DATETIME,
        status VARCHAR(50) NOT NULL,
        user_id INT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Attempt to add columns to tasks table if they don't exist
    try {
      await connection.query("ALTER TABLE tasks ADD COLUMN description TEXT");
    } catch (e) { /* Ignore if exists */ }
    try {
      await connection.query("ALTER TABLE tasks ADD COLUMN due_date DATETIME");
    } catch (e) { /* Ignore if exists */ }
    try {
      await connection.query("ALTER TABLE tasks ADD COLUMN user_id INT");
      await connection.query("ALTER TABLE tasks ADD FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE");
    } catch (e) { /* Ignore if exists */ }
    console.log('Table "tasks" created or already exists.');

    await connection.end();
    console.log('Setup complete.');
    process.exit(0);

  } catch (err) {
    console.error('Database setup failed:', err.message);
    process.exit(1);
  }
}

setupDatabase();
