import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from './db.js';
import { authenticateToken } from './authMiddleware.js';
import { sendTwoFactorEmail } from './emailService.js';

const app = express();
const port = 3001;
const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key';

// Middleware
app.use(cors());
app.use(express.json());

// Global Request Logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Auth Routes

// Register
app.post('/api/register', async (req, res) => {
    const { username, password, email } = req.body;

    if (!username || !password || !email) {
        return res.status(400).json({ error: 'Username, email, and password required' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );
        res.status(201).json({ message: 'User created' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Username or Email already exists' });
        }
        res.status(500).json({ error: err.message });
    }
});

// Login (Step 1: Validate creds & send 2FA)
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        const user = rows[0];

        if (!user) {
            return res.status(400).json({ error: 'User not found' });
        }

        if (await bcrypt.compare(password, user.password_hash)) {
            // Generate 6-digit code
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

            // Save to DB
            await pool.query(
                'UPDATE users SET two_factor_code = ?, two_factor_expires = ? WHERE id = ?',
                [code, expires, user.id]
            );

            // Send Email
            await sendTwoFactorEmail(user.email, code);

            // Return temp token (payload: id only, short life)
            // We use a different secret or structure to distinguish from full access token?
            // Or just return a flag "2fa_required" and the user's ID (signed)?
            // For simplicity, we'll return a temp JWT that doesn't work for /api/tasks but only for /api/verify-2fa

            const tempToken = jwt.sign({ id: user.id, isTemp: true }, SECRET_KEY, { expiresIn: '10m' });

            res.json({ message: '2FA code sent', tempToken, userId: user.id });
        } else {
            res.status(403).json({ error: 'Invalid password' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Multer Config
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir)
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname))
    }
});
const upload = multer({ storage: storage });

// Serve static files
app.use('/uploads', express.static(uploadDir));

// ... existing code ...

// Verify 2FA (Step 2)
app.post('/api/verify-2fa', async (req, res) => {
    const { userId, code } = req.body;

    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
        const user = rows[0];

        if (!user || !user.two_factor_code) {
            return res.status(400).json({ error: 'Invalid request' });
        }

        if (user.two_factor_code !== code) {
            return res.status(400).json({ error: 'Invalid code' });
        }

        if (new Date() > new Date(user.two_factor_expires)) {
            return res.status(400).json({ error: 'Code expired' });
        }

        // Clear code
        await pool.query('UPDATE users SET two_factor_code = NULL, two_factor_expires = NULL WHERE id = ?', [user.id]);

        // Issue full token with profile info
        const token = jwt.sign({
            id: user.id,
            username: user.username,
            full_name: user.full_name,
            profile_pic: user.profile_pic
        }, SECRET_KEY, { expiresIn: '1h' });

        res.json({
            token,
            username: user.username,
            full_name: user.full_name,
            profile_pic: user.profile_pic
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get User Profile
app.get('/api/user/profile', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, username, email, full_name, profile_pic FROM users WHERE id = ?', [req.user.id]);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update User Profile
app.put('/api/user/profile', authenticateToken, upload.single('profile_pic'), async (req, res) => {
    console.log("Profile update request received");
    console.log("Body:", req.body);
    console.log("File:", req.file);

    const { full_name, username, email, password } = req.body;
    const userId = req.user.id;
    let newProfilePic = null;

    if (req.file) {
        newProfilePic = `/uploads/${req.file.filename}`;
    }

    try {
        // Build query
        const fields = [];
        const values = [];

        if (full_name !== undefined) { fields.push('full_name = ?'); values.push(full_name); }
        if (username !== undefined) { fields.push('username = ?'); values.push(username); }
        if (email !== undefined) { fields.push('email = ?'); values.push(email); }
        if (newProfilePic) { fields.push('profile_pic = ?'); values.push(newProfilePic); }

        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            fields.push('password_hash = ?');
            values.push(hashedPassword);
        }

        if (fields.length === 0) return res.json({ message: 'No changes' });

        values.push(userId);

        await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);

        // Fetch updated user
        const [rows] = await pool.query('SELECT id, username, email, full_name, profile_pic FROM users WHERE id = ?', [userId]);
        const updatedUser = rows[0];

        res.json({ message: 'Profile updated', user: updatedUser });

    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Username or Email already taken' });
        }
        res.status(500).json({ error: err.message });
    }
});

// Protected Task Routes

// Get all tasks for logged-in user
app.get('/api/tasks', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM tasks WHERE user_id = ?', [req.user.id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create Task
app.post('/api/tasks', authenticateToken, async (req, res) => {
    const { title, description, due_date } = req.body;
    if (!title) return res.status(400).json({ error: 'Title required' });

    const newTask = {
        id: uuidv4(),
        title,
        description: description || '',
        due_date: due_date || null,
        status: 'todo',
        user_id: req.user.id
    };

    try {
        await pool.query(
            'INSERT INTO tasks (id, title, description, due_date, status, user_id) VALUES (?, ?, ?, ?, ?, ?)',
            [newTask.id, newTask.title, newTask.description, newTask.due_date, newTask.status, newTask.user_id]
        );
        res.status(201).json(newTask);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Task
app.put('/api/tasks/:id', authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { status, title, description, due_date } = req.body;

    try {
        // Build query dynamically based on what's provided
        const fields = [];
        const values = [];

        if (status !== undefined) { fields.push('status = ?'); values.push(status); }
        if (title !== undefined) { fields.push('title = ?'); values.push(title); }
        if (description !== undefined) { fields.push('description = ?'); values.push(description); }
        if (due_date !== undefined) { fields.push('due_date = ?'); values.push(due_date); }

        if (fields.length === 0) return res.json({ message: 'No changes' });

        values.push(id);
        values.push(req.user.id); // Ensure user owns the task

        const query = `UPDATE tasks SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`;

        const [result] = await pool.query(query, values);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Task not found or unauthorized' });
        }

        res.json({ message: 'Task updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a task
app.delete('/api/tasks/:id', authenticateToken, async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const [result] = await pool.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Task not found or unauthorized' });
        }
        res.json({ message: 'Task deleted', changes: result.affectedRows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
