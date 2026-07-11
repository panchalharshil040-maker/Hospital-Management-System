const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// --- DOCTORS ---
router.get('/doctors', async (req, res) => {
  try {
    const list = await db.all('SELECT * FROM doctors');
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/doctors', auth, async (req, res) => {
  try {
    const d = req.body;
    const id = d.id || 'doc' + Date.now();
    await db.query(
      `INSERT INTO doctors (id, name, email, phone, specialization, department, experience, rating, patients, consultationFee, availability, education, status, joinedAt, nextSlot) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, d.name, d.email, d.phone, d.specialization, d.department, parseInt(d.experience) || 0, parseFloat(d.rating) || 5.0, parseInt(d.patients) || 0, parseInt(d.consultationFee) || 100, d.availability || 'Mon-Fri', d.education || '', d.status || 'active', d.joinedAt || new Date().toISOString().slice(0, 10), d.nextSlot || 'Tomorrow']
    );
    // Add user account too
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash('doctor123', 10);
    await db.query(
      `INSERT OR IGNORE INTO users (id, name, email, password, role, specialization, department, phone, joinedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, d.name, d.email, hashed, 'doctor', d.specialization, d.department, d.phone, new Date().toISOString().slice(0, 10)]
    );
    res.status(201).json({ id, ...d });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/doctors/:id', auth, async (req, res) => {
  try {
    const d = req.body;
    await db.query(
      `UPDATE doctors SET name=?, email=?, phone=?, specialization=?, department=?, experience=?, consultationFee=?, availability=?, education=?, status=? WHERE id=?`,
      [d.name, d.email, d.phone, d.specialization, d.department, parseInt(d.experience) || 0, parseInt(d.consultationFee) || 100, d.availability, d.education, d.status, req.params.id]
    );
    await db.query(`UPDATE users SET name=?, email=?, phone=?, specialization=?, department=? WHERE id=?`, [d.name, d.email, d.phone, d.specialization, d.department, req.params.id]);
    res.json({ id: req.params.id, ...d });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/doctors/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM doctors WHERE id=?', [req.params.id]);
    await db.query('DELETE FROM users WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- PATIENTS ---
router.get('/patients', async (req, res) => {
  try {
    const list = await db.all('SELECT * FROM patients');
    const parsed = list.map(p => ({ ...p, allergies: JSON.parse(p.allergies || '[]') }));
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/patients', auth, async (req, res) => {
  try {
    const p = req.body;
    const id = p.id || 'p' + Date.now();
    const allergies = p.allergies || [];
    await db.query(
      `INSERT INTO patients (id, name, email, phone, dob, gender, bloodGroup, address, emergencyContact, allergies, status, registeredAt, lastVisit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, p.name, p.email, p.phone, p.dob || '', p.gender || '', p.bloodGroup || 'O+', p.address || '', p.emergencyContact || '', JSON.stringify(allergies), p.status || 'active', p.registeredAt || new Date().toISOString().slice(0, 10), p.lastVisit || '—']
    );
    // Add user account too
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash('patient123', 10);
    await db.query(
      `INSERT OR IGNORE INTO users (id, name, email, password, role, phone, joinedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, p.name, p.email, hashed, 'patient', p.phone, new Date().toISOString().slice(0, 10)]
    );
    res.status(201).json({ id, ...p, allergies });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/patients/:id', auth, async (req, res) => {
  try {
    const p = req.body;
    const allergies = p.allergies || [];
    await db.query(
      `UPDATE patients SET name=?, email=?, phone=?, dob=?, gender=?, bloodGroup=?, address=?, emergencyContact=?, allergies=?, status=? WHERE id=?`,
      [p.name, p.email, p.phone, p.dob, p.gender, p.bloodGroup, p.address, p.emergencyContact, JSON.stringify(allergies), p.status, req.params.id]
    );
    await db.query(`UPDATE users SET name=?, email=?, phone=? WHERE id=?`, [p.name, p.email, p.phone, req.params.id]);
    res.json({ id: req.params.id, ...p, allergies });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/patients/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM patients WHERE id=?', [req.params.id]);
    await db.query('DELETE FROM users WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- APPOINTMENTS ---
router.get('/appointments', async (req, res) => {
  try {
    const list = await db.all('SELECT * FROM appointments');
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/appointments', auth, async (req, res) => {
  try {
    const a = req.body;
    const id = 'a' + Date.now();
    const pat = await db.get('SELECT name FROM patients WHERE id=?', [a.patientId || req.user.id]);
    const doc = await db.get('SELECT name, department, consultationFee FROM doctors WHERE id=?', [a.doctorId]);

    const patientName = pat ? pat.name : (a.patientName || req.user.name);
    const doctorName = doc ? doc.name : (a.doctorName || '—');
    const department = doc ? doc.department : (a.department || '—');
    const fee = doc ? doc.consultationFee : (a.fee || 150);

    await db.query(
      `INSERT INTO appointments (id, patientId, patientName, doctorId, doctorName, department, date, time, type, status, fee, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, a.patientId || req.user.id, patientName, a.doctorId, doctorName, department, a.date, a.time, a.type || 'Consultation', 'pending', fee, a.notes || '']
    );

    // Create a corresponding bill
    const invoiceNo = 'INV-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-4);
    const billItems = [{ description: `${a.type || 'Consultation'} Fee`, amount: fee }];
    await db.query(
      `INSERT INTO bills (id, invoiceNo, patientId, patientName, appointmentId, date, items, total, paid, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [`b${id}`, invoiceNo, a.patientId || req.user.id, patientName, id, a.date, JSON.stringify(billItems), fee, 0, 'unpaid']
    );

    res.status(201).json({ id, patientId: a.patientId || req.user.id, patientName, doctorId: a.doctorId, doctorName, department, date: a.date, time: a.time, type: a.type, status: 'pending', fee, notes: a.notes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/appointments/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    await db.query('UPDATE appointments SET status=? WHERE id=?', [status, req.params.id]);

    // Update corresponding patient record's lastVisit if completed
    if (status === 'completed') {
      const appt = await db.get('SELECT patientId, date FROM appointments WHERE id=?', [req.params.id]);
      if (appt) {
        await db.query('UPDATE patients SET lastVisit=? WHERE id=?', [appt.date, appt.patientId]);
      }
    }

    res.json({ id: req.params.id, status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- PRESCRIPTIONS ---
router.get('/prescriptions', async (req, res) => {
  try {
    const list = await db.all('SELECT * FROM prescriptions');
    const parsed = list.map(r => ({ ...r, medicines: JSON.parse(r.medicines || '[]') }));
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/prescriptions', auth, async (req, res) => {
  try {
    const r = req.body;
    const id = 'rx' + Date.now();
    const medicines = r.medicines || [];

    const appt = await db.get('SELECT patientId, patientName, doctorId, doctorName, date FROM appointments WHERE id=?', [r.appointmentId]);
    const patientId = appt ? appt.patientId : r.patientId;
    const patientName = appt ? appt.patientName : r.patientName;
    const doctorId = appt ? appt.doctorId : req.user.id;
    const doctorName = appt ? appt.doctorName : req.user.name;

    await db.query(
      `INSERT INTO prescriptions (id, appointmentId, patientId, patientName, doctorId, doctorName, date, diagnosis, medicines, notes, followUpDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, r.appointmentId || null, patientId, patientName, doctorId, doctorName, r.date || new Date().toISOString().slice(0, 10), r.diagnosis, JSON.stringify(medicines), r.notes || '', r.followUpDate || null]
    );

    // If prescription has medicine, simulate decrementing stock
    for (const m of medicines) {
      const dbMed = await db.get('SELECT stock FROM medicines WHERE name=?', [m.name]);
      if (dbMed) {
        const qty = parseInt(m.dosage) || 1;
        const newStock = Math.max(0, dbMed.stock - qty);
        const status = newStock === 0 ? 'out-of-stock' : newStock < 20 ? 'low-stock' : 'in-stock';
        await db.query('UPDATE medicines SET stock=?, status=? WHERE name=?', [newStock, status, m.name]);
      }
    }

    res.status(201).json({ id, ...r, patientId, patientName, doctorId, doctorName, medicines });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- BILLING ---
router.get('/bills', async (req, res) => {
  try {
    const list = await db.all('SELECT * FROM bills');
    const parsed = list.map(b => ({ ...b, items: JSON.parse(b.items || '[]') }));
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/bills/:id/pay', auth, async (req, res) => {
  try {
    const { method, amount } = req.body;
    const bill = await db.get('SELECT * FROM bills WHERE id=?', [req.params.id]);
    if (!bill) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    const newPaid = Math.min(bill.total, bill.paid + (parseFloat(amount) || bill.total));
    const status = newPaid >= bill.total ? 'paid' : newPaid > 0 ? 'partial' : 'unpaid';

    await db.query(
      'UPDATE bills SET paid=?, status=?, method=? WHERE id=?',
      [newPaid, status, method || 'Card', req.params.id]
    );

    res.json({ id: req.params.id, paid: newPaid, status, method });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- MEDICINES ---
router.get('/medicines', async (req, res) => {
  try {
    const list = await db.all('SELECT * FROM medicines');
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/medicines', auth, async (req, res) => {
  try {
    const m = req.body;
    const id = 'm' + Date.now();
    const stock = parseInt(m.stock) || 0;
    const status = stock === 0 ? 'out-of-stock' : stock < 20 ? 'low-stock' : 'in-stock';
    await db.query(
      `INSERT INTO medicines (id, name, category, stock, unit, price, expiry, manufacturer, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, m.name, m.category, stock, m.unit || 'Tablets', parseFloat(m.price) || 0.5, m.expiry || '', m.manufacturer || '', status]
    );
    res.status(201).json({ id, ...m, stock, status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/medicines/:id', auth, async (req, res) => {
  try {
    const m = req.body;
    const stock = parseInt(m.stock) || 0;
    const status = stock === 0 ? 'out-of-stock' : stock < 20 ? 'low-stock' : 'in-stock';
    await db.query(
      `UPDATE medicines SET name=?, category=?, stock=?, unit=?, price=?, expiry=?, manufacturer=?, status=? WHERE id=?`,
      [m.name, m.category, stock, m.unit, parseFloat(m.price) || 0, m.expiry, m.manufacturer, status, req.params.id]
    );
    res.json({ id: req.params.id, ...m, stock, status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/medicines/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM medicines WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- DEPARTMENTS ---
router.get('/departments', async (req, res) => {
  try {
    const list = await db.all('SELECT * FROM departments');
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/departments', auth, async (req, res) => {
  try {
    const d = req.body;
    const id = 'd' + Date.now();
    await db.query(
      `INSERT INTO departments (id, name, description, icon, color, doctorCount, patientCount, head) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, d.name, d.description, d.icon || '🩺', d.color || 'blue', 0, 0, d.head || '—']
    );
    res.status(201).json({ id, ...d });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/departments/:id', auth, async (req, res) => {
  try {
    const d = req.body;
    await db.query(
      `UPDATE departments SET name=?, description=?, icon=?, color=?, head=? WHERE id=?`,
      [d.name, d.description, d.icon, d.color, d.head, req.params.id]
    );
    res.json({ id: req.params.id, ...d });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/departments/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM departments WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- ANALYTICS ---
router.get('/analytics', async (req, res) => {
  try {
    const totalRevRow = await db.get("SELECT SUM(paid) as sum FROM bills");
    const totalApptsRow = await db.get("SELECT COUNT(*) as count FROM appointments");
    const totalDocsRow = await db.get("SELECT COUNT(*) as count FROM doctors");
    const totalPatsRow = await db.get("SELECT COUNT(*) as count FROM patients");

    // Standard static monthly trends matching current REVENUE_DATA structure
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const mockMonthlyData = months.map((m, i) => ({
      month: m,
      revenue: i === 11 ? (totalRevRow.sum || 82000) : [42000, 38000, 55000, 48000, 61000, 57000, 65000, 71000, 63000, 75000, 68000, 82000][i],
      appointments: i === 11 ? (totalApptsRow.count || 325) : [180, 160, 220, 195, 240, 230, 260, 280, 252, 300, 270, 325][i],
      newPatients: [45, 38, 60, 52, 68, 55, 72, 80, 65, 88, 75, 95][i]
    }));

    res.json({
      totals: {
        revenue: totalRevRow.sum || 0,
        appointments: totalApptsRow.count || 0,
        doctors: totalDocsRow.count || 0,
        patients: totalPatsRow.count || 0
      },
      revenueData: mockMonthlyData
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- SYSTEM USERS ---
router.get('/users', auth, async (req, res) => {
  try {
    const list = await db.all('SELECT id, name, email, role, phone, joinedAt, lastLogin, status FROM users');
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/users/:id/role', auth, async (req, res) => {
  try {
    const { role } = req.body;
    await db.query('UPDATE users SET role=? WHERE id=?', [role, req.params.id]);
    res.json({ id: req.params.id, role });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/users/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    if (status !== 'active' && status !== 'suspended') {
      return res.status(400).json({ message: 'Invalid status' });
    }
    await db.query('UPDATE users SET status=? WHERE id=?', [status, req.params.id]);
    res.json({ id: req.params.id, status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/users/invite', auth, async (req, res) => {
  try {
    const { name, email, password, role, phone, specialization, department } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required' });
    }

    const existing = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash(password, 10);
    const joinedAt = new Date().toISOString().slice(0, 10);

    let id = '';
    if (role === 'doctor') {
      id = 'doc' + Date.now();
      await db.query(
        `INSERT INTO doctors (id, name, email, phone, specialization, department, experience, rating, patients, consultationFee, availability, education, status, joinedAt, nextSlot) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, name, email, phone || null, specialization || 'General Medicine', department || 'General Medicine', 0, 5.0, 0, 150, 'Mon-Fri', '', 'active', joinedAt, 'Tomorrow']
      );
    } else if (role === 'patient') {
      id = 'p' + Date.now();
      await db.query(
        `INSERT INTO patients (id, name, email, phone, dob, gender, bloodGroup, address, emergencyContact, allergies, status, registeredAt, lastVisit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, name, email, phone || null, '', '', 'O+', '', '', JSON.stringify([]), 'active', joinedAt, '—']
      );
    } else {
      id = 'u' + Date.now();
    }

    await db.query(
      `INSERT INTO users (id, name, email, password, role, specialization, department, phone, joinedAt, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [id, name, email, hashed, role, specialization || null, department || null, phone || null, joinedAt]
    );

    res.status(201).json({ id, name, email, role, phone, joinedAt, status: 'active' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- MEDICAL RECORDS ---
router.get('/records', auth, async (req, res) => {
  try {
    let list;
    if (req.user.role === 'patient') {
      list = await db.all('SELECT id, patientId, patientName, name, type, date, size, doctor, category FROM medical_records WHERE patientId = ?', [req.user.id]);
    } else {
      list = await db.all('SELECT id, patientId, patientName, name, type, date, size, doctor, category FROM medical_records');
    }
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/records/:id/download', auth, async (req, res) => {
  try {
    const record = await db.get('SELECT fileData, name, type FROM medical_records WHERE id = ?', [req.params.id]);
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }
    if (req.user.role === 'patient') {
      const ownershipCheck = await db.get('SELECT patientId FROM medical_records WHERE id = ?', [req.params.id]);
      if (ownershipCheck.patientId !== req.user.id) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/records', auth, async (req, res) => {
  try {
    const { name, type, size, category, fileData, patientId } = req.body;
    if (!name || !type || !size || !category || !fileData) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const id = 'r' + Date.now();
    const date = new Date().toISOString().slice(0, 10);

    let targetPatientId = req.user.id;
    let targetPatientName = req.user.name;

    if (req.user.role !== 'patient' && patientId) {
      const p = await db.get('SELECT name FROM patients WHERE id = ?', [patientId]);
      if (p) {
        targetPatientId = patientId;
        targetPatientName = p.name;
      }
    }

    const doctorName = req.user.role === 'doctor' ? req.user.name : '—';

    await db.query(
      `INSERT INTO medical_records (id, patientId, patientName, name, type, date, size, doctor, category, fileData) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, targetPatientId, targetPatientName, name, type, date, size, doctorName, category, fileData]
    );

    res.status(201).json({ id, patientId: targetPatientId, patientName: targetPatientName, name, type, date, size, doctor: doctorName, category });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/records/:id', auth, async (req, res) => {
  try {
    if (req.user.role === 'patient') {
      const record = await db.get('SELECT patientId FROM medical_records WHERE id = ?', [req.params.id]);
      if (!record || record.patientId !== req.user.id) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }
    await db.query('DELETE FROM medical_records WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
