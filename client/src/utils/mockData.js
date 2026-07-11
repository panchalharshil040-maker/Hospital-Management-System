// Central mock data store for the HMS frontend demo
// In production this would be replaced by real API calls

export const DEPARTMENTS = [
  { id: 'd1', name: 'Cardiology', description: 'Heart & Vascular Care', icon: '❤️', color: 'red', doctorCount: 5, patientCount: 120, head: 'Dr. James Wilson' },
  { id: 'd2', name: 'Neurology', description: 'Brain & Nervous System', icon: '🧠', color: 'purple', doctorCount: 4, patientCount: 95, head: 'Dr. Priya Patel' },
  { id: 'd3', name: 'Orthopedics', description: 'Bones, Joints & Muscles', icon: '🦴', color: 'blue', doctorCount: 6, patientCount: 150, head: 'Dr. Robert Kim' },
  { id: 'd4', name: 'Pediatrics', description: 'Children\'s Healthcare', icon: '👶', color: 'emerald', doctorCount: 7, patientCount: 200, head: 'Dr. Lisa Brown' },
  { id: 'd5', name: 'Oncology', description: 'Cancer Treatment & Care', icon: '🔬', color: 'orange', doctorCount: 3, patientCount: 80, head: 'Dr. Michael Davis' },
  { id: 'd6', name: 'Dermatology', description: 'Skin, Hair & Nail Care', icon: '🩺', color: 'pink', doctorCount: 4, patientCount: 110, head: 'Dr. Anna Thompson' },
  { id: 'd7', name: 'ENT', description: 'Ear, Nose & Throat', icon: '👂', color: 'yellow', doctorCount: 3, patientCount: 90, head: 'Dr. George Adams' },
  { id: 'd8', name: 'General Surgery', description: 'Surgical Procedures', icon: '🔪', color: 'indigo', doctorCount: 8, patientCount: 175, head: 'Dr. Susan Clark' },
];

export const DOCTORS = [
  { id: 'doc1', name: 'Dr. Paresh Patel', email: 'ppatel@hospital.com', phone: '+1-555-0101', specialization: 'Cardiology', department: 'Cardiology', experience: 12, rating: 4.9, patients: 320, consultationFee: 200, availability: 'Mon-Fri', education: 'MBBS, MD - AIIMS Delhi', avatar: null, status: 'active', joinedAt: '2018-03-15', nextSlot: '10:30 AM' },
  { id: 'doc2', name: 'Dr. Priya Patel', email: 'ppatel@hospital.com', phone: '+1-555-0102', specialization: 'Neurology', department: 'Neurology', experience: 9, rating: 4.8, patients: 210, consultationFee: 250, availability: 'Tue-Sat', education: 'MBBS, DM Neurology', avatar: null, status: 'active', joinedAt: '2019-06-01', nextSlot: '11:00 AM' },
  { id: 'doc3', name: 'Dr. Robert Kim', email: 'rkim@hospital.com', phone: '+1-555-0103', specialization: 'Orthopedics', department: 'Orthopedics', experience: 15, rating: 4.7, patients: 450, consultationFee: 180, availability: 'Mon-Sat', education: 'MBBS, MS Ortho', avatar: null, status: 'active', joinedAt: '2017-09-20', nextSlot: '2:00 PM' },
  { id: 'doc4', name: 'Dr. Lisa Brown', email: 'lbrown@hospital.com', phone: '+1-555-0104', specialization: 'Pediatrics', department: 'Pediatrics', experience: 8, rating: 4.9, patients: 550, consultationFee: 150, availability: 'Mon-Fri', education: 'MBBS, MD Pediatrics', avatar: null, status: 'active', joinedAt: '2020-01-10', nextSlot: '9:00 AM' },
  { id: 'doc5', name: 'Dr. Michael Davis', email: 'mdavis@hospital.com', phone: '+1-555-0105', specialization: 'Oncology', department: 'Oncology', experience: 18, rating: 4.6, patients: 180, consultationFee: 300, availability: 'Mon-Thu', education: 'MBBS, MD, DM Oncology', avatar: null, status: 'active', joinedAt: '2015-07-05', nextSlot: '3:30 PM' },
  { id: 'doc6', name: 'Dr. Anna Thompson', email: 'athompson@hospital.com', phone: '+1-555-0106', specialization: 'Dermatology', department: 'Dermatology', experience: 7, rating: 4.8, patients: 280, consultationFee: 160, availability: 'Wed-Sun', education: 'MBBS, MD Dermatology', avatar: null, status: 'inactive', joinedAt: '2021-02-28', nextSlot: 'Tomorrow' },
  { id: 'doc7', name: 'Dr. George Adams', email: 'gadams@hospital.com', phone: '+1-555-0107', specialization: 'ENT', department: 'ENT', experience: 11, rating: 4.7, patients: 190, consultationFee: 140, availability: 'Tue-Sat', education: 'MBBS, MS ENT', avatar: null, status: 'active', joinedAt: '2019-11-15', nextSlot: '1:00 PM' },
  { id: 'doc8', name: 'Dr. Susan Clark', email: 'sclark@hospital.com', phone: '+1-555-0108', specialization: 'General Surgery', department: 'General Surgery', experience: 20, rating: 4.9, patients: 510, consultationFee: 220, availability: 'Mon-Fri', education: 'MBBS, MS Surgery', avatar: null, status: 'active', joinedAt: '2014-04-22', nextSlot: '11:30 AM' },
];

export const PATIENTS = [
  { id: 'p1', name: 'John Doe', email: 'john@example.com', phone: '+1-555-1001', dob: '1985-06-15', gender: 'Male', bloodGroup: 'O+', address: '123 Main St, New York', emergencyContact: '+1-555-9001', allergies: ['Penicillin'], status: 'active', registeredAt: '2023-01-10', lastVisit: '2024-06-20' },
  { id: 'p2', name: 'Jane Smith', email: 'jane@example.com', phone: '+1-555-1002', dob: '1992-09-22', gender: 'Female', bloodGroup: 'A+', address: '456 Oak Ave, Boston', emergencyContact: '+1-555-9002', allergies: [], status: 'active', registeredAt: '2023-02-14', lastVisit: '2024-07-01' },
  { id: 'p3', name: 'Robert Johnson', email: 'robert@example.com', phone: '+1-555-1003', dob: '1970-03-08', gender: 'Male', bloodGroup: 'B-', address: '789 Pine Rd, Chicago', emergencyContact: '+1-555-9003', allergies: ['Aspirin', 'Latex'], status: 'active', registeredAt: '2022-11-05', lastVisit: '2024-06-28' },
  { id: 'p4', name: 'Emily Wilson', email: 'emily@example.com', phone: '+1-555-1004', dob: '1998-12-01', gender: 'Female', bloodGroup: 'AB+', address: '321 Elm St, Houston', emergencyContact: '+1-555-9004', allergies: ['Sulfa'], status: 'inactive', registeredAt: '2023-05-18', lastVisit: '2024-05-15' },
  { id: 'p5', name: 'Michael Brown', email: 'michael@example.com', phone: '+1-555-1005', dob: '1955-07-30', gender: 'Male', bloodGroup: 'A-', address: '654 Maple Dr, Phoenix', emergencyContact: '+1-555-9005', allergies: [], status: 'active', registeredAt: '2022-08-22', lastVisit: '2024-07-05' },
  { id: 'p6', name: 'Sarah Davis', email: 'sarah@example.com', phone: '+1-555-1006', dob: '2001-04-17', gender: 'Female', bloodGroup: 'O-', address: '987 Cedar Ln, Dallas', emergencyContact: '+1-555-9006', allergies: ['Ibuprofen'], status: 'active', registeredAt: '2023-09-30', lastVisit: '2024-06-10' },
  { id: 'p7', name: 'David Martinez', email: 'david@example.com', phone: '+1-555-1007', dob: '1978-11-25', gender: 'Male', bloodGroup: 'B+', address: '147 Birch Way, San Diego', emergencyContact: '+1-555-9007', allergies: [], status: 'active', registeredAt: '2023-03-07', lastVisit: '2024-07-03' },
];

export const APPOINTMENTS = [
  { id: 'a1', patientId: 'p1', patientName: 'John Doe', doctorId: 'doc1', doctorName: 'Dr. Paresh Patel', department: 'Cardiology', date: '2024-07-10', time: '10:30 AM', type: 'Consultation', status: 'confirmed', fee: 200, notes: 'Follow-up for chest pain' },
  { id: 'a2', patientId: 'p2', patientName: 'Jane Smith', doctorId: 'doc4', doctorName: 'Dr. Lisa Brown', department: 'Pediatrics', date: '2024-07-10', time: '11:00 AM', type: 'Check-up', status: 'pending', fee: 150, notes: '' },
  { id: 'a3', patientId: 'p3', patientName: 'Robert Johnson', doctorId: 'doc2', doctorName: 'Dr. Priya Patel', department: 'Neurology', date: '2024-07-10', time: '2:00 PM', type: 'Consultation', status: 'confirmed', fee: 250, notes: 'Migraine treatment review' },
  { id: 'a4', patientId: 'p4', patientName: 'Emily Wilson', doctorId: 'doc3', doctorName: 'Dr. Robert Kim', department: 'Orthopedics', date: '2024-07-09', time: '9:00 AM', type: 'Emergency', status: 'completed', fee: 180, notes: 'Knee injury' },
  { id: 'a5', patientId: 'p5', patientName: 'Michael Brown', doctorId: 'doc5', doctorName: 'Dr. Michael Davis', department: 'Oncology', date: '2024-07-09', time: '3:30 PM', type: 'Follow-up', status: 'completed', fee: 300, notes: 'Post-chemo review' },
  { id: 'a6', patientId: 'p6', patientName: 'Sarah Davis', doctorId: 'doc6', doctorName: 'Dr. Anna Thompson', department: 'Dermatology', date: '2024-07-11', time: '1:00 PM', type: 'Consultation', status: 'pending', fee: 160, notes: 'Acne treatment' },
  { id: 'a7', patientId: 'p7', patientName: 'David Martinez', doctorId: 'doc7', doctorName: 'Dr. George Adams', department: 'ENT', date: '2024-07-11', time: '4:00 PM', type: 'Check-up', status: 'cancelled', fee: 140, notes: 'Hearing check' },
  { id: 'a8', patientId: 'p1', patientName: 'John Doe', doctorId: 'doc8', doctorName: 'Dr. Susan Clark', department: 'General Surgery', date: '2024-07-12', time: '10:00 AM', type: 'Pre-op', status: 'confirmed', fee: 220, notes: 'Surgery consultation' },
  { id: 'a9', patientId: 'p2', patientName: 'Jane Smith', doctorId: 'doc1', doctorName: 'Dr. James Wilson', department: 'Cardiology', date: '2024-07-08', time: '9:30 AM', type: 'Emergency', status: 'completed', fee: 200, notes: 'Palpitations' },
  { id: 'a10', patientId: 'p3', patientName: 'Robert Johnson', doctorId: 'doc3', doctorName: 'Dr. Robert Kim', department: 'Orthopedics', date: '2024-07-12', time: '11:30 AM', type: 'Follow-up', status: 'pending', fee: 180, notes: 'Hip replacement progress' },
];

export const PRESCRIPTIONS = [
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

export const BILLS = [
  { id: 'b1', invoiceNo: 'INV-2024-001', patientId: 'p4', patientName: 'Emily Wilson', appointmentId: 'a4', date: '2024-07-09', items: [{ description: 'Consultation Fee', amount: 180 }, { description: 'X-Ray', amount: 80 }, { description: 'Medicines', amount: 45 }], total: 305, paid: 305, status: 'paid', method: 'Card' },
  { id: 'b2', invoiceNo: 'INV-2024-002', patientId: 'p5', patientName: 'Michael Brown', appointmentId: 'a5', date: '2024-07-09', items: [{ description: 'Consultation Fee', amount: 300 }, { description: 'Lab Tests', amount: 150 }], total: 450, paid: 0, status: 'unpaid', method: null },
  { id: 'b3', invoiceNo: 'INV-2024-003', patientId: 'p2', patientName: 'Jane Smith', appointmentId: 'a9', date: '2024-07-08', items: [{ description: 'Emergency Consultation', amount: 200 }, { description: 'ECG', amount: 120 }, { description: 'Medicines', amount: 60 }], total: 380, paid: 200, status: 'partial', method: 'Cash' },
];

export const MEDICINES = [
  { id: 'm1', name: 'Paracetamol 500mg', category: 'Analgesic', stock: 500, unit: 'Tablets', price: 0.5, expiry: '2025-12-31', manufacturer: 'PharmaCorp', status: 'in-stock' },
  { id: 'm2', name: 'Amoxicillin 250mg', category: 'Antibiotic', stock: 120, unit: 'Capsules', price: 1.2, expiry: '2025-06-30', manufacturer: 'MediLab', status: 'in-stock' },
  { id: 'm3', name: 'Metformin 500mg', category: 'Antidiabetic', stock: 18, unit: 'Tablets', price: 0.8, expiry: '2025-09-15', manufacturer: 'DiabeCare', status: 'low-stock' },
  { id: 'm4', name: 'Atorvastatin 10mg', category: 'Statin', stock: 200, unit: 'Tablets', price: 2.5, expiry: '2026-03-20', manufacturer: 'CardioPharma', status: 'in-stock' },
  { id: 'm5', name: 'Omeprazole 20mg', category: 'PPI', stock: 8, unit: 'Capsules', price: 1.8, expiry: '2025-04-10', manufacturer: 'GastroCare', status: 'low-stock' },
  { id: 'm6', name: 'Cetirizine 10mg', category: 'Antihistamine', stock: 0, unit: 'Tablets', price: 0.6, expiry: '2025-11-22', manufacturer: 'AllergyCo', status: 'out-of-stock' },
  { id: 'm7', name: 'Amlodipine 5mg', category: 'Calcium Channel Blocker', stock: 350, unit: 'Tablets', price: 1.0, expiry: '2026-08-01', manufacturer: 'HyperCare', status: 'in-stock' },
  { id: 'm8', name: 'Diclofenac 75mg', category: 'NSAID', stock: 90, unit: 'Tablets', price: 1.5, expiry: '2025-07-18', manufacturer: 'PainRelief Inc', status: 'in-stock' },
];

export const REVENUE_DATA = [
  { month: 'Jan', revenue: 42000, appointments: 180, newPatients: 45 },
  { month: 'Feb', revenue: 38000, appointments: 160, newPatients: 38 },
  { month: 'Mar', revenue: 55000, appointments: 220, newPatients: 60 },
  { month: 'Apr', revenue: 48000, appointments: 195, newPatients: 52 },
  { month: 'May', revenue: 61000, appointments: 240, newPatients: 68 },
  { month: 'Jun', revenue: 57000, appointments: 230, newPatients: 55 },
  { month: 'Jul', revenue: 65000, appointments: 260, newPatients: 72 },
  { month: 'Aug', revenue: 71000, appointments: 280, newPatients: 80 },
  { month: 'Sep', revenue: 63000, appointments: 252, newPatients: 65 },
  { month: 'Oct', revenue: 75000, appointments: 300, newPatients: 88 },
  { month: 'Nov', revenue: 68000, appointments: 270, newPatients: 75 },
  { month: 'Dec', revenue: 82000, appointments: 325, newPatients: 95 },
];

export const NOTIFICATIONS = [
  { id: 'n1', title: 'New Appointment', message: 'John Doe booked an appointment for July 10', time: '5 min ago', read: false, type: 'appointment' },
  { id: 'n2', title: 'Low Medicine Stock', message: 'Metformin 500mg is running low (18 units)', time: '1 hour ago', read: false, type: 'warning' },
  { id: 'n3', title: 'Appointment Completed', message: 'Dr. Robert Kim completed Emily Wilson\'s appointment', time: '2 hours ago', read: true, type: 'success' },
  { id: 'n4', title: 'New Patient Registered', message: 'Sarah Davis registered as a new patient', time: '3 hours ago', read: true, type: 'info' },
  { id: 'n5', title: 'Bill Overdue', message: 'Michael Brown\'s bill (INV-2024-002) is overdue', time: '5 hours ago', read: false, type: 'warning' },
];

export const TESTIMONIALS = [
  { id: 't1', name: 'Margaret O\'Brien', role: 'Patient', rating: 5, text: 'The care I received at this hospital was truly exceptional. The doctors were thorough and compassionate, and the staff made me feel comfortable throughout my stay.' },
  { id: 't2', name: 'Carlos Ramirez', role: 'Patient', rating: 5, text: 'From booking the appointment to receiving my prescription, everything was seamless. The digital system is incredibly convenient and the doctors are world-class.' },
  { id: 't3', name: 'Aisha Patel', role: 'Patient', rating: 4, text: 'I was impressed by how quickly the doctors diagnosed my condition. The follow-up care was also excellent. Would highly recommend this hospital.' },
  { id: 't4', name: 'Thomas Lee', role: 'Patient', rating: 5, text: 'The online appointment system saved me so much time. No more long waiting rooms! The entire experience was smooth and professional.' },
];

export const FAQS = [
  { q: 'How do I book an appointment?', a: 'You can book an appointment online through our patient portal, call our reception desk, or visit us in person. Online booking is available 24/7 for your convenience.' },
  { q: 'What insurance plans do you accept?', a: 'We accept all major insurance plans including Aetna, BlueCross BlueShield, UnitedHealth, Cigna, and Medicare/Medicaid. Please contact our billing department for specific plan details.' },
  { q: 'How can I access my medical records?', a: 'Patients can access their complete medical records, prescriptions, lab results, and appointment history through our secure patient portal at any time.' },
  { q: 'What are the visiting hours?', a: 'General visiting hours are 10 AM – 8 PM daily. ICU visiting hours are 11 AM – 1 PM and 5 PM – 7 PM. Please check with the nursing station for specific ward rules.' },
  { q: 'Do you offer telemedicine consultations?', a: 'Yes! We offer video consultations with our doctors from the comfort of your home. Book a teleconsultation through our patient portal and connect via secure video call.' },
  { q: 'How do I cancel or reschedule an appointment?', a: 'You can cancel or reschedule your appointment up to 2 hours before the scheduled time through the patient portal, by phone, or by contacting our reception desk.' },
];
