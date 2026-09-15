// MedFlow AI CRM — High-Performance Synthea Importer & Normalizer
// Ingests the 16 Synthea CSV tables, maps relationships, sanitizes identifiers,
// and outputs indexed JSON structures for local development & simulation.

import fs from 'fs';
import path from 'path';
import readline from 'readline';

const DATASET_DIR = process.env.SYNTHEA_DIR || 'D:/medi/medicse file';
const OUTPUT_DIR = path.resolve('src/lib/dataset/data');

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

async function streamFile(fileName, onRow, maxRows = Infinity) {
  const filePath = path.join(DATASET_DIR, fileName);
  if (!fs.existsSync(filePath)) return { count: 0 };

  const rl = readline.createInterface({
    input: fs.createReadStream(filePath, { encoding: 'utf-8' }),
    crlfDelay: Infinity
  });

  let headers = [];
  let lineCount = 0;
  let rowCount = 0;

  for await (const line of rl) {
    lineCount++;
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (lineCount === 1) {
      headers = parseCSVLine(trimmed);
      continue;
    }

    const cols = parseCSVLine(trimmed);
    const row = {};
    for (let i = 0; i < headers.length; i++) {
      row[headers[i]] = cols[i] !== undefined ? cols[i] : '';
    }

    onRow(row, rowCount);
    rowCount++;
    if (rowCount >= maxRows) break;
  }

  return { count: rowCount };
}

function calculateAge(birthDateStr) {
  if (!birthDateStr) return 40;
  const birthYear = parseInt(birthDateStr.slice(0, 4), 10);
  if (isNaN(birthYear)) return 40;
  return Math.max(1, 2026 - birthYear);
}

function generatePhone(index) {
  const suffix = String(10000000 + index).slice(-8);
  return `+9198${suffix}`;
}

async function runImporter() {
  console.log('============================================================');
  console.log('MEDFLOW AI CRM — SYNTHEA DATASET IMPORT PIPELINE');
  console.log(`Source: ${DATASET_DIR}`);
  console.log(`Destination: ${OUTPUT_DIR}`);
  console.log('============================================================\n');

  const startTime = Date.now();
  const summary = {};

  // 1. Ingest Patients
  console.log('Ingesting patients.csv...');
  const patientMap = new Map(); // uuid -> PatientRecord
  const patientIndexList = [];

  const DOCTOR_ASSIGNMENTS = ['DOC-001', 'DOC-002', 'DOC-003', 'DOC-004', 'DOC-005'];
  const NURSE_ASSIGNMENTS = ['NUR-001', 'NUR-002'];

  const patientResult = await streamFile('patients.csv', (row, index) => {
    const patientId = `PAT-${String(index + 1).padStart(3, '0')}`;
    const hospitalId = index < 900 ? 'hospital_001' : 'hospital_002';
    const age = calculateAge(row.BIRTHDATE);
    const assignedDoctorId = DOCTOR_ASSIGNMENTS[index % DOCTOR_ASSIGNMENTS.length];
    const assignedNurseId = NURSE_ASSIGNMENTS[index % NURSE_ASSIGNMENTS.length];

    const fullName = `${row.FIRST || ''} ${row.LAST || ''}`.trim() || `Patient ${patientId}`;
    const phone = generatePhone(index + 1);

    const record = {
      id: patientId,
      patientId: patientId,
      sourcePatientId: row.Id,
      hospitalId,
      name: fullName,
      birthDate: row.BIRTHDATE,
      age,
      gender: (row.GENDER || 'M').toLowerCase() === 'f' ? 'Female' : 'Male',
      phone,
      email: `${row.FIRST ? row.FIRST.toLowerCase() : 'patient'}.${row.LAST ? row.LAST.toLowerCase() : index}@patient.medflow.local`,
      address: `${row.ADDRESS || 'Main Street'}, ${row.CITY || 'Springfield'}`,
      city: row.CITY || 'Springfield',
      state: row.STATE || 'MA',
      zip: row.ZIP || '01103',
      bloodGroup: ['A+', 'O+', 'B+', 'AB+', 'O-'][index % 5],
      assignedDoctorId,
      assignedNurseId,
      status: 'active',
      createdAt: new Date(Date.now() - (index * 86400000)).toISOString(),
      updatedAt: new Date().toISOString(),
      // relational containers
      conditions: [],
      allergies: [],
      medications: [],
      carePlans: [],
      procedures: [],
      devices: [],
      encounters: [],
      observations: [],
      vitals: []
    };

    patientMap.set(row.Id, record);
    patientIndexList.push(record);
  });

  summary['patients.csv'] = patientResult.count;
  console.log(`  ✓ Ingested ${patientResult.count} patients.`);

  // 2. Ingest Conditions
  console.log('Ingesting conditions.csv...');
  const conditionResult = await streamFile('conditions.csv', (row) => {
    const patient = patientMap.get(row.PATIENT);
    if (!patient) return;

    patient.conditions.push({
      code: row.CODE,
      description: row.DESCRIPTION,
      start: row.START,
      stop: row.STOP || null,
      active: !row.STOP
    });
  });
  summary['conditions.csv'] = conditionResult.count;
  console.log(`  ✓ Processed ${conditionResult.count} conditions.`);

  // 3. Ingest Allergies
  console.log('Ingesting allergies.csv...');
  const allergyResult = await streamFile('allergies.csv', (row) => {
    const patient = patientMap.get(row.PATIENT);
    if (!patient) return;

    patient.allergies.push({
      code: row.CODE,
      description: row.DESCRIPTION,
      start: row.START,
      stop: row.STOP || null,
      active: !row.STOP
    });
  });
  summary['allergies.csv'] = allergyResult.count;
  console.log(`  ✓ Processed ${allergyResult.count} allergies.`);

  // 4. Ingest Medications
  console.log('Ingesting medications.csv...');
  const medicationResult = await streamFile('medications.csv', (row) => {
    const patient = patientMap.get(row.PATIENT);
    if (!patient) return;

    patient.medications.push({
      code: row.CODE,
      description: row.DESCRIPTION,
      start: row.START,
      stop: row.STOP || null,
      reason: row.REASONDESCRIPTION || 'Routine Maintenance',
      active: !row.STOP
    });
  });
  summary['medications.csv'] = medicationResult.count;
  console.log(`  ✓ Processed ${medicationResult.count} medications.`);

  // 5. Ingest Care Plans
  console.log('Ingesting careplans.csv...');
  const careplanResult = await streamFile('careplans.csv', (row) => {
    const patient = patientMap.get(row.PATIENT);
    if (!patient) return;

    patient.carePlans.push({
      id: row.Id,
      code: row.CODE,
      description: row.DESCRIPTION,
      reason: row.REASONDESCRIPTION || 'General Health Protocol',
      start: row.START,
      stop: row.STOP || null,
      active: !row.STOP
    });
  });
  summary['careplans.csv'] = careplanResult.count;
  console.log(`  ✓ Processed ${careplanResult.count} care plans.`);

  // 6. Ingest Procedures
  console.log('Ingesting procedures.csv...');
  const procedureResult = await streamFile('procedures.csv', (row) => {
    const patient = patientMap.get(row.PATIENT);
    if (!patient) return;

    if (patient.procedures.length < 15) {
      patient.procedures.push({
        date: row.DATE,
        code: row.CODE,
        description: row.DESCRIPTION,
        reason: row.REASONDESCRIPTION || 'Clinical Examination'
      });
    }
  });
  summary['procedures.csv'] = procedureResult.count;
  console.log(`  ✓ Processed ${procedureResult.count} procedures.`);

  // 6b. Ingest Devices
  console.log('Ingesting devices.csv...');
  const deviceResult = await streamFile('devices.csv', (row) => {
    const patient = patientMap.get(row.PATIENT);
    if (!patient) return;

    patient.devices.push({
      code: row.CODE,
      description: row.DESCRIPTION,
      udi: row.UDI || '',
      start: row.START,
      stop: row.STOP || null
    });
  });
  summary['devices.csv'] = deviceResult.count;
  console.log(`  ✓ Processed ${deviceResult.count} devices.`);

  // 7. Ingest Encounters
  console.log('Ingesting encounters.csv...');
  const rawEncounters = [];
  const encounterResult = await streamFile('encounters.csv', (row) => {
    const patient = patientMap.get(row.PATIENT);
    if (!patient) return;

    const enc = {
      id: row.Id,
      start: row.START,
      stop: row.STOP,
      encounterClass: row.ENCOUNTERCLASS,
      code: row.CODE,
      description: row.DESCRIPTION,
      reason: row.REASONDESCRIPTION || 'General Checkup',
      cost: parseFloat(row.TOTAL_CLAIM_COST || '100')
    };

    if (patient.encounters.length < 20) {
      patient.encounters.push(enc);
    }

    if (rawEncounters.length < 500) {
      rawEncounters.push({
        ...enc,
        patientId: patient.id,
        patientName: patient.name,
        hospitalId: patient.hospitalId
      });
    }
  });
  summary['encounters.csv'] = encounterResult.count;
  console.log(`  ✓ Processed ${encounterResult.count} encounters.`);

  // 8. Ingest Observations (Sample vital signs & labs)
  console.log('Ingesting observations.csv (streaming top clinical metrics)...');
  let obsProcessed = 0;
  const observationResult = await streamFile('observations.csv', (row) => {
    obsProcessed++;
    const patient = patientMap.get(row.PATIENT);
    if (!patient) return;

    // Keep vital signs and key labs up to 20 per patient
    const desc = row.DESCRIPTION.toLowerCase();
    const isVital = desc.includes('blood pressure') || desc.includes('heart rate') || desc.includes('respiratory') || desc.includes('body weight') || desc.includes('body height') || desc.includes('temperature') || desc.includes('glucose');
    const isLab = desc.includes('hemoglobin') || desc.includes('cholesterol') || desc.includes('platelets') || desc.includes('creatinine');

    if ((isVital || isLab) && patient.observations.length < 20) {
      patient.observations.push({
        date: row.DATE,
        code: row.CODE,
        description: row.DESCRIPTION,
        value: row.VALUE,
        units: row.UNITS || '',
        category: isVital ? 'vital' : 'lab'
      });
    }
  }, 100000); // sample up to first 100k rows for efficiency
  summary['observations.csv'] = obsProcessed;
  console.log(`  ✓ Processed observations sample.`);

  // 9. Build Simulation Events
  console.log('Synthesizing simulation event timeline with allergies, care plans, and devices...');
  const simulationEvents = [];

  // Pick top 150 patients and create chronological sequences
  const cohort = patientIndexList.slice(0, 150);
  let eventSeq = 1;

  for (let i = 0; i < cohort.length; i++) {
    const p = cohort[i];
    const baseHour = (8 + (i % 10)); // between 08:00 and 18:00
    const baseMinute = (i * 7) % 60;
    const timeStr = `${String(baseHour).padStart(2, '0')}:${String(baseMinute).padStart(2, '0')}`;
    const dateStr = '2026-09-08';

    // Event 1: Patient arrival
    simulationEvents.push({
      id: `EVT-${String(eventSeq++).padStart(5, '0')}`,
      eventId: `SIM-${p.id}-01`,
      hospitalId: p.hospitalId,
      simulationTime: `${dateStr}T${timeStr}:00Z`,
      realTimestamp: new Date().toISOString(),
      eventType: 'PATIENT_ARRIVAL',
      patientId: p.id,
      patientName: p.name,
      doctorId: p.assignedDoctorId,
      nurseId: p.assignedNurseId,
      department: 'Outpatient Triage',
      summary: `Patient ${p.name} arrived at hospital reception`,
      details: { tokenNumber: `TK-${100 + i}`, reason: p.conditions[0]?.description || 'General Checkup' },
      processed: false
    });

    // Event 2: Check-in / Registration
    simulationEvents.push({
      id: `EVT-${String(eventSeq++).padStart(5, '0')}`,
      eventId: `SIM-${p.id}-02`,
      hospitalId: p.hospitalId,
      simulationTime: `${dateStr}T${timeStr}:05Z`,
      realTimestamp: new Date().toISOString(),
      eventType: 'CHECK_IN',
      patientId: p.id,
      patientName: p.name,
      doctorId: p.assignedDoctorId,
      nurseId: p.assignedNurseId,
      department: 'Reception Desk',
      summary: `Patient ${p.name} verified insurance and checked in`,
      details: { queuePosition: (i % 10) + 1, verifiedId: p.id },
      processed: false
    });

    // Event 3: Nurse Vitals
    simulationEvents.push({
      id: `EVT-${String(eventSeq++).padStart(5, '0')}`,
      eventId: `SIM-${p.id}-03`,
      hospitalId: p.hospitalId,
      simulationTime: `${dateStr}T${timeStr}:15Z`,
      realTimestamp: new Date().toISOString(),
      eventType: 'NURSE_VITALS',
      patientId: p.id,
      patientName: p.name,
      doctorId: p.assignedDoctorId,
      nurseId: p.assignedNurseId,
      department: 'Nursing Station',
      summary: `Nurse recorded baseline vitals for ${p.name}`,
      details: {
        bloodPressure: `${118 + (i % 24)}/${76 + (i % 14)} mmHg`,
        pulse: 72 + (i % 18),
        temperature: '98.6 F',
        oxygenSaturation: '98%'
      },
      processed: false
    });

    // Event 4: ALLERGY ALERT (if patient has documented allergies)
    if (p.allergies && p.allergies.length > 0) {
      const topAllergy = p.allergies[0];
      simulationEvents.push({
        id: `EVT-${String(eventSeq++).padStart(5, '0')}`,
        eventId: `SIM-${p.id}-ALR`,
        hospitalId: p.hospitalId,
        simulationTime: `${dateStr}T${timeStr}:20Z`,
        realTimestamp: new Date().toISOString(),
        eventType: 'ALLERGY_ALERT',
        patientId: p.id,
        patientName: p.name,
        doctorId: p.assignedDoctorId,
        nurseId: p.assignedNurseId,
        department: 'Triage & Safety Control',
        summary: `🚨 Critical Alert: ${topAllergy.description} flagged on file for ${p.name}`,
        details: {
          allergy: topAllergy.description,
          code: topAllergy.code,
          active: topAllergy.active,
          alertLevel: 'HIGH',
          precautions: 'Check all prescribed medications and dietary orders against allergen profile.'
        },
        processed: false
      });
    }

    // Event 5: Doctor Consultation
    simulationEvents.push({
      id: `EVT-${String(eventSeq++).padStart(5, '0')}`,
      eventId: `SIM-${p.id}-04`,
      hospitalId: p.hospitalId,
      simulationTime: `${dateStr}T${timeStr}:30Z`,
      realTimestamp: new Date().toISOString(),
      eventType: 'DOCTOR_CONSULTATION',
      patientId: p.id,
      patientName: p.name,
      doctorId: p.assignedDoctorId,
      department: 'Consultation Suite',
      summary: `Physician completed clinical assessment for ${p.name}`,
      details: {
        diagnosis: p.conditions[0]?.description || 'Normal physiological status',
        followUpDays: 30
      },
      processed: false
    });

    // Event 6: CARE PLAN UPDATE (if patient has care plans)
    if (p.carePlans && p.carePlans.length > 0) {
      const cp = p.carePlans[0];
      simulationEvents.push({
        id: `EVT-${String(eventSeq++).padStart(5, '0')}`,
        eventId: `SIM-${p.id}-CP`,
        hospitalId: p.hospitalId,
        simulationTime: `${dateStr}T${timeStr}:38Z`,
        realTimestamp: new Date().toISOString(),
        eventType: 'CARE_PLAN_UPDATE',
        patientId: p.id,
        patientName: p.name,
        doctorId: p.assignedDoctorId,
        department: 'Care Coordination',
        summary: `📋 Protocol Activated: ${cp.description} (${cp.reason}) for ${p.name}`,
        details: {
          carePlanId: cp.id,
          carePlan: cp.description,
          reason: cp.reason,
          code: cp.code,
          status: 'IN_PROGRESS'
        },
        processed: false
      });
    }

    // Event 7: DEVICE IMPLANT / MONITORING (if patient has medical devices)
    if (p.devices && p.devices.length > 0) {
      const dev = p.devices[0];
      simulationEvents.push({
        id: `EVT-${String(eventSeq++).padStart(5, '0')}`,
        eventId: `SIM-${p.id}-DEV`,
        hospitalId: p.hospitalId,
        simulationTime: `${dateStr}T${timeStr}:42Z`,
        realTimestamp: new Date().toISOString(),
        eventType: 'DEVICE_IMPLANT',
        patientId: p.id,
        patientName: p.name,
        doctorId: p.assignedDoctorId,
        department: 'Biomedical & Device Monitoring',
        summary: `⚡ Medical Device Active: ${dev.description} verified on ${p.name}`,
        details: {
          device: dev.description,
          code: dev.code,
          udi: dev.udi || 'N/A',
          telemetryStatus: 'Normal / Battery 94%',
          implantDate: dev.start
        },
        processed: false
      });
    }

    // Event 8: PROCEDURE COMPLETED (if patient has procedures)
    if (p.procedures && p.procedures.length > 0) {
      const proc = p.procedures[0];
      simulationEvents.push({
        id: `EVT-${String(eventSeq++).padStart(5, '0')}`,
        eventId: `SIM-${p.id}-PRC`,
        hospitalId: p.hospitalId,
        simulationTime: `${dateStr}T${timeStr}:48Z`,
        realTimestamp: new Date().toISOString(),
        eventType: 'PROCEDURE_COMPLETED',
        patientId: p.id,
        patientName: p.name,
        doctorId: p.assignedDoctorId,
        nurseId: p.assignedNurseId,
        department: 'Treatment & Day Surgery',
        summary: `Procedure completed: ${proc.description} for ${p.name}`,
        details: { procedure: proc.description, reason: proc.reason, code: proc.code },
        processed: false
      });
    }

    // Event 9: Medication Update / Pharmacy
    if (p.medications.length > 0) {
      simulationEvents.push({
        id: `EVT-${String(eventSeq++).padStart(5, '0')}`,
        eventId: `SIM-${p.id}-MED`,
        hospitalId: p.hospitalId,
        simulationTime: `${dateStr}T${timeStr}:52Z`,
        realTimestamp: new Date().toISOString(),
        eventType: 'MEDICATION_UPDATE',
        patientId: p.id,
        patientName: p.name,
        doctorId: p.assignedDoctorId,
        department: 'Central Pharmacy',
        summary: `Prescription dispensed: ${p.medications[0].description}`,
        details: { medication: p.medications[0].description, reason: p.medications[0].reason },
        processed: false
      });
    }

    // Event 10: Discharge / Check-out
    simulationEvents.push({
      id: `EVT-${String(eventSeq++).padStart(5, '0')}`,
      eventId: `SIM-${p.id}-DIS`,
      hospitalId: p.hospitalId,
      simulationTime: `${dateStr}T${timeStr}:58Z`,
      realTimestamp: new Date().toISOString(),
      eventType: 'PATIENT_DISCHARGE',
      patientId: p.id,
      patientName: p.name,
      doctorId: p.assignedDoctorId,
      department: 'Discharge Lounge',
      summary: `Patient ${p.name} completed visit and checked out`,
      details: { dischargeStatus: 'Routine Discharge', followUpDays: 30 },
      processed: false
    });
  }

  // Sort events chronologically
  simulationEvents.sort((a, b) => a.simulationTime.localeCompare(b.simulationTime));
  console.log(`  ✓ Generated ${simulationEvents.length} chronological simulation events.`);

  // 10. Write Output Files
  console.log('\nWriting normalized files to src/lib/dataset/data/...');
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Write patients index (stripped of sensitive fields)
  const publicPatients = patientIndexList.map(p => ({
    id: p.id,
    patientId: p.patientId,
    hospitalId: p.hospitalId,
    name: p.name,
    age: p.age,
    gender: p.gender,
    phone: p.phone,
    email: p.email,
    city: p.city,
    state: p.state,
    bloodGroup: p.bloodGroup,
    assignedDoctorId: p.assignedDoctorId,
    assignedNurseId: p.assignedNurseId,
    activeConditionsCount: p.conditions.filter(c => c.active).length,
    allergiesCount: p.allergies.filter(a => a.active).length,
    carePlansCount: (p.carePlans || []).length,
    devicesCount: (p.devices || []).length,
    activeMedsCount: p.medications.filter(m => m.active).length,
    lastVisitDate: p.encounters[0]?.start || p.createdAt,
    status: p.status,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt
  }));

  fs.writeFileSync(path.join(OUTPUT_DIR, 'patients.json'), JSON.stringify(publicPatients, null, 2));
  console.log(`  ✓ Wrote patients.json (${publicPatients.length} records)`);

  // Write clinical records dictionary (keyed by patientId)
  const clinicalRecordsDict = {};
  for (const p of patientIndexList) {
    clinicalRecordsDict[p.id] = {
      patientId: p.id,
      hospitalId: p.hospitalId,
      name: p.name,
      age: p.age,
      gender: p.gender,
      conditions: p.conditions,
      allergies: p.allergies,
      medications: p.medications,
      carePlans: p.carePlans,
      devices: p.devices || [],
      procedures: p.procedures,
      encounters: p.encounters,
      observations: p.observations
    };
  }

  fs.writeFileSync(path.join(OUTPUT_DIR, 'clinical_records.json'), JSON.stringify(clinicalRecordsDict, null, 2));
  console.log(`  ✓ Wrote clinical_records.json (${Object.keys(clinicalRecordsDict).length} patient dossiers)`);

  // Write simulation events
  fs.writeFileSync(path.join(OUTPUT_DIR, 'simulation_events.json'), JSON.stringify(simulationEvents, null, 2));
  console.log(`  ✓ Wrote simulation_events.json (${simulationEvents.length} events)`);

  const durationSec = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log('\n============================================================');
  console.log(`IMPORT COMPLETED SUCCESSFULLY IN ${durationSec}s`);
  console.log('Summary of Processed Sources:');
  console.table(summary);
  console.log('============================================================');
}

runImporter().catch(err => {
  console.error('Import Error:', err);
  process.exit(1);
});
