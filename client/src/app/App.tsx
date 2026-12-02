import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../features/auth/AuthContext';
import { Layout } from './Layout';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';
import { HomePage } from '../features/medicines/pages/HomePage';
import { AvailabilityPage } from '../features/medicines/pages/AvailabilityPage';
import { MyReservationsPage } from '../features/reservations/pages/MyReservationsPage';
import { PharmacyDashboardPage } from '../features/pharmacy/pages/PharmacyDashboardPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public auth pages (no header/nav) */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Shared shell */}
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/availability/:medicineId" element={<AvailabilityPage />} />

            {/* Patient-only */}
            <Route element={<ProtectedRoute role="patient" />}>
              <Route path="/reservations" element={<MyReservationsPage />} />
            </Route>

            {/* Pharmacy-only */}
            <Route element={<ProtectedRoute role="pharmacy" />}>
              <Route path="/pharmacy" element={<PharmacyDashboardPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
