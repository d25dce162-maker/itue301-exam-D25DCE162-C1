const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const asyncHandler = require('../utils/asyncHandler');
const generateAppointmentNo = require('../utils/generateAppointmentNo');
const appointmentEvents = require('../events/appointmentEvents');

exports.createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, timeSlot, visitType } = req.body; // client "fee" is ignored
  const date = req.appointmentDate;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) return res.status(400).json({ success: false, message: 'Doctor does not exist' });
  if (!doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor is not available' });

  // Cancelled appointments do not block the slot.
  const clash = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) return res.status(409).json({ success: false, message: 'This time slot is already booked for the selected doctor' });

  const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;

  const appointment = await Appointment.create({
    appointmentNo: generateAppointmentNo(),
    patientId: req.user.id,
    doctorId,
    date,
    timeSlot,
    visitType,
    fee,
  });

  // Fire-and-forget: the response does NOT wait for the reminder.
  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date: appointment.date.toISOString().slice(0, 10),
    timeSlot: appointment.timeSlot,
  });

  res.status(201).json({ success: true, data: appointment });
});

exports.getMyAppointments = asyncHandler(async (req, res) => {
  const list = await Appointment.find({ patientId: req.user.id })
    .populate('doctorId', 'name specialization')
    .sort({ date: -1, createdAt: -1 });
  res.status(200).json({ success: true, data: list });
});

// :id may be the Mongo _id or the appointmentNo
const findByIdOrNo = (id) =>
  mongoose.isValidObjectId(id) ? Appointment.findById(id) : Appointment.findOne({ appointmentNo: id });

exports.cancelAppointment = asyncHandler(async (req, res) => {
  const appt = await findByIdOrNo(req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (String(appt.patientId) !== String(req.user.id)) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own appointments' });
  }
  if (appt.status !== 'booked') {
    return res.status(400).json({ success: false, message: `Cannot cancel an appointment that is ${appt.status}` });
  }
  appt.status = 'cancelled';
  await appt.save();
  await appt.populate('doctorId', 'name specialization');
  res.status(200).json({ success: true, data: appt });
});

const FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const appt = await findByIdOrNo(req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });

  const cur = FLOW.indexOf(appt.status);
  const next = FLOW.indexOf(status);
  if (cur === -1 || next === -1 || next !== cur + 1) {
    const expected = cur !== -1 && cur < FLOW.length - 1 ? FLOW[cur + 1] : 'none';
    return res.status(400).json({ success: false, message: `Invalid status change from ${appt.status} to ${status}. Next allowed: ${expected}` });
  }
  appt.status = status;
  await appt.save();
  res.status(200).json({ success: true, data: appt });
});
