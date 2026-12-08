import { ClipboardCheck, ArrowRight } from 'lucide-react';

const FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

// Placeholder as per the exam: heading + status update section.
export default function DoctorPanel() {
  return (
    <div className="page">
      <h1>Doctor Panel</h1>
      <p className="muted">Manage the progress of today's appointments.</p>
      <section className="card panel">
        <h2><ClipboardCheck size={20} /> Appointment status management</h2>
        <p className="muted">Status updates will appear here. Allowed order, enforced by the API (PATCH /api/v1/appointments/:id/status):</p>
        <div className="flow">
          {FLOW.map((s, i) => (
            <span key={s} className="flow-step">
              <span className={`badge badge-${['blue', 'teal', 'orange', 'green'][i]}`}>{s}</span>
              {i < FLOW.length - 1 && <ArrowRight size={16} />}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
