import React from 'react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { setActiveView, currentRole } = useApp();

  const portalView =
    currentRole === 'doctor'
      ? 'doctor-portal'
      : currentRole === 'admin'
      ? 'admin-panel'
      : 'patient-portal';

  const portalLabel =
    currentRole === 'doctor'
      ? 'Doctor Queue'
      : currentRole === 'admin'
      ? 'Admin Operations'
      : 'Patient Records';

  return (
    <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p>© 2026 EyeClinic · Noida Sector 29 · 9540295833 · uniqueamit543@gmail.com</p>
        <div className="flex flex-wrap items-center gap-5">
          <button
            onClick={() => setActiveView('appointments')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Appointments
          </button>
          <button
            onClick={() => setActiveView('catalogue')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Eyewear Store
          </button>
          <button
            onClick={() => setActiveView(portalView)}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            {portalLabel}
          </button>
        </div>
      </div>
    </footer>
  );
};
