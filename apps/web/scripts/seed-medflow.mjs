// MedFlow AI CRM — Master Seeding Script
import { execSync } from 'child_process';

console.log('>>> [1/3] Validating Synthea CSV datasets...');
execSync('node scripts/validate-synthea.mjs', { stdio: 'inherit' });

console.log('\n>>> [2/3] Importing Synthea records and indexing clinical entities...');
execSync('node scripts/import-synthea.mjs', { stdio: 'inherit' });

console.log('\n>>> [3/3] Seeding demo user profiles...');
execSync('node scripts/seed-demo-users.mjs', { stdio: 'inherit' });

console.log('\n✅ MEDFLOW DATA PIPELINE READY FOR LOCAL EXECUTION & SIMULATION.');
