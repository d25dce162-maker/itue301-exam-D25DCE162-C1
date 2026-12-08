require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const registerReminderListener = require('./listeners/reminderListener');

const app = express();
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());
app.use(requestLogger);

app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/doctors', require('./routes/doctorRoutes'));
app.use('/api/v1/appointments', require('./routes/appointmentRoutes'));

app.use(notFound);
app.use(errorHandler); // must be last

registerReminderListener(); // registered exactly once

const PORT = process.env.PORT || 5000;
if (!process.env.JWT_SECRET) { console.error('JWT_SECRET missing in .env'); process.exit(1); }

connectDB()
  .then(() => app.listen(PORT, () => console.log(`[SERVER] MediSlot API running on port ${PORT}`)))
  .catch((err) => { console.error('[DB] Connection failed:', err.message); process.exit(1); });
