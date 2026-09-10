import http from 'http';

function makeRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve) => {
    const postData = body ? JSON.stringify(body) : null;
    const reqHeaders = { ...headers };
    if (postData) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(postData);
    }
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: 3000,
        path,
        method,
        headers: reqHeaders
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(raw) });
          } catch {
            resolve({ status: res.statusCode, headers: res.headers, body: raw });
          }
        });
      }
    );
    req.on('error', (err) => resolve({ status: 0, error: err.message }));
    if (postData) req.write(postData);
    req.end();
  });
}

async function runVerification() {
  console.log('--- STARTING LIVE ENDPOINT VERIFICATION ---');

  // 1. Health Endpoint
  const health = await makeRequest('GET', '/api/calling/health');
  console.log('[TEST 1] GET /api/calling/health: status =', health.status);
  const healthStr = JSON.stringify(health.body);
  const hasSecret = healthStr.includes('sk_samvaad') || healthStr.includes('AIzaSy');
  console.log('  Health secret check: no secrets present =', !hasSecret);

  // 2. Webhook GET
  const whkGet = await makeRequest('GET', '/api/calling/webhook');
  console.log('[TEST 2] GET /api/calling/webhook: status =', whkGet.status, 'service =', whkGet.body?.service);

  // 3. Webhook GET via legacy proxy /sarvam
  const whkProxy = await makeRequest('GET', '/api/calling/webhook/sarvam');
  console.log('[TEST 3] GET /api/calling/webhook/sarvam (proxy): status =', whkProxy.status);

  // 4. Webhook POST - Malformed / Empty
  const whkBad = await makeRequest('POST', '/api/calling/webhook', '');
  console.log('[TEST 4] POST /api/calling/webhook (empty payload): status =', whkBad.status);

  // 5. Cross-Tenant IDOR Tampering Attack:
  // APT-1001 belongs to hospital_001. We pass hospital_id: hospital_002.
  const crossTenantPayload = {
    call_id: 'CALL-ATTACK-001',
    call_disposition: 'confirmed',
    call_summary: 'Tampering attempt',
    metadata: {
      hospital_id: 'hospital_002',
      appointment_id: 'APT-1001'
    }
  };
  const whkCrossTenant = await makeRequest('POST', '/api/calling/webhook', crossTenantPayload);
  console.log('[TEST 5] POST cross-tenant tampering (APT-1001 with hospital_002): status =', whkCrossTenant.status, 'error =', whkCrossTenant.body?.error);

  // 6. Valid Webhook Confirmation
  const validConfirmPayload = {
    call_id: 'CALL-LIVE-CONFIRM-101',
    call_disposition: 'confirmed',
    call_summary: 'Patient confirmed appointment for tomorrow.',
    call_duration: 42,
    metadata: {
      hospital_id: 'hospital_001',
      appointment_id: 'APT-1001'
    }
  };
  const whkConfirm = await makeRequest('POST', '/api/calling/webhook', validConfirmPayload);
  console.log('[TEST 6] POST valid webhook confirmation: status =', whkConfirm.status, 'success =', whkConfirm.body?.success);

  // 7. Webhook Idempotency (Repeat delivery of identical event)
  const whkConfirmDupe = await makeRequest('POST', '/api/calling/webhook', validConfirmPayload);
  console.log('[TEST 7] POST duplicate webhook: status =', whkConfirmDupe.status, 'idempotent =', whkConfirmDupe.body?.idempotent);

  // 8. Webhook Unanswered Call
  const unansweredPayload = {
    call_id: 'CALL-LIVE-NOANSWER-102',
    call_disposition: 'unanswered',
    call_summary: 'Patient did not answer after 4 rings.',
    metadata: {
      hospital_id: 'hospital_001',
      appointment_id: 'apt_001'
    }
  };
  const whkUnanswered = await makeRequest('POST', '/api/calling/webhook', unansweredPayload);
  console.log('[TEST 8] POST unanswered call webhook: status =', whkUnanswered.status, 'success =', whkUnanswered.body?.success);

  console.log('--- ALL LIVE ENDPOINT TESTS EXECUTED ---');
}

runVerification();
