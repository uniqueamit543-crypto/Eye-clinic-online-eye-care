import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';
import {
  User,
  Stethoscope,
  ShieldCheck,
  Lock,
  Mail,
  Phone,
  Eye,
  EyeOff,
  ArrowRight
} from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { accounts, login, registerAccount, signInWithGoogle } = useApp();

  const [selectedRole, setSelectedRole] = useState<Role>('patient');
  const [patientMode, setPatientMode] = useState<'signin' | 'register'>('signin');

  // Sign In fields
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Patient registration fields
  const [regName, setRegName] = useState('');
  const [regLoginId, setRegLoginId] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const roleConfig: Record<
    Role,
    { label: string; heading: string; description: string; placeholder: string; icon: React.ReactNode }
  > = {
    patient: {
      label: 'Patient',
      heading: 'Patient Portal Sign In',
      description: 'View prescriptions, book eye exams, and track eyewear orders.',
      placeholder: 'e.g. patient_aditya or email',
      icon: <User className="w-4 h-4" />
    },
    doctor: {
      label: 'Doctor',
      heading: 'Doctor Portal Sign In',
      description: 'Access consultation queue, patient refraction notes, and Rx tools.',
      placeholder: 'e.g. doc_jairaj or doc_abishek',
      icon: <Stethoscope className="w-4 h-4" />
    },
    admin: {
      label: 'Admin',
      heading: 'Admin Operations Sign In',
      description: 'Manage clinic schedule, doctors, optical inventory, and orders.',
      placeholder: 'e.g. admin_master',
      icon: <ShieldCheck className="w-4 h-4" />
    }
  };

  const handleRoleChange = (role: Role) => {
    setSelectedRole(role);
    setPatientMode('signin');
    setError('');
    setLoginId('');
    setPassword('');
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!loginId.trim() || !password) {
      setError('Please enter both your Login ID (or Email) and Password.');
      return;
    }
    const res = login(loginId, password, selectedRole);
    if (!res.success) {
      setError(res.message);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!regName.trim() || !regLoginId.trim() || !regEmail.trim() || !regPhone.trim() || !regPassword) {
      setError('Please complete all required fields.');
      return;
    }
    const res = registerAccount({
      name: regName.trim(),
      loginId: regLoginId.trim(),
      email: regEmail.trim(),
      phone: regPhone.trim(),
      password: regPassword,
      role: 'patient'
    });
    if (!res.success) {
      setError(res.message);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await signInWithGoogle();
      if (!res.success) {
        setError(res.message);
      }
    } catch (err: any) {
      setError(err.message || 'Google sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const roleAccounts = accounts.filter(a => a.role === selectedRole);
  const currentConfig = roleConfig[selectedRole];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center py-8 px-4">
      <div className="w-full max-w-md mx-auto space-y-5">
        {/* Clinic Identity Header */}
        <div className="text-center">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">EyeClinic</h1>
          <p className="text-xs text-slate-500 mt-1">
            Noida Sector 29 · Online Eye Care & Optical Portal
          </p>
        </div>

        {/* Main Login Card */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          {/* Role Portal Tabs */}
          <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50">
            {(['patient', 'doctor', 'admin'] as Role[]).map(role => {
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleChange(role)}
                  className={`py-3 px-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white border-teal-700 text-teal-800'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  {roleConfig[role].icon}
                  <span>{roleConfig[role].label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-6 space-y-5">
            {/* Portal Heading */}
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {selectedRole === 'patient' && patientMode === 'register'
                  ? 'Create Patient Account'
                  : currentConfig.heading}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{currentConfig.description}</p>
            </div>

            {/* Patient Sign In / Register Switch */}
            {selectedRole === 'patient' && (
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-md border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setPatientMode('signin');
                    setError('');
                  }}
                  className={`py-1.5 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
                    patientMode === 'signin'
                      ? 'bg-white text-slate-900 border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPatientMode('register');
                    setError('');
                  }}
                  className={`py-1.5 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
                    patientMode === 'register'
                      ? 'bg-white text-slate-900 border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Register New Patient
                </button>
              </div>
            )}

            {/* Inline Error Message */}
            {error && (
              <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {error}
              </div>
            )}

            {/* Patient Registration Form OR Standard Login Form */}
            {selectedRole === 'patient' && patientMode === 'register' ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Login ID *</label>
                    <input
                      type="text"
                      required
                      value={regLoginId}
                      onChange={e => setRegLoginId(e.target.value)}
                      placeholder="e.g. patient_priya"
                      className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone *</label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={regPhone}
                        onChange={e => setRegPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full pl-8 pr-2.5 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={e => setRegEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password (min 4 characters) *</label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={regPassword}
                      onChange={e => setRegPassword(e.target.value)}
                      placeholder="Create a password"
                      className="w-full pl-9 pr-9 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(v => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Create Account & Enter Patient Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignInSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Login ID or Email
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={loginId}
                      onChange={e => setLoginId(e.target.value)}
                      placeholder={currentConfig.placeholder}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-9 pr-9 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(v => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Sign In to {currentConfig.label} Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {selectedRole === 'patient' && (
                  <>
                    <div className="relative my-3">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200" />
                      </div>
                      <div className="relative flex justify-center text-[11px] uppercase">
                        <span className="bg-white px-2 text-slate-400 font-medium">Or</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={loading}
                      className="w-full py-2 px-4 rounded-md border border-slate-300 hover:bg-slate-50 bg-white text-slate-700 text-xs font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
                    </button>
                  </>
                )}
              </form>
            )}
          </div>

          {/* Portal Accounts Directory (Quick Fill for Selected Role) */}
          <div className="bg-slate-50 border-t border-slate-200 px-6 py-4">
            <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-2">
              {currentConfig.label} Login Accounts
            </p>
            <div className="space-y-1.5">
              {roleAccounts.map(acc => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-md px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 truncate">{acc.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono truncate">
                      ID: {acc.loginId} · Pass: {acc.password}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPatientMode('signin');
                      setLoginId(acc.loginId);
                      setPassword(acc.password);
                      setError('');
                    }}
                    className="px-2.5 py-1 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 shrink-0 cursor-pointer"
                  >
                    Use
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-500">
          EyeClinic Optical & Consultation Management · Helpline: 9540295833
        </p>
      </div>
    </div>
  );
};
