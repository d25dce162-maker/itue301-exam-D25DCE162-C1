const router = require('express').Router();
const c = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

router.use(authGuard);
router.post('/', authorize('patient'), validateAppointment, c.createAppointment);
router.get('/my', c.getMyAppointments);
router.patch('/:id/cancel', c.cancelAppointment);
router.patch('/:id/status', authorize('doctor', 'admin'), c.updateStatus);
module.exports = router;
