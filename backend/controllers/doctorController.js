const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');
const asyncHandler = require('../utils/asyncHandler');

const cache = new NodeCache({ stdTTL: 60 });
const KEY = 'doctors:all';

exports.getDoctors = asyncHandler(async (req, res) => {
  const cached = cache.get(KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({ success: true, data: cached });
  }
  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  cache.set(KEY, doctors);
  res.set('X-Cache', 'MISS');
  res.status(200).json({ success: true, data: doctors });
});

exports.updateDoctor = asyncHandler(async (req, res) => {
  const allowed = ['name', 'specialization', 'consultationFee', 'isAvailable'];
  const updates = {};
  allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

  const doctor = await Doctor.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

  cache.del(KEY); // invalidate -> next GET is a MISS with fresh data
  res.status(200).json({ success: true, data: doctor });
});
