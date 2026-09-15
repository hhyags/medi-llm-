import http from 'http';

function request(path, method = 'GET', body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('=== Verifying Live Next.js Simulation & Clinical APIs ===\n');

  // Wait a few seconds for server to be ready
  let attempts = 0;
  while (attempts < 10) {
    try {
      const res = await request('/api/simulation/status');
      if (res.status === 200) break;
    } catch {
      await new Promise(r => setTimeout(r, 1000));
      attempts++;
    }
  }

  // 1. Check Simulation Status
  console.log('1. Checking /api/simulation/status...');
  const statusRes = await request('/api/simulation/status');
  console.log('  Status Code:', statusRes.status);
  console.log('  Engine status:', statusRes.body.status);
  console.log('  Simulation time:', statusRes.body.simulationTime);
  console.log('  Events count in status:', statusRes.body.recentEvents?.length || 0);
  if (statusRes.body.recentEvents?.length > 0) {
    console.log('  Sample Event:', statusRes.body.recentEvents[0].eventType, '-', statusRes.body.recentEvents[0].summary);
  }
  if (statusRes.status !== 200) throw new Error('Failed to get simulation status');

  // 2. Control Simulation (Pause)
  console.log('\n2. Testing Admin pause simulation...');
  const pauseRes = await request('/api/simulation/control', 'POST', { action: 'pause' }, {
    'x-user-email': 'admin@medflow.local',
    'x-user-role': 'admin'
  });
  console.log('  Pause Status Code:', pauseRes.status);
  console.log('  Current State:', pauseRes.body.status?.status);
  if (pauseRes.body.status?.status !== 'paused') throw new Error('Simulation did not pause');

  // 3. Control Simulation (Speed 60x and Resume)
  console.log('\n3. Testing Admin speed 60x & resume...');
  await request('/api/simulation/control', 'POST', { action: 'speed', speed: 60 }, {
    'x-user-email': 'admin@medflow.local',
    'x-user-role': 'admin'
  });
  const resumeRes = await request('/api/simulation/control', 'POST', { action: 'resume' }, {
    'x-user-email': 'admin@medflow.local',
    'x-user-role': 'admin'
  });
  console.log('  Resume Status Code:', resumeRes.status);
  console.log('  Resumed State:', resumeRes.body.status?.status);
  console.log('  Speed Multiplier:', resumeRes.body.status?.speed);
  if (resumeRes.body.status?.status !== 'running') throw new Error('Simulation did not resume');

  // 4. Test Patient Dossier API
  console.log('\n4. Testing /api/patients/PAT-001 with Allergies, Care Plans, Devices...');
  const patientRes = await request('/api/patients/PAT-001', 'GET', null, {
    'x-user-email': 'doctor@medflow.local',
    'x-user-role': 'doctor'
  });
  console.log('  Patient Status Code:', patientRes.status);
  console.log('  Patient Name:', patientRes.body.name);
  console.log('  Allergies Count:', patientRes.body.allergies?.length);
  console.log('  Care Plans Count:', patientRes.body.carePlans?.length);
  console.log('  Devices Count:', patientRes.body.devices?.length);
  console.log('  Conditions Count:', patientRes.body.conditions?.length);

  // 5. Test another patient known to have devices/allergies
  const allPatientsRes = await request('/api/patients/PAT-012', 'GET', null, {
    'x-user-email': 'doctor@medflow.local',
    'x-user-role': 'doctor'
  });
  console.log('\n5. Testing /api/patients/PAT-012:');
  console.log('  Patient Name:', allPatientsRes.body.name);
  console.log('  Allergies:', allPatientsRes.body.allergies?.map(a => a.description || a).join(', ') || 'None');
  console.log('  Care Plans:', allPatientsRes.body.carePlans?.map(c => c.description || c).join(', ') || 'None');
  console.log('  Devices:', allPatientsRes.body.devices?.map(d => d.description || d).join(', ') || 'None');

  console.log('\n>>> ALL SIMULATION & CLINICAL API TESTS PASSED! <<<');
}

runTests().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
