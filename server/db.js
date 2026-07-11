const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbPath = path.resolve(__dirname, process.env.DATABASE_FILE || 'hms.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Helper to run queries as promises
const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const get = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const all = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

async function initDb() {
  // Create tables
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      avatar TEXT,
      specialization TEXT,
      department TEXT,
      phone TEXT,
      joinedAt TEXT,
      lastLogin TEXT,
      status TEXT DEFAULT 'active',
      resetToken TEXT,
      resetTokenExpiry TEXT
    )
  `);

  // Migration support for existing sqlite database
  try {
    await query(`ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'`);
  } catch (err) {}
  try {
    await query(`ALTER TABLE users ADD COLUMN resetToken TEXT`);
  } catch (err) {}
  try {
    await query(`ALTER TABLE users ADD COLUMN resetTokenExpiry TEXT`);
  } catch (err) {}

  await query(`
    CREATE TABLE IF NOT EXISTS departments (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      icon TEXT,
      color TEXT,
      doctorCount INTEGER DEFAULT 0,
      patientCount INTEGER DEFAULT 0,
      head TEXT
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS doctors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      specialization TEXT,
      department TEXT,
      experience INTEGER,
      rating REAL,
      patients INTEGER,
      consultationFee INTEGER,
      availability TEXT,
      education TEXT,
      avatar TEXT,
      status TEXT,
      joinedAt TEXT,
      nextSlot TEXT
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      dob TEXT,
      gender TEXT,
      bloodGroup TEXT,
      address TEXT,
      emergencyContact TEXT,
      allergies TEXT, -- JSON string array
      status TEXT,
      registeredAt TEXT,
      lastVisit TEXT
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      patientId TEXT,
      patientName TEXT,
      doctorId TEXT,
      doctorName TEXT,
      department TEXT,
      date TEXT,
      time TEXT,
      type TEXT,
      status TEXT,
      fee INTEGER,
      notes TEXT
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS prescriptions (
      id TEXT PRIMARY KEY,
      appointmentId TEXT,
      patientId TEXT,
      patientName TEXT,
      doctorId TEXT,
      doctorName TEXT,
      date TEXT,
      diagnosis TEXT,
      medicines TEXT, -- JSON string array
      notes TEXT,
      followUpDate TEXT
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS bills (
      id TEXT PRIMARY KEY,
      invoiceNo TEXT,
      patientId TEXT,
      patientName TEXT,
      appointmentId TEXT,
      date TEXT,
      items TEXT, -- JSON string array
      total REAL,
      paid REAL,
      status TEXT,
      method TEXT
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS medicines (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      category TEXT,
      stock INTEGER,
      unit TEXT,
      price REAL,
      expiry TEXT,
      manufacturer TEXT,
      status TEXT
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS medical_records (
      id TEXT PRIMARY KEY,
      patientId TEXT NOT NULL,
      patientName TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      date TEXT NOT NULL,
      size TEXT NOT NULL,
      doctor TEXT NOT NULL,
      category TEXT NOT NULL,
      fileData TEXT NOT NULL
    )
  `);

  // Seed default data if empty
  const userCheck = await get(`SELECT count(*) as count FROM users`);
  if (userCheck.count === 0) {
    console.log('Seeding initial database records...');

    // Users
    const users = [
      { id: '1', name: 'Dr. Sarah Mitchell', email: 'admin@hospital.com', pass: 'admin123', role: 'admin', department: 'Administration', phone: '+1 (555) 000-0001' },
      { id: 'doc1', name: 'Dr. James Wilson', email: 'doctor@hospital.com', pass: 'doctor123', role: 'doctor', department: 'Cardiology', specialization: 'Cardiology', phone: '+1 (555) 000-0002' },
      { id: '3', name: 'Emily Chen', email: 'receptionist@hospital.com', pass: 'recept123', role: 'receptionist', department: 'Front Desk', phone: '+1 (555) 000-0003' },
      { id: 'p1', name: 'John Doe', email: 'patient@hospital.com', pass: 'patient123', role: 'patient', phone: '+1 (555) 000-0004' }
    ];

    for (const u of users) {
      const hashed = await bcrypt.hash(u.pass, 10);
      await query(
        `INSERT INTO users (id, name, email, password, role, specialization, department, phone, joinedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [u.id, u.name, u.email, hashed, u.role, u.specialization || null, u.department || null, u.phone || null, '2023-01-01']
      );
    }

    // Departments
    const depts = [
      { id: 'd1', name: 'Cardiology', description: 'Heart & Vascular Care', icon: '❤️', color: 'red', doctorCount: 5, patientCount: 120, head: 'Dr. James Wilson' },
      { id: 'd2', name: 'Neurology', description: 'Brain & Nervous System', icon: '🧠', color: 'purple', doctorCount: 4, patientCount: 95, head: 'Dr. Priya Patel' },
      { id: 'd3', name: 'Orthopedics', description: 'Bones, Joints & Muscles', icon: '🦴', color: 'blue', doctorCount: 6, patientCount: 150, head: 'Dr. Robert Kim' },
      { id: 'd4', name: 'Pediatrics', description: "Children's Healthcare", icon: '👶', color: 'emerald', doctorCount: 7, patientCount: 200, head: 'Dr. Lisa Brown' },
      { id: 'd5', name: 'Oncology', description: 'Cancer Treatment & Care', icon: '🔬', color: 'orange', doctorCount: 3, patientCount: 80, head: 'Dr. Michael Davis' },
      { id: 'd6', name: 'Dermatology', description: 'Skin, Hair & Nail Care', icon: '🩺', color: 'pink', doctorCount: 4, patientCount: 110, head: 'Dr. Anna Thompson' },
      { id: 'd7', name: 'ENT', description: 'Ear, Nose & Throat', icon: '👂', color: 'yellow', doctorCount: 3, patientCount: 90, head: 'Dr. George Adams' },
      { id: 'd8', name: 'General Surgery', description: 'Surgical Procedures', icon: '🔪', color: 'indigo', doctorCount: 8, patientCount: 175, head: 'Dr. Susan Clark' },
    ];
    for (const d of depts) {
      await query(
        `INSERT INTO departments (id, name, description, icon, color, doctorCount, patientCount, head) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [d.id, d.name, d.description, d.icon, d.color, d.doctorCount, d.patientCount, d.head]
      );
    }

    // Doctors
    const docs = [
      { id: 'doc1', name: 'Dr. James Wilson', email: 'doctor@hospital.com', phone: '+1-555-0101', specialization: 'Cardiology', department: 'Cardiology', experience: 12, rating: 4.9, patients: 320, consultationFee: 200, availability: 'Mon-Fri', education: 'MBBS, MD - AIIMS Delhi', status: 'active', nextSlot: '10:30 AM' },
      { id: 'doc2', name: 'Dr. Priya Patel', email: 'ppatel@hospital.com', phone: '+1-555-0102', specialization: 'Neurology', department: 'Neurology', experience: 9, rating: 4.8, patients: 210, consultationFee: 250, availability: 'Tue-Sat', education: 'MBBS, DM Neurology', status: 'active', nextSlot: '11:00 AM' },
      { id: 'doc3', name: 'Dr. Robert Kim', email: 'rkim@hospital.com', phone: '+1-555-0103', specialization: 'Orthopedics', department: 'Orthopedics', experience: 15, rating: 4.7, patients: 450, consultationFee: 180, availability: 'Mon-Sat', education: 'MBBS, MS Ortho', status: 'active', nextSlot: '2:00 PM' },
      { id: 'doc4', name: 'Dr. Lisa Brown', email: 'lbrown@hospital.com', phone: '+1-555-0104', specialization: 'Pediatrics', department: 'Pediatrics', experience: 8, rating: 4.9, patients: 550, consultationFee: 150, availability: 'Mon-Fri', education: 'MBBS, MD Pediatrics', status: 'active', nextSlot: '9:00 AM' },
      { id: 'doc5', name: 'Dr. Michael Davis', email: 'mdavis@hospital.com', phone: '+1-555-0105', specialization: 'Oncology', department: 'Oncology', experience: 18, rating: 4.6, patients: 180, consultationFee: 300, availability: 'Mon-Thu', education: 'MBBS, MD, DM Oncology', status: 'active', nextSlot: '3:30 PM' },
      { id: 'doc6', name: 'Dr. Anna Thompson', email: 'athompson@hospital.com', phone: '+1-555-0106', specialization: 'Dermatology', department: 'Dermatology', experience: 7, rating: 4.8, patients: 280, consultationFee: 160, availability: 'Wed-Sun', education: 'MBBS, MD Dermatology', status: 'inactive', nextSlot: 'Tomorrow' },
      { id: 'doc7', name: 'Dr. George Adams', email: 'gadams@hospital.com', phone: '+1-555-0107', specialization: 'ENT', department: 'ENT', experience: 11, rating: 4.7, patients: 190, consultationFee: 140, availability: 'Tue-Sat', education: 'MBBS, MS ENT', status: 'active', nextSlot: '1:00 PM' },
      { id: 'doc8', name: 'Dr. Susan Clark', email: 'sclark@hospital.com', phone: '+1-555-0108', specialization: 'General Surgery', department: 'General Surgery', experience: 20, rating: 4.9, patients: 510, consultationFee: 220, availability: 'Mon-Fri', education: 'MBBS, MS Surgery', status: 'active', nextSlot: '11:30 AM' },
    ];
    for (const doc of docs) {
      await query(
        `INSERT INTO doctors (id, name, email, phone, specialization, department, experience, rating, patients, consultationFee, availability, education, status, joinedAt, nextSlot) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [doc.id, doc.name, doc.email, doc.phone, doc.specialization, doc.department, doc.experience, doc.rating, doc.patients, doc.consultationFee, doc.availability, doc.education, doc.status, '2018-03-15', doc.nextSlot]
      );
    }

    // Patients
    const patients = [
      { id: 'p1', name: 'John Doe', email: 'patient@hospital.com', phone: '+1-555-1001', dob: '1985-06-15', gender: 'Male', bloodGroup: 'O+', address: '123 Main St, New York', emergencyContact: '+1-555-9001', allergies: ['Penicillin'], status: 'active', registeredAt: '2023-01-10', lastVisit: '2024-06-20' },
      { id: 'p2', name: 'Jane Smith', email: 'jane@example.com', phone: '+1-555-1002', dob: '1992-09-22', gender: 'Female', bloodGroup: 'A+', address: '456 Oak Ave, Boston', emergencyContact: '+1-555-9002', allergies: [], status: 'active', registeredAt: '2023-02-14', lastVisit: '2024-07-01' },
      { id: 'p3', name: 'Robert Johnson', email: 'robert@example.com', phone: '+1-555-1003', dob: '1970-03-08', gender: 'Male', bloodGroup: 'B-', address: '789 Pine Rd, Chicago', emergencyContact: '+1-555-9003', allergies: ['Aspirin', 'Latex'], status: 'active', registeredAt: '2022-11-05', lastVisit: '2024-06-28' },
      { id: 'p4', name: 'Emily Wilson', email: 'emily@example.com', phone: '+1-555-1004', dob: '1998-12-01', gender: 'Female', bloodGroup: 'AB+', address: '321 Elm St, Houston', emergencyContact: '+1-555-9004', allergies: ['Sulfa'], status: 'inactive', registeredAt: '2023-05-18', lastVisit: '2024-05-15' },
      { id: 'p5', name: 'Michael Brown', email: 'michael@example.com', phone: '+1-555-1005', dob: '1955-07-30', gender: 'Male', bloodGroup: 'A-', address: '654 Maple Dr, Phoenix', emergencyContact: '+1-555-9005', allergies: [], status: 'active', registeredAt: '2022-08-22', lastVisit: '2024-07-05' },
      { id: 'p6', name: 'Sarah Davis', email: 'sarah@example.com', phone: '+1-555-1006', dob: '2001-04-17', gender: 'Female', bloodGroup: 'O-', address: '987 Cedar Ln, Dallas', emergencyContact: '+1-555-9006', allergies: ['Ibuprofen'], status: 'active', registeredAt: '2023-09-30', lastVisit: '2024-06-10' },
      { id: 'p7', name: 'David Martinez', email: 'david@example.com', phone: '+1-555-1007', dob: '1978-11-25', gender: 'Male', bloodGroup: 'B+', address: '147 Birch Way, San Diego', emergencyContact: '+1-555-9007', allergies: [], status: 'active', registeredAt: '2023-03-07', lastVisit: '2024-07-03' },
    ];
    for (const pat of patients) {
      await query(
        `INSERT INTO patients (id, name, email, phone, dob, gender, bloodGroup, address, emergencyContact, allergies, status, registeredAt, lastVisit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [pat.id, pat.name, pat.email, pat.phone, pat.dob, pat.gender, pat.bloodGroup, pat.address, pat.emergencyContact, JSON.stringify(pat.allergies), pat.status, pat.registeredAt, pat.lastVisit]
      );
    }

    // Appointments
    const appts = [
      { id: 'a1', patientId: 'p1', patientName: 'John Doe', doctorId: 'doc1', doctorName: 'Dr. James Wilson', department: 'Cardiology', date: '2024-07-10', time: '10:30 AM', type: 'Consultation', status: 'confirmed', fee: 200, notes: 'Follow-up for chest pain' },
      { id: 'a2', patientId: 'p2', patientName: 'Jane Smith', doctorId: 'doc4', doctorName: 'Dr. Lisa Brown', department: 'Pediatrics', date: '2024-07-10', time: '11:00 AM', type: 'Check-up', status: 'pending', fee: 150, notes: '' },
      { id: 'a3', patientId: 'p3', patientName: 'Robert Johnson', doctorId: 'doc2', doctorName: 'Dr. Priya Patel', department: 'Neurology', date: '2024-07-10', time: '2:00 PM', type: 'Consultation', status: 'confirmed', fee: 250, notes: 'Migraine treatment review' },
      { id: 'a4', patientId: 'p4', patientName: 'Emily Wilson', doctorId: 'doc3', doctorName: 'Dr. Robert Kim', department: 'Orthopedics', date: '2024-07-09', time: '09:00 AM', type: 'Emergency', status: 'completed', fee: 180, notes: 'Knee injury' },
      { id: 'a5', patientId: 'p5', patientName: 'Michael Brown', doctorId: 'doc5', doctorName: 'Dr. Michael Davis', department: 'Oncology', date: '2024-07-09', time: '03:30 PM', type: 'Follow-up', status: 'completed', fee: 300, notes: 'Post-chemo review' },
      { id: 'a6', patientId: 'p6', patientName: 'Sarah Davis', doctorId: 'doc6', doctorName: 'Dr. Anna Thompson', department: 'Dermatology', date: '2024-07-11', time: '01:00 PM', type: 'Consultation', status: 'pending', fee: 160, notes: 'Acne treatment' },
      { id: 'a7', patientId: 'p7', patientName: 'David Martinez', doctorId: 'doc7', doctorName: 'Dr. George Adams', department: 'ENT', date: '2024-07-11', time: '04:00 PM', type: 'Check-up', status: 'cancelled', fee: 140, notes: 'Hearing check' },
      { id: 'a8', patientId: 'p1', patientName: 'John Doe', doctorId: 'doc8', doctorName: 'Dr. Susan Clark', department: 'General Surgery', date: '2024-07-12', time: '10:00 AM', type: 'Pre-op', status: 'confirmed', fee: 220, notes: 'Surgery consultation' },
      { id: 'a9', patientId: 'p2', patientName: 'Jane Smith', doctorId: 'doc1', doctorName: 'Dr. James Wilson', department: 'Cardiology', date: '2024-07-08', time: '09:30 AM', type: 'Emergency', status: 'completed', fee: 200, notes: 'Palpitations' },
      { id: 'a10', patientId: 'p3', patientName: 'Robert Johnson', doctorId: 'doc3', doctorName: 'Dr. Robert Kim', department: 'Orthopedics', date: '2024-07-12', time: '11:30 AM', type: 'Follow-up', status: 'pending', fee: 180, notes: 'Hip replacement progress' },
    ];
    for (const a of appts) {
      await query(
        `INSERT INTO appointments (id, patientId, patientName, doctorId, doctorName, department, date, time, type, status, fee, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [a.id, a.patientId, a.patientName, a.doctorId, a.doctorName, a.department, a.date, a.time, a.type, a.status, a.fee, a.notes]
      );
    }

    // Prescriptions
    const prescriptions = [
      {
        id: 'rx1',
        appointmentId: 'a4',
        patientId: 'p4',
        patientName: 'Emily Wilson',
        doctorId: 'doc3',
        doctorName: 'Dr. Robert Kim',
        date: '2024-07-09',
        diagnosis: 'Knee Ligament Sprain',
        medicines: [
          { name: 'Diclofenac 75mg', dosage: '1 tablet', frequency: 'Twice daily', duration: '7 days', notes: 'After meals' },
          { name: 'Pantoprazole 40mg', dosage: '1 tablet', frequency: 'Once daily', duration: '7 days', notes: 'Before breakfast' },
          { name: 'Calcium + Vitamin D3', dosage: '1 tablet', frequency: 'Once daily', duration: '30 days', notes: '' },
        ],
        notes: 'Apply ice pack for 20 min, 3 times daily. Avoid heavy lifting.',
        followUpDate: '2024-07-23',
      },
      {
        id: 'rx2',
        appointmentId: 'a5',
        patientId: 'p5',
        patientName: 'Michael Brown',
        doctorId: 'doc5',
        doctorName: 'Dr. Michael Davis',
        date: '2024-07-09',
        diagnosis: 'Post-Chemotherapy Follow-up',
        medicines: [
          { name: 'Ondansetron 8mg', dosage: '1 tablet', frequency: 'Three times daily', duration: '14 days', notes: 'For nausea' },
          { name: 'Multivitamin', dosage: '1 capsule', frequency: 'Once daily', duration: '30 days', notes: 'After breakfast' },
        ],
        notes: 'Maintain hydration. Report any unusual symptoms immediately.',
        followUpDate: '2024-07-23',
      },
    ];
    for (const rx of prescriptions) {
      await query(
        `INSERT INTO prescriptions (id, appointmentId, patientId, patientName, doctorId, doctorName, date, diagnosis, medicines, notes, followUpDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [rx.id, rx.appointmentId, rx.patientId, rx.patientName, rx.doctorId, rx.doctorName, rx.date, rx.diagnosis, JSON.stringify(rx.medicines), rx.notes, rx.followUpDate]
      );
    }

    // Bills
    const bills = [
      { id: 'b1', invoiceNo: 'INV-2024-001', patientId: 'p4', patientName: 'Emily Wilson', appointmentId: 'a4', date: '2024-07-09', items: [{ description: 'Consultation Fee', amount: 180 }, { description: 'X-Ray', amount: 80 }, { description: 'Medicines', amount: 45 }], total: 305, paid: 305, status: 'paid', method: 'Card' },
      { id: 'b2', invoiceNo: 'INV-2024-002', patientId: 'p5', patientName: 'Michael Brown', appointmentId: 'a5', date: '2024-07-09', items: [{ description: 'Consultation Fee', amount: 300 }, { description: 'Lab Tests', amount: 150 }], total: 450, paid: 0, status: 'unpaid', method: null },
      { id: 'b3', invoiceNo: 'INV-2024-003', patientId: 'p2', patientName: 'Jane Smith', appointmentId: 'a9', date: '2024-07-08', items: [{ description: 'Emergency Consultation', amount: 200 }, { description: 'ECG', amount: 120 }, { description: 'Medicines', amount: 60 }], total: 380, paid: 200, status: 'partial', method: 'Cash' },
    ];
    for (const b of bills) {
      await query(
        `INSERT INTO bills (id, invoiceNo, patientId, patientName, appointmentId, date, items, total, paid, status, method) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [b.id, b.invoiceNo, b.patientId, b.patientName, b.appointmentId, b.date, JSON.stringify(b.items), b.total, b.paid, b.status, b.method]
      );
    }

    // Medicines
    const meds = [
      { id: 'm1', name: 'Paracetamol 500mg', category: 'Analgesic', stock: 500, unit: 'Tablets', price: 0.5, expiry: '2025-12-31', manufacturer: 'PharmaCorp', status: 'in-stock' },
      { id: 'm2', name: 'Amoxicillin 250mg', category: 'Antibiotic', stock: 120, unit: 'Capsules', price: 1.2, expiry: '2025-06-30', manufacturer: 'MediLab', status: 'in-stock' },
      { id: 'm3', name: 'Metformin 500mg', category: 'Antidiabetic', stock: 18, unit: 'Tablets', price: 0.8, expiry: '2025-09-15', manufacturer: 'DiabeCare', status: 'low-stock' },
      { id: 'm4', name: 'Atorvastatin 10mg', category: 'Statin', stock: 200, unit: 'Tablets', price: 2.5, expiry: '2026-03-20', manufacturer: 'CardioPharma', status: 'in-stock' },
      { id: 'm5', name: 'Omeprazole 20mg', category: 'PPI', stock: 8, unit: 'Capsules', price: 1.8, expiry: '2025-04-10', manufacturer: 'GastroCare', status: 'low-stock' },
      { id: 'm6', name: 'Cetirizine 10mg', category: 'Antihistamine', stock: 0, unit: 'Tablets', price: 0.6, expiry: '2025-11-22', manufacturer: 'AllergyCo', status: 'out-of-stock' },
      { id: 'm7', name: 'Amlodipine 5mg', category: 'Calcium Channel Blocker', stock: 350, unit: 'Tablets', price: 1.0, expiry: '2026-08-01', manufacturer: 'HyperCare', status: 'in-stock' },
      { id: 'm8', name: 'Diclofenac 75mg', category: 'NSAID', stock: 90, unit: 'Tablets', price: 1.5, expiry: '2025-07-18', manufacturer: 'PainRelief Inc', status: 'in-stock' },
    ];
    for (const m of meds) {
      await query(
        `INSERT INTO medicines (id, name, category, stock, unit, price, expiry, manufacturer, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [m.id, m.name, m.category, m.stock, m.unit, m.price, m.expiry, m.manufacturer, m.status]
      );
    }

    console.log('Database successfully initialized and seeded.');
  } else {
    console.log('Database already initialized. Skipping seeding.');
  }
}

module.exports = {
  db,
  query,
  get,
  all,
  initDb
};
