import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/consent-health';

const PatientSchema = new mongoose.Schema({
  _id: String,
  name: String,
  abhaId: String,
  age: Number,
  bloodGroup: String,
  recordLocations: [String],
  pin: { type: String, default: '1234' }
});

const MedicalRecordSchema = new mongoose.Schema({
  patientId: String,
  hospitalId: String,
  diagnosis: String,
  medications: [String],
  allergies: [String],
  date: String,
  attachmentName: String,
  attachmentUrl: String
});

const Patient = mongoose.model('Patient', PatientSchema);
const MedicalRecord = mongoose.model('MedicalRecord', MedicalRecordSchema);

async function run() {
  console.log('Seeder connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  
  console.log('Clearing existing patients and records...');
  await Patient.deleteMany({});
  await MedicalRecord.deleteMany({});
  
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

  console.log('Inserting mock patients...');
  await Patient.insertMany(mockPatients);

  console.log('Inserting mock medical records...');
  await MedicalRecord.insertMany(mockRecords);

  console.log('Database seeded successfully!');
  await mongoose.disconnect();
}

run().catch(err => {
  console.error('Seeding error:', err);
  process.exit(1);
});
