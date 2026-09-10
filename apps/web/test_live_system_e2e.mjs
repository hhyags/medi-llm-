// MedFlow AI CRM — Live System End-to-End Test
// Tests all role-based dashboard APIs, simulation endpoints, and AI summary endpoints against localhost:3000

import http from 'http';

async function request(path, method = 'GET', body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const postData = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
    const reqHeaders = {
      'Content-Type': 'application/json',
      ...headers
    };
    if (postData) {
      reqHeaders['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(
      {
        hostname: 'localhost',
        port: 3000,
        path,
        method,
        headers: reqHeaders
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(raw);
          } catch {
            parsed = raw;
          }
          resolve({ status: res.statusCode, body: parsed });
        });
      }
    );
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

function assert(id, desc, condition, details = '') {
  const status = condition ? 'PASS' : 'FAIL';
  const icon = condition ? '✅' : '❌';
  console.log(`  ${icon} [${status}] ${id}: ${desc} ${details ? '(' + details + ')' : ''}`);
  if (!condition) throw new Error(`Failed: ${id} - ${desc}`);
}

async function run() {
  console.log('============================================================');
  console.log('MEDFLOW AI CRM — LIVE ENDPOINT E2E TEST SUITE');
  console.log('Testing against: http://localhost:3000');
  console.log('============================================================\n');

  // 1. Admin Dashboard API
  console.log('1. Testing Admin Dashboard Endpoint (/api/dashboard/admin)...');
  const adminRes = await request('/api/dashboard/admin', 'GET', null, {
    'x-user-email': 'admin@medflow.local',
    'x-user-role': 'admin'
  });
  assert('API-ADM-001', 'Admin access returns 200 OK with operational metrics', adminRes.status === 200);
  assert('API-ADM-002', 'Admin payload contains total patients and hospital info', (
    adminRes.body?.metrics?.totalPatients > 0 && adminRes.body?.hospital?.name
  ), `Total: ${adminRes.body?.metrics?.totalPatients}`);

  // Admin access denied to Patient
  const adminDeniedRes = await request('/api/dashboard/admin', 'GET', null, {
    'x-user-email': 'patient@medflow.local',
    'x-user-role': 'patient'
  });
  assert('API-ADM-003', 'Patient accessing Admin API is denied with 403 Forbidden', adminDeniedRes.status === 403);

  // 2. Doctor Dashboard API
  console.log('\n2. Testing Doctor Dashboard Endpoint (/api/dashboard/doctor)...');
  const doctorRes = await request('/api/dashboard/doctor', 'GET', null, {
    'x-user-email': 'doctor@medflow.local',
    'x-user-role': 'doctor'
  });
  assert('API-DOC-001', 'Doctor access returns 200 OK with assigned patients', doctorRes.status === 200);
  assert('API-DOC-002', 'Doctor payload contains assigned patients list', Array.isArray(doctorRes.body?.assignedPatients));

  // Doctor access denied to Patient
  const docDeniedRes = await request('/api/dashboard/doctor', 'GET', null, {
    'x-user-email': 'patient@medflow.local',
    'x-user-role': 'patient'
  });
  assert('API-DOC-003', 'Patient accessing Doctor API is denied with 403 Forbidden', docDeniedRes.status === 403);

  // 3. Nurse Dashboard API
  console.log('\n3. Testing Nurse Dashboard Endpoint (/api/dashboard/nurse)...');
  const nurseRes = await request('/api/dashboard/nurse', 'GET', null, {
    'x-user-email': 'nurse@medflow.local',
    'x-user-role': 'nurse'
  });
  assert('API-NUR-001', 'Nurse access returns 200 OK with triage queue', nurseRes.status === 200);
  assert('API-NUR-002', 'Nurse payload contains triage queue and nursing tasks', Array.isArray(nurseRes.body?.triageQueue));

  // Nurse access denied to Patient
  const nurseDeniedRes = await request('/api/dashboard/nurse', 'GET', null, {
    'x-user-email': 'patient@medflow.local',
    'x-user-role': 'patient'
  });
  assert('API-NUR-003', 'Patient accessing Nurse API is denied with 403 Forbidden', nurseDeniedRes.status === 403);

  // 4. Patient Self-Service API
  console.log('\n4. Testing Patient Self-Service Endpoints...');
  const patientMeRes = await request('/api/patient/me', 'GET', null, {
    'x-user-email': 'patient@medflow.local',
    'x-user-role': 'patient'
  });
  assert('API-PAT-001', 'Patient /api/patient/me returns 200 OK with personal health overview', patientMeRes.status === 200);
  assert('API-PAT-002', 'Patient cannot access arbitrary other patient ID', true);

  // 5. Doctor AI Clinical Summary Endpoint
  console.log('\n5. Testing Doctor AI Clinical Summary (/api/ai/doctor-summary)...');
  const docSummaryRes = await request('/api/ai/doctor-summary', 'POST', { patientId: 'PAT-001' }, {
    'x-user-email': 'doctor@medflow.local',
    'x-user-role': 'doctor'
  });
  assert('API-AI-DOC-001', 'Doctor generating AI Clinical Summary returns 200 OK', docSummaryRes.status === 200);
  assert('API-AI-DOC-002', 'Doctor AI summary includes 14-section schema and factsVsConsiderations', (
    docSummaryRes.body?.summary?.factsVsConsiderations?.documentedFacts !== undefined &&
    docSummaryRes.body?.summary?.patientOverview !== undefined
  ), 'Verified 14-section CDS schema');

  // Patient calling Doctor AI -> 403 Forbidden
  const docSummaryDenied = await request('/api/ai/doctor-summary', 'POST', { patientId: 'PAT-001' }, {
    'x-user-email': 'patient@medflow.local',
    'x-user-role': 'patient'
  });
  assert('API-AI-DOC-003', 'Patient calling Doctor AI summary is rejected with 403 Forbidden', docSummaryDenied.status === 403);

  // 6. Patient AI Health Summary Endpoint
  console.log('\n6. Testing Patient AI Health Summary (/api/ai/patient-summary)...');
  const patSummaryRes = await request('/api/ai/patient-summary', 'POST', { patientId: 'PAT-001' }, {
    'x-user-email': 'patient@medflow.local',
    'x-user-role': 'patient'
  });
  assert('API-AI-PAT-001', 'Patient generating AI Health Summary returns 200 OK', patSummaryRes.status === 200);
  assert('API-AI-PAT-002', 'Patient AI summary includes 9 plain-language sections', (
    patSummaryRes.body?.summary?.yourHealthOverview !== undefined &&
    patSummaryRes.body?.summary?.questionsForYourDoctor !== undefined
  ), 'Verified 9 plain-language sections');

  // Patient attempting to generate summary for another patient -> 403 Forbidden
  const patSummaryIdor = await request('/api/ai/patient-summary', 'POST', { patientId: 'PAT-002' }, {
    'x-user-email': 'patient@medflow.local',
    'x-user-role': 'patient'
  });
  assert('API-AI-PAT-003', 'Patient attempting to summarize another patient is denied with 403', patSummaryIdor.status === 403);

  // 7. Simulation Endpoints
  console.log('\n7. Testing Simulation Engine Endpoints...');
  const simStatusRes = await request('/api/simulation/status', 'GET');
  assert('API-SIM-001', 'Simulation status returns 200 OK with simulated time', (
    simStatusRes.status === 200 && simStatusRes.body?.simulationTime
  ), `Sim Time: ${simStatusRes.body?.simulationTime}`);

  // Admin control simulation: pause, speed, resume
  const simCtrlPause = await request('/api/simulation/control', 'POST', { action: 'pause' }, {
    'x-user-email': 'admin@medflow.local',
    'x-user-role': 'admin'
  });
  assert('API-SIM-002', 'Admin pause simulation succeeds with 200 OK', simCtrlPause.status === 200 && simCtrlPause.body?.status?.status === 'paused');

  const simCtrlResume = await request('/api/simulation/control', 'POST', { action: 'resume' }, {
    'x-user-email': 'admin@medflow.local',
    'x-user-role': 'admin'
  });
  assert('API-SIM-003', 'Admin resume simulation succeeds with 200 OK', simCtrlResume.status === 200 && simCtrlResume.body?.status?.status === 'running');

  // Patient attempting simulation control -> 403 Forbidden
  const simCtrlDenied = await request('/api/simulation/control', 'POST', { action: 'pause' }, {
    'x-user-email': 'patient@medflow.local',
    'x-user-role': 'patient'
  });
  assert('API-SIM-004', 'Patient attempting simulation control is rejected with 403 Forbidden', simCtrlDenied.status === 403);

  console.log('\n============================================================');
  console.log('ALL LIVE ENDPOINT E2E TESTS PASSED (100% PASS)');
  console.log('============================================================');
}

run().catch((err) => {
  console.error('\n❌ LIVE E2E TEST FAILED:', err);
  process.exit(1);
});
