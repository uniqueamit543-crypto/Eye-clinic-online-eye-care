import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar,
  FileText,
  Search
} from 'lucide-react';
import { Appointment } from '../../types';
import { formatRealTimeDateTime } from '../../lib/dateFormat';

export const DoctorDashboard: React.FC = () => {
  const {
    currentUser,
    appointments,
    updateAppointmentStatus,
    prescriptions,
    setActiveModal,
    setSelectedAppointmentForRx,
    doctors
  } = useApp();

  const [activeTab, setActiveTab] = useState<'queue' | 'prescriptions'>('queue');
  const [filterShift, setFilterShift] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeDoctor = doctors.find(d => d.id === currentUser.id) || doctors[0];

  const doctorAppointments = appointments;

  const filteredAppointments = doctorAppointments.filter(apt => {
    const matchesSearch =
      apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.serviceType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesShift = filterShift === 'all' || apt.shift === filterShift;
    return matchesSearch && matchesShift;
  });

  const pendingCount = doctorAppointments.filter(a => a.status === 'pending' || a.status === 'confirmed').length;
  const completedCount = doctorAppointments.filter(a => a.status === 'completed').length;
  const doctorPrescriptions = prescriptions;

  const handleOpenRxModal = (apt: Appointment) => {
    setSelectedAppointmentForRx(apt);
    setActiveModal('write-prescription');
  };

  return (
    <div className="space-y-6">
      {/* Header & Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-900">{activeDoctor.name}</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {activeDoctor.degree} · {activeDoctor.specialty} · {activeDoctor.room}
            </p>
          </div>

          <div className="flex items-center gap-6 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
            <div>
              <span className="text-xs text-slate-500 block">Pending Queue</span>
              <span className="text-xl font-semibold font-mono tabular-nums text-slate-900">{pendingCount}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Completed</span>
              <span className="text-xl font-semibold font-mono tabular-nums text-emerald-700">{completedCount}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Issued Rx</span>
              <span className="text-xl font-semibold font-mono tabular-nums text-slate-900">{doctorPrescriptions.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto p-1 bg-slate-200/70 rounded-md w-full md:w-fit">
          <button
            onClick={() => setActiveTab('queue')}
            className={`px-3.5 min-h-[38px] rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'queue' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Consultation Queue ({filteredAppointments.length})
          </button>

          <button
            onClick={() => setActiveTab('prescriptions')}
            className={`px-3.5 min-h-[38px] rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'prescriptions' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Issued Prescriptions ({doctorPrescriptions.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-60">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search patient or service..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 min-h-[38px] text-xs rounded-md border border-slate-300 bg-white focus:border-teal-700 outline-hidden"
            />
          </div>

          <select
            value={filterShift}
            onChange={e => setFilterShift(e.target.value)}
            className="px-2.5 min-h-[38px] text-xs rounded-md border border-slate-300 bg-white focus:border-teal-700 outline-hidden shrink-0"
          >
            <option value="all">All Shifts</option>
            <option value="Morning">Morning</option>
            <option value="Afternoon">Afternoon</option>
            <option value="Evening">Evening</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      {activeTab === 'queue' ? (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          {filteredAppointments.length === 0 ? (
            <div className="text-center py-12 px-6">
              <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-700">No consultations match your filter.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredAppointments.map(apt => {
                const isDone = apt.status === 'completed';
                const isPending = apt.status === 'pending';

                return (
                  <div
                    key={apt.id}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono tabular-nums text-xs font-semibold text-slate-700">
                          {apt.timeSlot}
                        </span>
                        <span className="text-slate-300">·</span>
                        <h3 className="text-sm font-semibold text-slate-900">{apt.patientName}</h3>
                        <span className="text-xs text-slate-500">
                          ({apt.patientAge ? `${apt.patientAge}y` : '24y'}, {apt.patientGender || 'Male'})
                        </span>
                        <span
                          className={`text-xs font-semibold capitalize ${
                            isDone ? 'text-emerald-700' : apt.status === 'confirmed' ? 'text-teal-700' : 'text-amber-700'
                          }`}
                        >
                          · {apt.status}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600">
                        {apt.serviceType} · {apt.shift} Shift · {apt.date} · {apt.patientPhone}
                      </p>

                      {apt.notes && (
                        <p className="text-xs text-slate-500 italic">Note: "{apt.notes}"</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isPending && (
                        <button
                          onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                          className="px-3 py-1.5 rounded-md border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
                        >
                          Confirm Slot
                        </button>
                      )}

                      <button
                        onClick={() => handleOpenRxModal(apt)}
                        className="px-3.5 py-1.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isDone ? 'Edit Rx' : 'Write Prescription'}</span>
                      </button>

                      {!isDone && (
                        <button
                          onClick={() => updateAppointmentStatus(apt.id, 'completed')}
                          className="px-3 py-1.5 rounded-md border border-emerald-300 hover:bg-emerald-50 text-emerald-700 text-xs font-medium transition-colors cursor-pointer"
                        >
                          Mark Complete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {doctorPrescriptions.map(rx => (
            <div key={rx.id} className="bg-white rounded-lg border border-slate-200 p-5 space-y-3">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs font-mono text-slate-500">
                    {rx.id} · Issued {formatRealTimeDateTime(rx.date)}
                  </p>
                  <h4 className="text-sm font-semibold text-slate-900 mt-1">{rx.patientName}</h4>
                </div>
                <span className="text-xs font-medium text-teal-700">{rx.recommendedLens}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-md border border-slate-200/80 text-xs font-mono tabular-nums">
                <div>
                  <span className="font-semibold text-slate-800 block">OD (Right)</span>
                  <span className="text-slate-600">
                    {rx.od.sph} / {rx.od.cyl} × {rx.od.axis}°
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block">OS (Left)</span>
                  <span className="text-slate-600">
                    {rx.os.sph} / {rx.os.cyl} × {rx.os.axis}°
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-600 space-y-1">
                <p>
                  <span className="font-medium text-slate-800">PD:</span>{' '}
                  <span className="font-mono tabular-nums">{rx.pd} mm</span>
                </p>
                <p>{rx.clinicalAdvice}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
