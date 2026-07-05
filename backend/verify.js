import assert from 'assert';

const BACKEND_URL = 'http://127.0.0.1:5000';

async function testFlow() {
  console.log('=== STARTING AUTOMATED CONSENT EHR VERIFICATION ===');
  
  try {
    // 0. Reset sandbox database state
    console.log('Resetting sandbox database...');
    const resetRes = await fetch(`${BACKEND_URL}/api/test/reset`, { method: 'POST' });
    assert.strictEqual(resetRes.status, 200, 'Reset endpoint should return 200 OK');
    const resetData = await resetRes.json();
    assert.ok(resetData.success, 'Reset response should be successful');
    console.log('✅ Database reset complete.');

    // 1. Check patients are seeded
    console.log('Testing GET /api/patients...');
    const patientsRes = await fetch(`${BACKEND_URL}/api/patients`);
    assert.strictEqual(patientsRes.status, 200, 'Patients endpoint should return 200');
    const patients = await patientsRes.json();
    assert.ok(patients.length > 0, 'Should have seeded patients');
    console.log('✅ Patients seeded successfully:', patients.map(p => p._id).join(', '));

    // 2. Test Patient Login
    console.log('Testing POST /api/auth/login-patient (Successful)...');
    const loginPatRes = await fetch(`${BACKEND_URL}/api/auth/login-patient`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patientId: 'PATIENT123', pin: '1234' })
    });
    assert.strictEqual(loginPatRes.status, 200, 'Should authenticate with correct pin');
    const patData = await loginPatRes.json();
    assert.strictEqual(patData.patient.name, 'Burri', 'Should fetch patient identity details');
    console.log('✅ Patient authenticated successfully.');

    console.log('Testing POST /api/auth/login-patient (Failure)...');
    const loginPatFail = await fetch(`${BACKEND_URL}/api/auth/login-patient`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patientId: 'PATIENT123', pin: 'WRONG' })
    });
    assert.strictEqual(loginPatFail.status, 401, 'Should block unauthorized access with 401');
    console.log('✅ Patient authentication blocked correctly with wrong credentials.');

    // 3. Test Doctor Login
    console.log('Testing POST /api/auth/login-doctor (Successful)...');
    const loginDocRes = await fetch(`${BACKEND_URL}/api/auth/login-doctor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doctorUsername: 'dr_connor', pin: '5678', hospitalId: 'HOSPITAL_B' })
    });
    assert.strictEqual(loginDocRes.status, 200, 'Should authenticate clinician with correct credentials');
    const docData = await loginDocRes.json();
    assert.strictEqual(docData.doctor.name, 'Dr. Sarah Connor', 'Should retrieve doctor profile name');
    console.log('✅ Clinician authenticated successfully.');

    // 4. Fetch records without valid token should fail
    console.log('Testing GET /api/hospital/fetch-records with invalid token...');
    const failRes = await fetch(`${BACKEND_URL}/api/hospital/fetch-records?patientId=PATIENT123&hospitalId=HOSPITAL_B&tokenId=INVALID_TOK`);
    assert.strictEqual(failRes.status, 403, 'Should deny access with 403 Forbidden');
    const failData = await failRes.json();
    assert.ok(failData.error.includes('Access Denied'), 'Should return Access Denied message');
    console.log('✅ Access denied correctly for invalid token.');

    // 5. Generate a consent token
    console.log('Testing POST /api/consent/generate...');
    const genRes = await fetch(`${BACKEND_URL}/api/consent/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId: 'PATIENT123',
        allowedHospitalId: 'HOSPITAL_B'
      })
    });
    assert.strictEqual(genRes.status, 201, 'Token generation should return 201 Created');
    const token = await genRes.json();
    const tokenId = token._id;
    assert.ok(tokenId.startsWith('TOK-B-'), 'Token ID should match format TOK-B-*');
    console.log('✅ Token generated successfully:', tokenId);

    // 6. Test Patient Report Upload
    console.log('Testing POST /api/hospital/upload-record...');
    const uploadRes = await fetch(`${BACKEND_URL}/api/hospital/upload-record`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId: 'PATIENT123',
        diagnosis: 'Cardiology ECG Lab Report',
        medications: ['Aspirin 81mg'],
        allergies: ['NSAIDs'],
        attachmentName: 'ecg_chart_report.pdf'
      })
    });
    assert.strictEqual(uploadRes.status, 201, 'Report upload should return 201 Created');
    const uploadData = await uploadRes.json();
    assert.strictEqual(uploadData.diagnosis, 'Cardiology ECG Lab Report');
    assert.strictEqual(uploadData.attachmentName, 'ecg_chart_report.pdf');
    console.log('✅ Medical report details with file attachment uploaded and logged.');

    // 7. Fetch records with valid token should succeed and contain the new uploaded report
    console.log('Testing GET /api/hospital/fetch-records with valid token to retrieve uploaded report...');
    const successRes = await fetch(`${BACKEND_URL}/api/hospital/fetch-records?patientId=PATIENT123&hospitalId=HOSPITAL_B&tokenId=${tokenId}`);
    assert.strictEqual(successRes.status, 200, 'Should allow access with 200 OK');
    const successData = await successRes.json();
    const newReport = successData.records.find(r => r.diagnosis === 'Cardiology ECG Lab Report');
    assert.ok(newReport, 'EHR timeline retrieve query should return the uploaded report details');
    console.log(`✅ Access granted. Recieved uploaded report details correctly.`);

    // 8. Revoke the token
    console.log('Testing DELETE /api/consent/revoke/:tokenId...');
    const revokeRes = await fetch(`${BACKEND_URL}/api/consent/revoke/${tokenId}`, { method: 'DELETE' });
    assert.strictEqual(revokeRes.status, 200, 'Revoke should return 200 OK');
    console.log('✅ Token revoked successfully.');

    // 9. Fetch records with revoked token should fail
    console.log('Testing GET /api/hospital/fetch-records with revoked token...');
    const postRevokeRes = await fetch(`${BACKEND_URL}/api/hospital/fetch-records?patientId=PATIENT123&hospitalId=HOSPITAL_B&tokenId=${tokenId}`);
    assert.strictEqual(postRevokeRes.status, 403, 'Should deny access with 403 Forbidden after revocation');
    console.log('✅ Access denied correctly for revoked token.');

    // 10. Execute emergency break-glass
    console.log('Testing POST /api/emergency/break-glass...');
    const bgRes = await fetch(`${BACKEND_URL}/api/emergency/break-glass`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId: 'PATIENT123',
        hospitalId: 'HOSPITAL_B',
        doctorName: 'Dr. Connor',
        reason: 'Acute trauma resuscitation in shock bay'
      })
    });
    assert.strictEqual(bgRes.status, 200, 'Break-glass override should return 200 OK');
    const bgData = await bgRes.json();
    assert.ok(bgData.emergencyAccess, 'Should flag emergencyAccess as true');
    assert.strictEqual(bgData.patient.bloodGroup, 'O+', 'Should retrieve patient emergency stats');
    console.log('✅ Emergency Break-Glass override executed and bypassed consent validation.');

    // 11. Check audit logs contain the override log & report uploaded log
    console.log('Testing GET /api/audit-logs...');
    const auditRes = await fetch(`${BACKEND_URL}/api/audit-logs`);
    const logs = await auditRes.json();
    
    const overrideLog = logs.find(l => l.action === 'EMERGENCY_OVERRIDE');
    assert.ok(overrideLog, 'Audit logs must contain the emergency override action');
    
    const uploadLog = logs.find(l => l.action === 'REPORT_UPLOADED');
    assert.ok(uploadLog, 'Audit logs must contain the report upload action');
    
    console.log('✅ Compliance audit ledger updated with emergency overrides and upload events.');

    console.log('\n=== ALL API TESTS PASSED SUCCESSFULLY! ===');
  } catch (error) {
    console.error('\n❌ VERIFICATION TEST FAILED:', error.message);
    process.exit(1);
  }
}

testFlow();
