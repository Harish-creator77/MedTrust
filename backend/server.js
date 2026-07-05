import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/consent-health';

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------
// DATABASE MODELS
// ---------------------------------------------------------

const PatientSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  abhaId: { type: String, required: true },
  age: { type: Number, required: true },
  bloodGroup: { type: String, required: true },
  recordLocations: [{ type: String }],
  pin: { type: String, default: '1234' } // login pin
});

const MedicalRecordSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  hospitalId: { type: String, required: true },
  diagnosis: { type: String, required: true },
  medications: [{ type: String }],
  allergies: [{ type: String }],
  date: { type: String, required: true },
  attachmentName: { type: String }, // mock document name
  attachmentUrl: { type: String }   // mock document url
});

const ConsentTokenSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // custom generated tokenId
  patientId: { type: String, required: true },
  allowedHospitalId: { type: String, required: true },
  status: { type: String, enum: ['ACTIVE', 'REVOKED'], default: 'ACTIVE' },
  createdAt: { type: Date, default: Date.now }
});

// Create TTL Index for ConsentToken: expire after 15 minutes (900 seconds)
ConsentTokenSchema.index({ createdAt: 1 }, { expireAfterSeconds: 900 });

const AuditLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  action: { type: String, required: true },
  patientId: { type: String, required: true },
  hospitalId: { type: String, required: true },
  details: { type: String }
});

const Patient = mongoose.model('Patient', PatientSchema);
const MedicalRecord = mongoose.model('MedicalRecord', MedicalRecordSchema);
const ConsentToken = mongoose.model('ConsentToken', ConsentTokenSchema);
const AuditLog = mongoose.model('AuditLog', AuditLogSchema);

// ---------------------------------------------------------
// SEED DATA ROUTINE
// ---------------------------------------------------------
const performSeeding = async () => {
  // Clear collections
  await Patient.deleteMany({});
  await MedicalRecord.deleteMany({});
  await ConsentToken.deleteMany({});
  await AuditLog.deleteMany({});

  console.log('Populating database with seed data...');

  // Seed Patients
  const mockPatients = [
    {
      _id: 'PATIENT123',
      name: 'Burri',
      abhaId: '12-3456-7890-1234',
      age: 21,
      bloodGroup: 'O+',
      recordLocations: ['HOSPITAL_A', 'HOSPITAL_B'],
      pin: '1234'
    },
    {
      _id: 'PATIENT456',
      name: 'Aishwarya Sen',
      abhaId: '98-7654-3210-9876',
      age: 34,
      bloodGroup: 'A-',
      recordLocations: ['HOSPITAL_A'],
      pin: '1234'
    },
    {
      _id: 'PATIENT789',
      name: 'David Miller',
      abhaId: '55-4433-2211-0099',
      age: 48,
      bloodGroup: 'B+',
      recordLocations: ['HOSPITAL_B'],
      pin: '1234'
    }
  ];
  await Patient.insertMany(mockPatients);

  // Seed Medical Records
  const mockRecords = [
    {
      patientId: 'PATIENT123',
      hospitalId: 'HOSPITAL_A',
      diagnosis: 'Acute Appendicitis',
      medications: ['Amoxicillin 500mg', 'Paracetamol 650mg'],
      allergies: ['Penicillin'],
      date: '2026-03-28',
      attachmentName: 'appendectomy_summary.pdf',
      attachmentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
    },
    {
      patientId: 'PATIENT123',
      hospitalId: 'HOSPITAL_B',
      diagnosis: 'Mild Asthma Flareup',
      medications: ['Albuterol Inhaler'],
      allergies: ['Penicillin'],
      date: '2026-06-15'
    },
    {
      patientId: 'PATIENT456',
      hospitalId: 'HOSPITAL_A',
      diagnosis: 'Hypertension Management',
      medications: ['Lisinopril 10mg'],
      allergies: ['Sulfa Drugs'],
      date: '2026-05-12'
    },
    {
      patientId: 'PATIENT789',
      hospitalId: 'HOSPITAL_B',
      diagnosis: 'Type 2 Diabetes Routine Check',
      medications: ['Metformin 500mg'],
      allergies: [],
      date: '2026-04-02',
      attachmentName: 'lab_report_glucose.pdf',
      attachmentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
    }
  ];
  await MedicalRecord.insertMany(mockRecords);

  // Initial Audit log
  await AuditLog.create({
    action: 'SYSTEM_START',
    patientId: 'SYSTEM',
    hospitalId: 'CENTRAL_REGISTRY',
    details: 'Mock clinical nodes initialized and seeded successfully.'
  });

  console.log('Seeding complete.');
};

const seedDatabase = async () => {
  try {
    const patientsCount = await Patient.countDocuments();
    const patientsWithoutPin = await Patient.countDocuments({ pin: { $exists: false } });
    const patientsWithoutLocations = await Patient.countDocuments({ recordLocations: { $exists: false } });

    if (patientsCount > 0 && patientsWithoutPin === 0 && patientsWithoutLocations === 0) {
      console.log('Database already populated with correct schema. Skipping seeder.');
      return;
    }

    console.log('Database schema empty or out of sync. Re-populating baseline data...');
    await performSeeding();
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log(`Connected to MongoDB at ${MONGODB_URI}`);
    seedDatabase();
  })
  .catch(err => {
    console.error('Could not connect to MongoDB:', err);
  });

// ---------------------------------------------------------
// API ENDPOINTS
// ---------------------------------------------------------

// Helper: Get patients list
app.get('/api/patients', async (req, res) => {
  try {
    const patients = await Patient.find({});
    res.json(patients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper: Get patient by ID
app.get('/api/patients/:id', async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ error: "Patient not found" });
    res.json(patient);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Patient Login
app.post('/api/auth/login-patient', async (req, res) => {
  try {
    const { patientId, pin } = req.body;
    if (!patientId || !pin) {
      return res.status(400).json({ error: "patientId and pin are required." });
    }
    const patient = await Patient.findById(patientId);
    if (!patient || patient.pin !== pin) {
      return res.status(401).json({ error: "Invalid Patient ID or PIN. (Hint: Use PIN '1234')" });
    }
    res.json({ success: true, patient });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Doctor Login
app.post('/api/auth/login-doctor', async (req, res) => {
  try {
    const { doctorUsername, pin, hospitalId } = req.body;
    if (!doctorUsername || !pin || !hospitalId) {
      return res.status(400).json({ error: "doctorUsername, pin, and hospitalId are required." });
    }
    
    // Simulate doctor accounts in a simple dictionary
    const mockDoctors = {
      'dr_connor': { name: 'Dr. Sarah Connor', pin: '5678' },
      'dr_smith': { name: 'Dr. John Smith', pin: '5678' }
    };
    
    const doc = mockDoctors[doctorUsername];
    if (!doc || doc.pin !== pin) {
      return res.status(401).json({ error: "Invalid Doctor Username or PIN. (Hint: Use PIN '5678')" });
    }
    
    res.json({
      success: true,
      doctor: {
        username: doctorUsername,
        name: doc.name,
        hospitalId
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate Consent Token (called by Patient app)
app.post('/api/consent/generate', async (req, res) => {
  try {
    const { patientId, allowedHospitalId } = req.body;
    if (!patientId || !allowedHospitalId) {
      return res.status(400).json({ error: "patientId and allowedHospitalId are required." });
    }

    // Revoke any existing active tokens for this node/patient first to prevent duplicate active tokens
    const existingTokens = await ConsentToken.find({ patientId, allowedHospitalId, status: 'ACTIVE' });
    if (existingTokens.length > 0) {
      await ConsentToken.updateMany(
        { patientId, allowedHospitalId, status: 'ACTIVE' },
        { $set: { status: 'REVOKED' } }
      );
      for (const tok of existingTokens) {
        await AuditLog.create({
          action: 'CONSENT_REVOKED',
          patientId,
          hospitalId: allowedHospitalId,
          details: `Consent token ${tok._id} auto-revoked by Central Registry due to token re-issue request.`
        });
      }
    }

    // Generate a secure, readable tokenId
    const randomSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
    const tokenId = `TOK-${allowedHospitalId.replace('HOSPITAL_', '')}-${randomSuffix}`;

    const newToken = await ConsentToken.create({
      _id: tokenId,
      patientId,
      allowedHospitalId,
      status: 'ACTIVE',
      createdAt: new Date()
    });

    // Log the transaction
    await AuditLog.create({
      action: 'CONSENT_GRANTED',
      patientId,
      hospitalId: allowedHospitalId,
      details: `Consent token ${tokenId} created for 15 minutes.`
    });

    res.status(201).json(newToken);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Active Consents (called by Patient app to monitor active authorization sessions)
app.get('/api/consent/active', async (req, res) => {
  try {
    const { patientId } = req.query;
    if (!patientId) {
      return res.status(400).json({ error: "patientId parameter is required." });
    }

    // Find active non-expired tokens
    const tokens = await ConsentToken.find({ patientId, status: 'ACTIVE' });
    res.json(tokens);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Revoke Consent Token Immediately (called by Patient app)
app.delete('/api/consent/revoke/:tokenId', async (req, res) => {
  try {
    const { tokenId } = req.params;
    const token = await ConsentToken.findById(tokenId);
    if (!token) {
      return res.status(404).json({ error: "Consent token not found or already expired." });
    }

    token.status = 'REVOKED';
    await token.save();

    // Log the transaction
    await AuditLog.create({
      action: 'CONSENT_REVOKED',
      patientId: token.patientId,
      hospitalId: token.allowedHospitalId,
      details: `Consent token ${tokenId} manually revoked by patient.`
    });

    res.json({ message: "Consent revoked successfully.", token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload Report Details / Medical Records (called by Patient or Doctor App)
app.post('/api/hospital/upload-record', async (req, res) => {
  try {
    const { patientId, hospitalId, diagnosis, medications, allergies, attachmentName } = req.body;

    if (!patientId || !diagnosis) {
      return res.status(400).json({ error: "patientId and diagnosis are required fields." });
    }

    const newRecord = await MedicalRecord.create({
      patientId,
      hospitalId: hospitalId || 'PATIENT_UPLOAD',
      diagnosis,
      medications: medications || [],
      allergies: allergies || [],
      date: new Date().toISOString().split('T')[0],
      attachmentName: attachmentName || null,
      attachmentUrl: attachmentName ? 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' : null
    });

    // Log report upload transaction
    await AuditLog.create({
      action: 'REPORT_UPLOADED',
      patientId,
      hospitalId: hospitalId || 'PATIENT_UPLOAD',
      details: `New medical report "${diagnosis}" uploaded by patient.`
    });

    res.status(201).json(newRecord);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Fetch Medical Records (called by Doctor Dashboard)
app.get('/api/hospital/fetch-records', async (req, res) => {
  try {
    const { patientId, hospitalId, tokenId } = req.query;

    if (!patientId || !hospitalId || !tokenId) {
      return res.status(400).json({ error: "patientId, hospitalId, and tokenId are required." });
    }

    // Validate the token exists, matches hospital/patient, and is ACTIVE
    const token = await ConsentToken.findOne({
      _id: tokenId,
      patientId,
      allowedHospitalId: hospitalId,
      status: 'ACTIVE'
    });

    if (!token) {
      await AuditLog.create({
        action: 'RECORD_ACCESS_DENIED',
        patientId,
        hospitalId,
        details: `Access attempt denied. Invalid, revoked or expired token: ${tokenId}`
      });
      return res.status(403).json({ error: "Access Denied: Invalid, revoked or expired consent token." });
    }

    // Valid token: fetch all records matching patientId (across ALL hospitals)
    const records = await MedicalRecord.find({ patientId });

    await AuditLog.create({
      action: 'RECORD_ACCESS_SUCCESS',
      patientId,
      hospitalId,
      details: `Successfully fetched patient records (Token: ${tokenId}). Record count: ${records.length}.`
    });

    res.json({ records });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Emergency Break-Glass (called by Doctor Dashboard in critical overrides)
app.post('/api/emergency/break-glass', async (req, res) => {
  try {
    const { patientId, hospitalId, doctorName, reason } = req.body;

    if (!patientId || !hospitalId) {
      return res.status(400).json({ error: "patientId and hospitalId are required." });
    }

    // Instantly log emergency override event
    await AuditLog.create({
      action: 'EMERGENCY_OVERRIDE',
      patientId,
      hospitalId,
      details: `🚨 BREAK-GLASS executed by Dr. ${doctorName || 'Anonymous'} at ${hospitalId}. Reason: ${reason || 'Not stated'}`
    });

    // Pull full patient profile and records
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ error: "Patient not found." });
    }

    const records = await MedicalRecord.find({ patientId });

    res.json({
      emergencyAccess: true,
      patient: {
        name: patient.name,
        abhaId: patient.abhaId,
        bloodGroup: patient.bloodGroup,
        age: patient.age
      },
      records
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Audit Logs (called by the demo ledger interface)
app.get('/api/audit-logs', async (req, res) => {
  try {
    const logs = await AuditLog.find({}).sort({ timestamp: -1 }).limit(30);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reset Sandbox Database (called by verify.js and UI Reset Button)
app.post('/api/test/reset', async (req, res) => {
  try {
    await performSeeding();
    res.json({ success: true, message: "Database cleared and re-seeded successfully." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}`);
});
