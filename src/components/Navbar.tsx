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
  LogOut,
  Plus,
  MessageSquare
} from 'lucide-react';
import { Role } from '../types';

interface DashboardShellProps {
  children: React.ReactNode;
  footer: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({ children, footer }) => {
  const {
    currentRole,
    cartTotal,
    wishlist,
    setActiveModal,
    activeView,
    setActiveView,
    currentUser,
    signOutUser
  } = useApp();

  const roleLabels: Record<Role, string> = {
    patient: 'Patient Portal',
    doctor: 'Doctor Portal',
    admin: 'Admin Operations'
  };

  const navItems: {
    id: 'home' | 'appointments' | 'catalogue' | 'assistant' | 'patient-portal' | 'doctor-portal' | 'admin-panel';
    label: string;
    mobileLabel: string;
    icon: React.ReactNode;
    visible: boolean;
  }[] = [
    {
      id: 'home',
      label: 'Overview',
      mobileLabel: 'Overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
      visible: true
    },
    {
      id: 'appointments',
      label: 'Appointments',
      mobileLabel: 'Book Visit',
      icon: <Calendar className="w-4 h-4" />,
      visible: true
    },
    {
      id: 'catalogue',
      label: 'Eyewear Store',
      mobileLabel: 'Store',
      icon: <ShoppingBag className="w-4 h-4" />,
      visible: true
    },
    {
      id: 'assistant',
      label: 'AI Chatbot',
      mobileLabel: 'AI Chat',
      icon: <MessageSquare className="w-4 h-4" />,
      visible: true
    },
    {
      id: 'patient-portal',
      label: 'My Records',
      mobileLabel: 'Records',
      icon: <FileText className="w-4 h-4" />,
      visible: currentRole === 'patient'
    },
    {
      id: 'doctor-portal',
      label: 'Doctor Queue',
      mobileLabel: 'Queue',
      icon: <Stethoscope className="w-4 h-4" />,
      visible: currentRole === 'doctor'
    },
    {
      id: 'admin-panel',
      label: 'Operations',
      mobileLabel: 'Admin',
      icon: <ShieldCheck className="w-4 h-4" />,
      visible: currentRole === 'admin'
    }
  ];

  const visibleNavItems = navItems.filter(item => item.visible);

  const defaultRoleView =
    currentRole === 'doctor'
      ? 'doctor-portal'
      : currentRole === 'admin'
      ? 'admin-panel'
      : 'patient-portal';

  const handleNavClick = (id: typeof navItems[number]['id']) => {
    setActiveView(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f7f5] text-slate-900">
      {/* Top Bar: Clean 3-Zone Navigation for Windows & Tablet, Compact Header on Android */}
      <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-element Wordmark */}
          <button
            onClick={() => handleNavClick('home')}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            EyeClinic
          </button>

          {/* Zone 2: Horizontal Navigation Links (Tablet & Windows Desktop) */}
          <nav className="hidden md:flex items-center gap-6 h-full" aria-label="Primary">
            {visibleNavItems.map(item => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`h-full inline-flex items-center text-sm border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-teal-700 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Cart + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {wishlist.length > 0 && (
              <button
                onClick={() => handleNavClick('catalogue')}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 min-h-[38px] rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Saved Frames"
              >
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                <span className="tabular-nums">{wishlist.length}</span>
              </button>
            )}

            <button
              onClick={() => setActiveModal('cart-drawer')}
              className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 min-h-[38px] rounded-md bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Book Appointment</span>
              <span className="sm:hidden">Book</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 md:pb-10">
        {/* Clean Account Session Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-200 text-xs">
          <button
            onClick={() => handleNavClick(defaultRoleView)}
            className="flex items-center gap-2 min-w-0 text-left cursor-pointer group"
          >
            <span className="font-semibold text-slate-900 group-hover:text-teal-700 truncate">
              {currentUser?.name}
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-600 whitespace-nowrap">{roleLabels[currentRole]}</span>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">·</span>
            <span className="hidden sm:inline text-slate-500 truncate">{currentUser?.email}</span>
          </button>

          <button
            onClick={() => signOutUser()}
            className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 hover:text-rose-700 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {children}
      </main>

      <div className="pb-16 md:pb-0">{footer}</div>

      {/* Android & Small-Screen Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 h-16">
          {visibleNavItems.map(item => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
                  isActive ? 'text-teal-700 font-semibold' : 'text-slate-500 hover:text-slate-900 font-medium'
                }`}
              >
                {item.icon}
                <span className="text-[11px] leading-none whitespace-nowrap">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

// Keep Navbar export alias for safety if referenced elsewhere
export const Navbar = DashboardShell;
