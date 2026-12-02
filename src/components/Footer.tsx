import React from 'react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { setActiveView } = useApp();

  return (
    <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500">
      <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p>© 2026 EyeClinic · Noida Sector 29 · 9540295833 · uniqueamit543@gmail.com</p>
        <div className="flex items-center gap-5">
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
            onClick={() => setActiveView('patient-portal')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Patient Records
          </button>
        </div>
      </div>
    </footer>
  );
};
