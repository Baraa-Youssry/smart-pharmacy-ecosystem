import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../features/auth/AuthContext';
import { Layout } from './Layout';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';

// Real pages replace these stubs in Phases 4–5.
function Placeholder({ label }: { label: string }) {
  return <div className="py-16 text-center text-gray-500 dark:text-gray-400">{label}</div>;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public auth pages (no header/nav) */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Everything below shares the Layout shell */}
          <Route element={<Layout />}>
            <Route path="/" element={<Placeholder label="Home — coming in Phase 4" />} />
            <Route path="/availability/:medicineId" element={<Placeholder label="Availability — Phase 4" />} />

            {/* Patient-only */}
            <Route element={<ProtectedRoute role="patient" />}>
              <Route path="/reservations" element={<Placeholder label="My reservations — Phase 4" />} />
            </Route>

            {/* Pharmacy-only */}
            <Route element={<ProtectedRoute role="pharmacy" />}>
              <Route path="/pharmacy" element={<Placeholder label="Dashboard — Phase 5" />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
