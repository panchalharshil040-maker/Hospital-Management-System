const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const auth = require('../middleware/auth');

// Register Patient
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existing = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const id = 'p' + Date.now();
    const hashed = await bcrypt.hash(password, 10);
    const joinedAt = new Date().toISOString().slice(0, 10);

    // Insert user record
    await db.query(
      `INSERT INTO users (id, name, email, password, role, phone, joinedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, name, email, hashed, 'patient', phone || null, joinedAt]
    );

    // Insert patient specific record
    await db.query(
      `INSERT INTO patients (id, name, email, phone, dob, gender, bloodGroup, address, emergencyContact, allergies, status, registeredAt, lastVisit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, email, phone || null, '', '', 'O+', '', '', JSON.stringify([]), 'active', joinedAt, '—']
    );

    const token = jwt.sign({ id, name, email, role: 'patient' }, process.env.JWT_SECRET || 'medicare_super_secret_token_key_123!', { expiresIn: '7d' });
    res.status(201).json({ token, user: { id, name, email, role: 'patient', phone, joinedAt } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Your account has been suspended. Please contact administration.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Update lastLogin
    const lastLogin = new Date().toISOString().slice(0, 10);
    await db.query('UPDATE users SET lastLogin = ? WHERE id = ?', [lastLogin, user.id]);

    const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, process.env.JWT_SECRET || 'medicare_super_secret_token_key_123!', { expiresIn: '7d' });
    const { password: _, ...safeUser } = user;
    res.json({ token, user: { ...safeUser, lastLogin } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// Get Current User Profile
router.get('/me', auth, async (req, res) => {
  try {
    const user = await db.get('SELECT id, name, email, role, avatar, specialization, department, phone, joinedAt, lastLogin FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// Update Profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, phone, dob, gender, bloodGroup, address, emergencyContact, allergies } = req.body;

    // Update users table name & phone
    await db.query('UPDATE users SET name = ?, phone = ? WHERE id = ?', [name, phone, req.user.id]);

    // If patient, update patients table
    if (req.user.role === 'patient') {
      const patient = await db.get('SELECT * FROM patients WHERE id = ?', [req.user.id]);
      if (patient) {
        await db.query(
          `UPDATE patients SET name = ?, phone = ?, dob = ?, gender = ?, bloodGroup = ?, address = ?, emergencyContact = ?, allergies = ? WHERE id = ?`,
          [name, phone, dob || '', gender || '', bloodGroup || 'O+', address || '', emergencyContact || '', JSON.stringify(allergies || []), req.user.id]
        );
      }
    }

    const updated = await db.get('SELECT id, name, email, role, avatar, specialization, department, phone, joinedAt, lastLogin FROM users WHERE id = ?', [req.user.id]);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// Forgot Password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      // Do not reveal user existence for security
      return res.json({ message: 'If the email exists in our system, a password reset link has been sent.' });
    }

    const crypto = require('crypto');
    const token = crypto.randomBytes(20).toString('hex');
    const expiry = Date.now() + 3600000; // 1 hour expiry

    await db.query('UPDATE users SET resetToken = ?, resetTokenExpiry = ? WHERE id = ?', [token, String(expiry), user.id]);

    const resetLink = `http://localhost:5174/reset-password/${token}`;
    console.log('\n=======================================');
    console.log(`PASSWORD RESET REQUEST FOR: ${email}`);
    console.log(`Reset Link: ${resetLink}`);
    console.log('=======================================\n');

    res.json({ message: 'If the email exists in our system, a password reset link has been sent.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ message: 'Token and password are required' });
    }

    const user = await db.get('SELECT * FROM users WHERE resetToken = ?', [token]);
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    const expiry = parseInt(user.resetTokenExpiry) || 0;
    if (Date.now() > expiry) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    const hashed = await bcrypt.hash(password, 10);
    await db.query('UPDATE users SET password = ?, resetToken = NULL, resetTokenExpiry = NULL WHERE id = ?', [hashed, user.id]);

    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

module.exports = router;
