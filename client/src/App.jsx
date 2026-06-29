import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppLayout } from './components/AppLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import FacilityBookingPage from './pages/FacilityBookingPage';
import EventsPage from './pages/EventsPage';
import AdminApprovalsPage from './pages/AdminApprovalsPage';

/**
 * Layout uses path="/" so child routes are relative (dashboard, booking, …).
 * Open the app at http://localhost:5173 after `npm run dev` from the project root.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="booking" element={<FacilityBookingPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="admin" element={<AdminApprovalsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
