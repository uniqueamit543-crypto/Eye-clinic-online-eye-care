import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle,
  Lock,
  LogIn,
  LogOut,
  CheckCircle2
} from 'lucide-react';
import { ShiftType } from '../../types';

export const AppointmentSection: React.FC = () => {
  const {
    doctors,
    slots,
    appointments,
    bookAppointment,
    currentUser,
    isAuthenticated,
    signInWithGoogle,
    setActiveModal,
    setActiveView,
    signOutUser
  } = useApp();

  const [patientName, setPatientName] = useState(currentUser?.name || '');
  const [patientPhone, setPatientPhone] = useState(currentUser?.phone || '');
  const [patientEmail, setPatientEmail] = useState(currentUser?.email || '');
  const [patientAge, setPatientAge] = useState<number>(currentUser?.patientAge || 26);
  const [patientGender, setPatientGender] = useState<'Male' | 'Female' | 'Other'>(currentUser?.patientGender || 'Male');

  React.useEffect(() => {
    if (currentUser && isAuthenticated) {
      if (currentUser.name) setPatientName(currentUser.name);
      if (currentUser.phone) setPatientPhone(currentUser.phone);
      if (currentUser.email) setPatientEmail(currentUser.email);
      if (currentUser.patientAge) setPatientAge(currentUser.patientAge);
      if (currentUser.patientGender) setPatientGender(currentUser.patientGender);
    }
  }, [currentUser, isAuthenticated]);

  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState<string>(tomorrowStr);
  const [selectedShift, setSelectedShift] = useState<ShiftType>('Morning');
  const [selectedSlotTime, setSelectedSlotTime] = useState<string>('09:45 AM');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(doctors[0]?.id || 'doc-1');
  const [serviceType, setServiceType] = useState<any>('Comprehensive Eye Exam');
  const [notes, setNotes] = useState<string>('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const filteredSlots = slots.filter(s => s.shift === selectedShift);

  const getSlotAvailability = (time: string, shift: ShiftType) => {
    const bookedOnDate = appointments.filter(
      a => a.date === selectedDate && a.timeSlot === time && a.status !== 'cancelled'
    ).length;
    const slotDef = slots.find(s => s.time === time && s.shift === shift);
    const maxCapacity = slotDef ? slotDef.maxCapacity : 4;
    const remaining = Math.max(0, maxCapacity - bookedOnDate);
    const isFull = remaining <= 0;
    return { remaining, maxCapacity, isFull };
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      setActiveModal('user-auth');
      return;
    }

    const doc = doctors.find(d => d.id === selectedDoctorId) || doctors[0];

    const result = bookAppointment({
      userId: currentUser.id,
      patientId: currentUser.id || 'patient-user',
      patientName: patientName || currentUser.name,
      patientPhone: patientPhone || currentUser.phone || '',
      patientEmail: patientEmail || currentUser.email || '',
      patientAge,
      patientGender,
      date: selectedDate,
      timeSlot: selectedSlotTime,
      shift: selectedShift,
      doctorId: doc.id,
      doctorName: doc.name,
      doctorSpecialty: doc.specialty,
      serviceType,
      notes
    });

    if (result.success) {
      setBookingSuccess(true);
    }
  };

  const selectedDoc = doctors.find(d => d.id === selectedDoctorId) || doctors[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Book Eye Examination</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Select a clinic shift and real-time slot to schedule your consultation
        </p>
      </div>

      {bookingSuccess ? (
        <div className="bg-white rounded-lg border border-slate-200 p-8 max-w-lg mx-auto text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Appointment Confirmed</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Scheduled for <strong>{serviceType}</strong> on{' '}
            <span className="font-mono">{selectedDate}</span> at{' '}
            <span className="font-mono">{selectedSlotTime}</span> ({selectedShift} Shift).
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
            <button
              onClick={() => setActiveView('patient-portal')}
              className="px-4 py-2 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              View My Records
            </button>
            <button
              onClick={() => setBookingSuccess(false)}
              className="px-4 py-2 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-xs cursor-pointer"
            >
              Book Another Slot
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Column */}
          <div className="lg:col-span-8 bg-white rounded-lg border border-slate-200 p-5 sm:p-6">
            <form onSubmit={handleBookingSubmit} className="space-y-6">
              {/* Authentication Gate */}
              <div>
                {isAuthenticated ? (
                  <div className="p-3 rounded-md bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div className="text-xs">
                        <span className="font-semibold text-slate-900">Signed in as {currentUser?.name}</span>
                        <span className="text-slate-500"> · {currentUser?.email}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => signOutUser()}
                      className="text-xs font-medium text-slate-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer self-start sm:self-auto"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Switch Account</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-md bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <Lock className="w-4 h-4 text-slate-600 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-slate-900">
                          Account required before booking
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Sign in or register so your appointment and optical prescriptions are saved to your profile.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await signInWithGoogle();
                        }}
                        className="flex-1 py-2 px-3 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <span>Continue with Google</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveModal('user-auth')}
                        className="flex-1 py-2 px-3 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Sign In / Register with Email</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Section 1: Patient Details */}
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-slate-900">1. Patient Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={patientName}
                      onChange={e => setPatientName(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-700 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={patientPhone}
                      onChange={e => setPatientPhone(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-700 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={patientEmail}
                      onChange={e => setPatientEmail(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-700 outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Age</label>
                    <input
                      type="number"
                      value={patientAge}
                      onChange={e => setPatientAge(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-700 outline-hidden font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Gender</label>
                    <select
                      value={patientGender}
                      onChange={e => setPatientGender(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 bg-white"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">Service Type</label>
                    <select
                      value={serviceType}
                      onChange={e => setServiceType(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 bg-white"
                    >
                      <option value="Comprehensive Eye Exam">Comprehensive Eye Exam (Acuity & Fundus)</option>
                      <option value="Vision Refraction">Vision Refraction & Spectacle Power</option>
                      <option value="Glaucoma Screening">Glaucoma Screening (Tonometry)</option>
                      <option value="Pediatric Optometry">Pediatric Optometry (Kids Vision)</option>
                      <option value="Contact Lens Fitting">Contact Lens Trial & Fitting</option>
                      <option value="Dry Eye Clinic">Dry Eye & Computer Vision Strain</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Date, Doctor & Shift */}
              <div className="border-t border-slate-200 pt-5 space-y-4">
                <h2 className="text-sm font-semibold text-slate-900">2. Schedule & Shift</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
                    <input
                      type="date"
                      min={todayStr}
                      required
                      value={selectedDate}
                      onChange={e => setSelectedDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 bg-white font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Doctor</label>
                    <select
                      value={selectedDoctorId}
                      onChange={e => setSelectedDoctorId(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 bg-white"
                    >
                      {doctors.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.shift} Shift)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Shift Segmented Tabs */}
                <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-md">
                  {(
                    [
                      { id: 'Morning', hours: '09:00–12:00' },
                      { id: 'Afternoon', hours: '13:00–16:00' },
                      { id: 'Evening', hours: '17:00–20:00' }
                    ] as const
                  ).map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedShift(s.id)}
                      className={`py-2 px-3 rounded text-left transition-colors cursor-pointer ${
                        selectedShift === s.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span className="text-xs font-semibold block">{s.id}</span>
                      <span className="text-[11px] text-slate-500 font-mono tabular-nums">{s.hours}</span>
                    </button>
                  ))}
                </div>

                {/* Slots Grid */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Time Slots for {selectedDate}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {filteredSlots.map(slot => {
                      const { remaining, maxCapacity, isFull } = getSlotAvailability(slot.time, slot.shift);
                      const isSelected = selectedSlotTime === slot.time;

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={isFull}
                          onClick={() => setSelectedSlotTime(slot.time)}
                          className={`p-2.5 rounded-md border text-center transition-colors cursor-pointer ${
                            isFull
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                              : isSelected
                              ? 'bg-teal-700 border-teal-700 text-white'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                          }`}
                        >
                          <div className="text-xs font-semibold font-mono tabular-nums flex items-center justify-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{slot.time}</span>
                          </div>
                          <div className="text-[11px] mt-1 font-mono tabular-nums">
                            {isFull ? (
                              <span className="text-rose-600">Full</span>
                            ) : (
                              <span className={isSelected ? 'text-teal-100' : 'text-emerald-700'}>
                                {remaining}/{maxCapacity} open
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Symptoms */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Symptoms or Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Headache after screen work, blurred distance vision..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-700 outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {isAuthenticated ? (
                  <>
                    <CalendarIcon className="w-4 h-4" />
                    <span>Confirm Consultation Booking</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Sign In to Confirm Booking</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Column: Doctor & Hours */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-3">
              <p className="text-xs font-medium text-slate-500">Selected Specialist</p>
              <div>
                <h3 className="font-semibold text-slate-900 text-base">{selectedDoc.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{selectedDoc.degree}</p>
                <p className="text-xs text-teal-700 font-medium mt-1">
                  {selectedDoc.specialty} · ★ {selectedDoc.rating}
                </p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pt-3 border-t border-slate-100">
                {selectedDoc.bio}
              </p>
              <p className="text-xs text-slate-500 pt-1">
                Location: {selectedDoc.room}
              </p>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-3">
              <h3 className="font-semibold text-sm text-slate-900">OPD Shift Hours</h3>
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>Morning Shift</span>
                  <span className="font-mono tabular-nums">09:00 AM – 12:00 PM</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span>Afternoon Shift</span>
                  <span className="font-mono tabular-nums">01:00 PM – 04:00 PM</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Evening Shift</span>
                  <span className="font-mono tabular-nums">05:00 PM – 08:00 PM</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed pt-1">
                Arrive 10 minutes prior to your slot for preliminary auto-refractometer screening.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
