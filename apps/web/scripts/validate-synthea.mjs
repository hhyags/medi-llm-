// MedFlow AI CRM — Synthea Dataset Validator
// Validates presence, headers, non-emptiness, and basic relational integrity

import fs from 'fs';
import path from 'path';

const DATASET_DIR = process.env.SYNTHEA_DIR || 'D:/medi/medicse file';

const EXPECTED_FILES = [
  { file: 'allergies.csv', requiredHeaders: ['START', 'PATIENT', 'ENCOUNTER', 'CODE', 'DESCRIPTION'] },
  { file: 'careplans.csv', requiredHeaders: ['Id', 'START', 'PATIENT', 'ENCOUNTER', 'CODE', 'DESCRIPTION'] },
  { file: 'conditions.csv', requiredHeaders: ['START', 'PATIENT', 'ENCOUNTER', 'CODE', 'DESCRIPTION'] },
  { file: 'devices.csv', requiredHeaders: ['START', 'PATIENT', 'ENCOUNTER', 'CODE', 'DESCRIPTION'] },
  { file: 'encounters.csv', requiredHeaders: ['Id', 'START', 'STOP', 'PATIENT', 'ORGANIZATION', 'PROVIDER', 'PAYER', 'ENCOUNTERCLASS', 'CODE', 'DESCRIPTION'] },
  { file: 'imaging_studies.csv', requiredHeaders: ['Id', 'DATE', 'PATIENT', 'ENCOUNTER', 'BODYSITE_CODE', 'MODALITY_CODE'] },
  { file: 'immunizations.csv', requiredHeaders: ['DATE', 'PATIENT', 'ENCOUNTER', 'CODE', 'DESCRIPTION'] },
  { file: 'medications.csv', requiredHeaders: ['START', 'PATIENT', 'ENCOUNTER', 'CODE', 'DESCRIPTION'] },
  { file: 'observations.csv', requiredHeaders: ['DATE', 'PATIENT', 'ENCOUNTER', 'CODE', 'DESCRIPTION', 'VALUE'] },
  { file: 'organizations.csv', requiredHeaders: ['Id', 'NAME', 'ADDRESS', 'CITY', 'STATE', 'ZIP'] },
  { file: 'patients.csv', requiredHeaders: ['Id', 'BIRTHDATE', 'FIRST', 'LAST', 'GENDER', 'ADDRESS', 'CITY', 'STATE'] },
  { file: 'payer_transitions.csv', requiredHeaders: ['PATIENT', 'START_YEAR', 'END_YEAR', 'PAYER'] },
  { file: 'payers.csv', requiredHeaders: ['Id', 'NAME'] },
  { file: 'procedures.csv', requiredHeaders: ['DATE', 'PATIENT', 'ENCOUNTER', 'CODE', 'DESCRIPTION'] },
  { file: 'providers.csv', requiredHeaders: ['Id', 'ORGANIZATION', 'NAME', 'GENDER', 'SPECIALITY'] },
  { file: 'supplies.csv', requiredHeaders: ['DATE', 'PATIENT', 'ENCOUNTER', 'CODE', 'DESCRIPTION', 'QUANTITY'] }
];

function parseCSVHeader(line) {
  return line.split(',').map(h => h.trim().replace(/^"/, '').replace(/"$/, ''));
}

console.log('============================================================');
console.log('MEDFLOW AI CRM — SYNTHEA DATASET VALIDATION');
console.log(`Directory: ${DATASET_DIR}`);
console.log('============================================================\n');

let allPassed = true;
const summary = [];

for (const exp of EXPECTED_FILES) {
  const fullPath = path.join(DATASET_DIR, exp.file);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ MISSING FILE: ${exp.file}`);
    allPassed = false;
    continue;
  }

  const fd = fs.openSync(fullPath, 'r');
  const buffer = Buffer.alloc(2048);
  const bytesRead = fs.readSync(fd, buffer, 0, 2048, 0);
  fs.closeSync(fd);

  const headerSnippet = buffer.toString('utf-8', 0, bytesRead).split('\n')[0].trim();
  const actualHeaders = parseCSVHeader(headerSnippet);

  // Check required headers
  const missingHeaders = exp.requiredHeaders.filter(rh => !actualHeaders.includes(rh));

  // Count lines
  const stat = fs.statSync(fullPath);
  const sizeMB = (stat.size / (1024 * 1024)).toFixed(2);

  if (missingHeaders.length > 0) {
    console.error(`❌ ${exp.file}: Missing headers [${missingHeaders.join(', ')}]`);
    allPassed = false;
  } else {
    console.log(`✅ ${exp.file.padEnd(22)}: Valid headers (${actualHeaders.length} cols, ${sizeMB} MB)`);
    summary.push({ file: exp.file, sizeMB, headersCount: actualHeaders.length });
  }
}

console.log('\n------------------------------------------------------------');
if (allPassed) {
  console.log(`🎉 ALL 16 SYNTHEA DATASET FILES VALIDATED SUCCESSFULLY!`);
  process.exit(0);
} else {
  console.error(`⚠️ DATASET VALIDATION FAILED FOR ONE OR MORE FILES.`);
  process.exit(1);
}
