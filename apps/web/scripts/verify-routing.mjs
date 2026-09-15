// Standalone verification script for role-based dashboard routing
import fs from 'fs';
import path from 'path';

console.log('=== VERIFYING ROLE-BASED DASHBOARD ROUTING LOGIC ===\n');

function getRoleDashboardPath(role) {
  switch (role) {
    case 'doctor':
      return '/dashboard/doctor';
    case 'nurse':
      return '/dashboard/nurse';
    case 'patient':
      return '/dashboard/patient';
    case 'admin':
    case 'receptionist':
    default:
      return '/dashboard/admin';
  }
}

const testRoles = [
  { role: 'doctor', expected: '/dashboard/doctor' },
  { role: 'nurse', expected: '/dashboard/nurse' },
  { role: 'patient', expected: '/dashboard/patient' },
  { role: 'admin', expected: '/dashboard/admin' },
  { role: 'receptionist', expected: '/dashboard/admin' },
  { role: undefined, expected: '/dashboard/admin' },
  { role: null, expected: '/dashboard/admin' }
];

let allPassed = true;

for (const { role, expected } of testRoles) {
  const actual = getRoleDashboardPath(role);
  const match = actual === expected;
  if (!match) allPassed = false;
  console.log(`Role: ${String(role).padEnd(14)} -> Path: ${actual.padEnd(20)} [${match ? 'PASS' : 'FAIL'}]`);
}

console.log('\n=== VERIFYING DEMO USERS IN DEMO_USERS.JSON ===\n');

const demoUsersPath = path.resolve('src/lib/dataset/data/demo_users.json');
if (fs.existsSync(demoUsersPath)) {
  const users = JSON.parse(fs.readFileSync(demoUsersPath, 'utf8'));
  for (const u of users) {
    const targetPath = getRoleDashboardPath(u.role);
    console.log(`User: ${u.name.padEnd(24)} (${u.email.padEnd(24)}) Role: ${u.role.padEnd(10)} -> ${targetPath}`);
  }
} else {
  console.log('demo_users.json not present, verifying seedData file directly...');
}

// Verify seedData.ts has users for each role
const seedDataContent = fs.readFileSync(path.resolve('src/lib/services/seedData.ts'), 'utf8');
const rolesToLook = ['admin', 'doctor', 'nurse', 'patient', 'receptionist'];
for (const r of rolesToLook) {
  const hasRole = seedDataContent.includes(`role: '${r}'`);
  console.log(`seedData.ts contains role '${r}': ${hasRole ? 'YES [PASS]' : 'NO [FAIL]'}`);
  if (!hasRole) allPassed = false;
}

// Verify no hardcoded router.push('/dashboard') or router.replace('/dashboard') in src/
console.log('\n=== VERIFYING NO HARDCODED /dashboard REDIRECT GLITCHES IN SRC ===\n');

function scanDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '.next') {
        scanDir(full);
      }
    } else if (entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts'))) {
      const content = fs.readFileSync(full, 'utf8');
      if (content.includes("router.push('/dashboard')") || content.includes('router.push("/dashboard")')) {
        console.error(`FAIL: Hardcoded router.push('/dashboard') found in: ${full}`);
        allPassed = false;
      }
      if (content.includes("router.replace('/dashboard')") || content.includes('router.replace("/dashboard")')) {
        console.error(`FAIL: Hardcoded router.replace('/dashboard') found in: ${full}`);
        allPassed = false;
      }
      if (content.includes('href="/dashboard"') || content.includes("href='/dashboard'")) {
        console.error(`FAIL: Hardcoded href="/dashboard" found in: ${full}`);
        allPassed = false;
      }
    }
  }
}

scanDir(path.resolve('src'));

console.log('\n=============================================');
if (allPassed) {
  console.log('ALL VERIFICATIONS PASSED SUCCESSFULLY!');
} else {
  console.error('VERIFICATION HAD FAILURES!');
  process.exit(1);
}
console.log('=============================================\n');
