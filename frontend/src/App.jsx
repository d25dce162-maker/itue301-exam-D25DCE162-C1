import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import Loading from './components/Loading.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx';
import { useAuth } from './context/AuthContext.jsx';

// DoctorPanel is loaded on demand -> separate JS chunk
const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'));

export default function App() {
  const { token } = useAuth();
  const { pathname } = useLocation();
  return (
    <>
      {token && pathname !== '/' && <NavBar />}
      <main>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>} />
          <Route path="/my-appointments" element={<ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>} />
          <Route path="/doctor" element={<ProtectedRoute roles={['doctor']}>
              <Suspense fallback={<Loading text="Loading doctor tools…" />}><DoctorPanel /></Suspense>
            </ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
