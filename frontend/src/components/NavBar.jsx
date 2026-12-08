import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Stethoscope, Menu, X, Moon, Sun, LogOut, LayoutDashboard, CalendarPlus, ClipboardList } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'light');

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('medislot_theme', next);
    setTheme(next);
  };
  const handleLogout = () => { logout(); setOpen(false); navigate('/'); };
  const close = () => setOpen(false);

  return (
    <header className="nav">
      <div className="nav-inner">
        <NavLink to="/my-appointments" className="logo" onClick={close}><Stethoscope size={24} /> MediSlot</NavLink>
        <button className="icon-btn nav-toggle" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/my-appointments" className={() => ''} onClick={close}><LayoutDashboard size={16} /> Dashboard</NavLink>
          <NavLink to="/book" onClick={close}><CalendarPlus size={16} /> Book Appointment</NavLink>
          <NavLink to="/my-appointments" end onClick={close}><ClipboardList size={16} /> My Appointments</NavLink>
          {role === 'doctor' && <NavLink to="/doctor" onClick={close}><Stethoscope size={16} /> Doctor Panel</NavLink>}
          <span className="nav-spacer" />
          <span className="nav-user">{user?.name}</span>
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button className="btn btn-ghost" onClick={handleLogout}><LogOut size={16} /> Logout</button>
        </nav>
      </div>
    </header>
  );
}
