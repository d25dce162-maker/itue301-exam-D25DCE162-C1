import { CalendarDays, Clock, Video, Building2, IndianRupee } from 'lucide-react';

const STATUS_COLORS = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

// ISO date -> DD/MM/YYYY (UTC, because dates are stored at UTC midnight)
export const formatDate = (iso) => {
  const d = new Date(iso);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
};

// Presentational only: no API calls here. Cancel is delegated to onCancel(appointmentNo).
export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const isVideo = visitType === 'video';
  return (
    <article className={`card appt status-${STATUS_COLORS[status] || 'grey'}`}>
      <header className="appt-head">
        <span className="appt-no">{appointmentNo}</span>
        <span className="row gap-sm">
          {isVideo && <span className="tag-video"><Video size={12} /> VIDEO</span>}
          <span className={`badge badge-${STATUS_COLORS[status] || 'grey'}`}>{status}</span>
        </span>
      </header>
      <h3 className="appt-doctor">{doctorName}</h3>
      <ul className="appt-meta">
        <li><CalendarDays size={16} /> {formatDate(date)}</li>
        <li><Clock size={16} /> {timeSlot}</li>
        <li>{isVideo ? <Video size={16} /> : <Building2 size={16} />} {isVideo ? 'Video consultation' : 'In-person visit'}</li>
        <li><IndianRupee size={16} /> {fee}</li>
      </ul>
      {status === 'booked' && (
        <button type="button" className="btn btn-outline-danger" onClick={() => onCancel(appointmentNo)}>
          Cancel appointment
        </button>
      )}
    </article>
  );
}
