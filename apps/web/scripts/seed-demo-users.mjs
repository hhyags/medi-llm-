// MedFlow AI CRM — Demo Users Seeding Script
// Seeds standard local demo accounts for Admin, Doctor, Nurse, and Patient

import fs from 'fs';
import path from 'path';

const OUTPUT_PATH = path.resolve('src/lib/dataset/data/demo_users.json');

const DEMO_USERS = [
  {
    uid: 'UID_DEMO_ADMIN_LOCAL',
    name: 'Admin MedFlow',
    email: 'admin@medflow.local',
    phone: '+919800000001',
    role: 'admin',
    hospitalId: 'hospital_001',
    department: 'Hospital Administration',
    status: 'active',
    createdAt: '2026-01-01T08:00:00Z',
    updatedAt: '2026-01-01T08:00:00Z'
  },
  {
    uid: 'UID_DEMO_DOCTOR_LOCAL',
    name: 'Dr. Sarah Chen, MD',
    email: 'doctor@medflow.local',
    phone: '+919800000002',
    role: 'doctor',
    hospitalId: 'hospital_001',
    department: 'Cardiology',
    specialization: 'Consultant Cardiologist',
    status: 'active',
    createdAt: '2026-01-01T08:00:00Z',
    updatedAt: '2026-01-01T08:00:00Z'
  },
  {
    uid: 'UID_DEMO_NURSE_LOCAL',
    name: 'Nurse Emily Davis, RN',
    email: 'nurse@medflow.local',
    phone: '+919800000003',
    role: 'nurse',
    hospitalId: 'hospital_001',
    department: 'Inpatient & Triage Nursing',
    status: 'active',
    createdAt: '2026-01-01T08:00:00Z',
    updatedAt: '2026-01-01T08:00:00Z'
  },
  {
    uid: 'UID_DEMO_PATIENT_LOCAL',
    name: 'Rahul Sharma',
    email: 'patient@medflow.local',
    phone: '+919810000001',
    role: 'patient',
    hospitalId: 'hospital_001',
    department: 'Patient Portal',
    patientId: 'PAT-001',
    status: 'active',
    createdAt: '2026-01-01T08:00:00Z',
    updatedAt: '2026-01-01T08:00:00Z'
  }
];

const dir = path.dirname(OUTPUT_PATH);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

fs.writeFileSync(OUTPUT_PATH, JSON.stringify(DEMO_USERS, null, 2));

console.log('============================================================');
console.log('MEDFLOW AI CRM — DEMO USERS SEEDED');
console.table(DEMO_USERS.map(u => ({ Name: u.name, Email: u.email, Role: u.role, Hospital: u.hospitalId })));
console.log('============================================================');
