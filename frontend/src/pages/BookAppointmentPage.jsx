import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Video, Building2 } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loading from '../components/Loading.jsx';

const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const todayStr = () => new Date().toISOString().slice(0, 10);

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [docError, setDocError] = useState('');

  // Controlled form state
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    api('/api/v1/doctors')
      .then((res) => setDoctors(res.data))
      .catch(() => setDocError('Unable to load doctors. Please refresh the page.'))
      .finally(() => setLoadingDocs(false));
  }, []);

  // Derived during render, NOT stored in state.
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video' ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setConfirmation(null); setSubmitting(true);
    try {
      const res = await api('/api/v1/appointments', { method: 'POST', token, body: { doctorId, date, timeSlot, visitType } });
      setConfirmation(res.data);
      setTimeSlot('');
    } catch (err) {
      setError(err.message); // exact server message
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDocs) return <Loading text="Loading doctors…" />;

  return (
    <div className="page narrow">
      <h1>Book an appointment</h1>
      <p className="muted">Choose a doctor, a date and a time slot. The fee is calculated for you.</p>

      {confirmation && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={20} />
          <div>
            <strong>Appointment confirmed.</strong> Your appointment number is <strong className="mono">{confirmation.appointmentNo}</strong>.
            <div><Link to="/my-appointments">View my appointments</Link></div>
          </div>
        </div>
      )}
      {error && <div className="alert alert-error" role="alert"><AlertCircle size={20} /> {error}</div>}
      {docError && <div className="alert alert-error" role="alert"><AlertCircle size={20} /> {docError}</div>}

      <form className="card form-grid" onSubmit={handleSubmit}>
        <label className="field full">
          <span>Doctor</span>
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
            <option value="">Select a doctor</option>
            {doctors.map((d) => (
              <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                {d.name} – {d.specialization} – ₹{d.consultationFee}{d.isAvailable ? '' : ' (unavailable)'}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Date</span>
          <input type="date" value={date} min={todayStr()} onChange={(e) => setDate(e.target.value)} required />
        </label>

        <label className="field">
          <span>Time slot</span>
          <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required>
            <option value="">Select a time slot</option>
            {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>

        <fieldset className="field full">
          <legend>Visit type</legend>
          <div className="segmented">
            <label className={visitType === 'in-person' ? 'active' : ''}>
              <input type="radio" name="visitType" value="in-person" checked={visitType === 'in-person'} onChange={(e) => setVisitType(e.target.value)} />
              <Building2 size={18} /> In-person
            </label>
            <label className={visitType === 'video' ? 'active' : ''}>
              <input type="radio" name="visitType" value="video" checked={visitType === 'video'} onChange={(e) => setVisitType(e.target.value)} />
              <Video size={18} /> Video (20% off)
            </label>
          </div>
        </fieldset>

        <div className="fee-box full" aria-live="polite">
          <span>Payable fee</span>
          <strong>{selectedDoctor ? `₹${payableFee}` : '—'}</strong>
          {selectedDoctor && visitType === 'video' && <small>₹{selectedDoctor.consultationFee} less 20% video discount</small>}
        </div>

        <button className="btn btn-primary full" disabled={submitting || !doctorId || !date || !timeSlot}>
          {submitting ? <><span className="spinner sm" /> Booking…</> : 'Confirm booking'}
        </button>
      </form>
    </div>
  );
}
