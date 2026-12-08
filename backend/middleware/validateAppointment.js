const mongoose = require('mongoose');
const { SLOTS } = require('../models/Appointment');

// Runs BEFORE any database query.
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const fail = (message) => res.status(400).json({ success: false, message });

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) return fail('A valid doctorId is required');
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail('Date must be in YYYY-MM-DD format');

  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return fail('Date is not valid');

  const todayUTC = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00.000Z');
  if (parsed < todayUTC) return fail('Appointment date cannot be in the past');

  if (!SLOTS.includes(timeSlot)) return fail(`timeSlot must be one of: ${SLOTS.join(', ')}`);
  if (!['in-person', 'video'].includes(visitType)) return fail('visitType must be in-person or video');

  req.appointmentDate = parsed; // UTC midnight
  next();
};
