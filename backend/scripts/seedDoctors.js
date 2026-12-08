require('dotenv').config();
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

const doctors = [
  { name: 'Dr. Anita Sharma', specialization: 'Cardiology', consultationFee: 1200, isAvailable: true },
  { name: 'Dr. Rohan Mehta', specialization: 'Dermatology', consultationFee: 800, isAvailable: true },
  { name: 'Dr. Priya Nair', specialization: 'Pediatrics', consultationFee: 600, isAvailable: true },
  { name: 'Dr. Vikram Desai', specialization: 'Orthopedics', consultationFee: 1500, isAvailable: false },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany(doctors);
  console.log(`[SEED] Inserted ${doctors.length} doctors (1 unavailable)`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
