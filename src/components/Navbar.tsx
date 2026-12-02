import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Calendar,
  ShoppingBag,
  FileText,
  Stethoscope,
  ShieldCheck,
  Heart,
  LogIn,
  LogOut,
  Menu,
  X,
  Plus
} from 'lucide-react';
import { Role } from '../types';

interface DashboardShellProps {
  children: React.ReactNode;
  footer: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({ children, footer }) => {
  const {
    currentRole,
    switchRole,
    cartTotal,
    wishlist,
    setActiveModal,
    activeView,
    setActiveView,
    currentUser,
    isAuthenticated,
    signOutUser
  } = useApp();

  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const viewTitles: Record<string, string> = {
    home: 'Clinic Overview',
    appointments: 'Appointments & Schedule',
    catalogue: 'Optical Eyewear Store',
    'patient-portal': 'Patient Records & Prescriptions',
    'doctor-portal': 'Doctor Consultation Queue',
    'admin-panel': 'Clinic Administration'
  };

  const navItems: {
    id: 'home' | 'appointments' | 'catalogue' | 'patient-portal' | 'doctor-portal' | 'admin-panel';
    label: string;
    icon: React.ReactNode;
    visible: boolean;
  }[] = [
    {
      id: 'home',
      label: 'Overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
      visible: true
    },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: <Calendar className="w-4 h-4" />,
      visible: true
    },
    {
      id: 'catalogue',
      label: 'Eyewear Store',
      icon: <ShoppingBag className="w-4 h-4" />,
      visible: true
    },
    {
      id: 'patient-portal',
      label: 'My Records',
      icon: <FileText className="w-4 h-4" />,
      visible: currentRole === 'patient'
    },
    {
      id: 'doctor-portal',
      label: 'Doctor Queue',
      icon: <Stethoscope className="w-4 h-4" />,
      visible: currentRole === 'doctor'
    },
    {
      id: 'admin-panel',
      label: 'Operations',
      icon: <ShieldCheck className="w-4 h-4" />,
      visible: currentRole === 'admin'
    }
  ];

  const roles: { id: Role; label: string }[] = [
    { id: 'patient', label: 'Patient' },
    { id: 'doctor', label: 'Doctor' },
    { id: 'admin', label: 'Admin' }
  ];

  const handleNavClick = (id: typeof navItems[number]['id']) => {
    setActiveView(id);
    setMobileNavOpen(false);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between bg-white">
      {/* Top Brand & Nav */}
      <div>
        <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200">
          <button
            onClick={() => handleNavClick('home')}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            EyeClinic
          </button>
          <button
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800 rounded-md cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-3 space-y-0.5" aria-label="Primary">
          {navItems
            .filter(item => item.visible)
            .map(item => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                  }`}
                >
                  <span className={isActive ? 'text-teal-700' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
        </nav>

        {/* Perspective Switcher */}
        <div className="px-4 pt-4 mt-2 border-t border-slate-100">
          <p className="text-[11px] font-medium text-slate-500 mb-2">Workspace View</p>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-md">
            {roles.map(r => {
              const active = currentRole === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => {
                    switchRole(r.id);
                    setMobileNavOpen(false);
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom User Account & Clinic Info */}
      <div className="p-3 border-t border-slate-200 space-y-3">
        {isAuthenticated ? (
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-md bg-slate-50 border border-slate-200/80">
            <button
              onClick={() => {
                switchRole('patient');
                handleNavClick('patient-portal');
              }}
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
            >
              <div className="w-7 h-7 rounded-md bg-teal-700 text-white flex items-center justify-center text-xs font-semibold shrink-0">
                {(currentUser?.name || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">{currentUser?.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p>
              </div>
            </button>
            <button
              onClick={() => signOutUser()}
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors shrink-0 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              setActiveModal('user-auth');
              setMobileNavOpen(false);
            }}
            className="w-full py-2 px-3 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5 text-slate-500" />
            <span>Sign In / Register</span>
          </button>
        )}

        <div className="px-2 text-[11px] text-slate-500 leading-relaxed">
          Noida Sector 29 · 9540295833
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 border-r border-slate-200 bg-white sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full border-r border-slate-200 bg-white z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Right Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Top Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 -ml-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">EyeClinic</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {viewTitles[activeView] || 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {wishlist.length > 0 && (
              <button
                onClick={() => setActiveView('catalogue')}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Saved Frames"
              >
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                <span className="tabular-nums">{wishlist.length}</span>
              </button>
            )}

            <button
              onClick={() => setActiveModal('cart-drawer')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
              <span>Cart</span>
              {cartTotal.itemCount > 0 && (
                <span className="font-mono font-semibold text-teal-700 tabular-nums">
                  ({cartTotal.itemCount})
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveModal('book-appointment')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Book Appointment</span>
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          {children}
        </main>

        {footer}
      </div>
    </div>
  );
};

// Keep Navbar export alias for safety if referenced elsewhere
export const Navbar = DashboardShell;
