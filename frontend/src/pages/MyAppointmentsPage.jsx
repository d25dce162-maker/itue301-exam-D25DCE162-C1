import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarX, AlertCircle, ListChecks, CalendarClock, CheckCheck, Ban } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import AppointmentCard from '../components/AppointmentCard.jsx';
import Loading from '../components/Loading.jsx';

const STATUSES = ['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const VISIT_TYPES = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitFilter, setVisitFilter] = useState('All');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let active = true;
    api('/api/v1/appointments/my', { token })
      .then((res) => { if (active) setAppointments(res.data); })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) { logout(); navigate('/', { replace: true }); return; }
        setError('Unable to load your appointments. Please try again.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Cancel: update only this appointment in state with the server response (no refetch).
  const handleCancel = async (appointmentNo) => {
    setActionError('');
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    try {
      const res = await api(`/api/v1/appointments/${target._id}/cancel`, { method: 'PATCH', token });
      setAppointments((prev) => prev.map((a) => (a._id === target._id ? res.data : a)));
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/', { replace: true }); return; }
      setActionError(err.message);
    }
  };

  // Both filters combined on the existing array: no extra API calls.
  const visible = appointments.filter(
    (a) => (statusFilter === 'All' || a.status === statusFilter) && (visitFilter === 'All' || a.visitType === visitFilter)
  );
  const count = (s) => appointments.filter((a) => a.status === s).length;

  if (loading) return <Loading text="Loading your appointments…" />;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>My appointments</h1>
          <p className="muted">Track, filter and cancel your bookings.</p>
        </div>
        <Link to="/book" className="btn btn-primary">Book appointment</Link>
      </div>

      {error ? (
        <div className="alert alert-error" role="alert"><AlertCircle size={20} /> {error}</div>
      ) : (
        <>
          <div className="stats">
            <div className="card stat"><ListChecks size={22} /><div><strong>{appointments.length}</strong><span>Total</span></div></div>
            <div className="card stat"><CalendarClock size={22} /><div><strong>{count('booked')}</strong><span>Upcoming</span></div></div>
            <div className="card stat"><CheckCheck size={22} /><div><strong>{count('completed')}</strong><span>Completed</span></div></div>
            <div className="card stat"><Ban size={22} /><div><strong>{count('cancelled')}</strong><span>Cancelled</span></div></div>
          </div>

          <div className="filters">
            <label className="field inline">
              <span>Status</span>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="field inline">
              <span>Visit type</span>
              <select value={visitFilter} onChange={(e) => setVisitFilter(e.target.value)}>
                {VISIT_TYPES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>

          {actionError && <div className="alert alert-error" role="alert"><AlertCircle size={20} /> {actionError}</div>}

          {visible.length === 0 ? (
            <div className="empty card">
              <CalendarX size={40} />
              <h3>{appointments.length === 0 ? 'No appointments yet' : 'No appointments match these filters'}</h3>
              <p className="muted">{appointments.length === 0 ? 'Book your first visit to see it here.' : 'Change the status or visit type filter to see more.'}</p>
              {appointments.length === 0 && <Link to="/book" className="btn btn-primary">Book appointment</Link>}
            </div>
          ) : (
            <div className="grid">
              {visible.map((a) => (
                <AppointmentCard
                  key={a._id}
                  appointmentNo={a.appointmentNo}
                  doctorName={a.doctorId?.name || 'Unknown doctor'}
                  date={a.date}
                  timeSlot={a.timeSlot}
                  visitType={a.visitType}
                  status={a.status}
                  fee={a.fee}
                  onCancel={handleCancel}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
