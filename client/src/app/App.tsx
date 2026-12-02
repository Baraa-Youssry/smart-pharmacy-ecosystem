import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Routes are added phase by phase; this stub keeps Phase 1 buildable.
export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div className="p-8 text-center">Smart Pharmacy Ecosystem</div>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
