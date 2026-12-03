import React from 'react';
import { useApp } from '../../context/AppContext';
import { SafeImage } from '../common/SafeImage';
import { EyeCareChatbot } from '../assistant/EyeCareChatbot';
import { ArrowRight, Calendar, ShoppingBag, Heart } from 'lucide-react';
import { ShiftType } from '../../types';

export const HomeView: React.FC = () => {
  const {
    doctors,
    products,
    slots,
    appointments,
    prescriptions,
    reviews,
    setActiveModal,
    setActiveView,
    setSelectedProduct,
    wishlist,
    toggleWishlist,
    currentRole
  } = useApp();

  const shiftSummaries: { shift: ShiftType; hours: string }[] = [
    { shift: 'Morning', hours: '09:00 AM – 12:00 PM' },
    { shift: 'Afternoon', hours: '01:00 PM – 04:00 PM' },
    { shift: 'Evening', hours: '05:00 PM – 08:00 PM' }
  ];

  const getShiftStats = (shift: ShiftType) => {
    const shiftSlots = slots.filter(s => s.shift === shift);
    const totalCap = shiftSlots.reduce((sum, s) => sum + s.maxCapacity, 0);
    const totalBooked = shiftSlots.reduce((sum, s) => sum + s.bookedCount, 0);
    const open = Math.max(0, totalCap - totalBooked);
    const doctor = doctors.find(d => d.shift === shift) || doctors[0];
    return { open, totalCap, doctor };
  };

  const totalOpenSlots = shiftSummaries.reduce((acc, s) => acc + getShiftStats(s.shift).open, 0);
  const inStockFrames = products.filter(p => p.inStock).length;
  const approvedReviews = reviews.filter(r => r.approved);

  const statusTextClass = (status: string) => {
    if (status === 'completed') return 'text-emerald-700';
    if (status === 'confirmed') return 'text-teal-700';
    if (status === 'cancelled') return 'text-rose-700';
    return 'text-amber-700';
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Clinic Overview</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Noida Sector 29 · Consultation schedule, patient queue, and optical inventory
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setActiveView('catalogue')}
            className="px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
            <span>Eyewear Store</span>
          </button>

          <button
            onClick={() => setActiveModal('book-appointment')}
            className="px-3.5 py-2 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Book Eye Test</span>
          </button>
        </div>
      </div>

      {/* Flat 4-Column Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4">
        <div className="p-4 sm:p-5 border-b border-r lg:border-b-0 border-slate-200">
          <p className="text-xs font-medium text-slate-500">Open Slots Today</p>
          <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {totalOpenSlots}
          </p>
          <p className="text-xs text-slate-400 mt-1">Across 3 clinic shifts</p>
        </div>

        <div className="p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-slate-200">
          <p className="text-xs font-medium text-slate-500">Appointments</p>
          <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {appointments.length}
          </p>
          <p className="text-xs text-slate-400 mt-1">Total scheduled & completed</p>
        </div>

        <div className="p-4 sm:p-5 border-r border-slate-200">
          <p className="text-xs font-medium text-slate-500">Digital Prescriptions</p>
          <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {prescriptions.length}
          </p>
          <p className="text-xs text-slate-400 mt-1">Issued optical records</p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Frames in Stock</p>
          <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {inStockFrames}
          </p>
          <p className="text-xs text-slate-400 mt-1">Ready for lens glazing</p>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Shift Schedule + Recent Appointments */}
        <div className="lg:col-span-8 space-y-6">
          {/* Today's Shift Availability Table */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <h2 className="text-sm font-semibold text-slate-900">Shift Availability</h2>
              <button
                onClick={() => setActiveView('appointments')}
                className="text-xs font-medium text-teal-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Open Full Schedule</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Android Mobile Stacked List */}
            <div className="md:hidden divide-y divide-slate-100">
              {shiftSummaries.map(row => {
                const stats = getShiftStats(row.shift);
                return (
                  <div key={row.shift} className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-semibold text-slate-900">
                        {row.shift} · <span className="font-mono text-xs font-normal text-slate-500">{row.hours}</span>
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {stats.doctor?.name} · {stats.open}/{stats.totalCap} open
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveView('appointments')}
                      className="px-3 min-h-[38px] rounded-md border border-slate-200 hover:border-teal-700 text-xs font-semibold text-teal-700 shrink-0 cursor-pointer"
                    >
                      Book
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Tablet & Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-5">Shift</th>
                    <th className="py-2.5 px-4">Hours</th>
                    <th className="py-2.5 px-4">Attending Specialist</th>
                    <th className="py-2.5 px-4 text-right">Open Slots</th>
                    <th className="py-2.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {shiftSummaries.map(row => {
                    const stats = getShiftStats(row.shift);
                    return (
                      <tr key={row.shift} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-5 font-medium text-slate-900">{row.shift}</td>
                        <td className="py-3 px-4 text-xs text-slate-600 font-mono tabular-nums">
                          {row.hours}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700">
                          {stats.doctor?.name}
                          <span className="text-slate-400"> · {stats.doctor?.room}</span>
                        </td>
                        <td className="py-3 px-4 text-right text-xs font-mono tabular-nums font-medium text-slate-900">
                          {stats.open} / {stats.totalCap}
                        </td>
                        <td className="py-3 px-5 text-right">
                          <button
                            onClick={() => setActiveView('appointments')}
                            className="text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer whitespace-nowrap"
                          >
                            Book
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Appointments */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <h2 className="text-sm font-semibold text-slate-900">Recent Appointments</h2>
              <button
                onClick={() =>
                  setActiveView(
                    currentRole === 'doctor'
                      ? 'doctor-portal'
                      : currentRole === 'admin'
                      ? 'admin-panel'
                      : 'patient-portal'
                  )
                }
                className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
              >
                {currentRole === 'doctor'
                  ? 'Open Queue'
                  : currentRole === 'admin'
                  ? 'Manage All'
                  : 'View My Records'}
              </button>
            </div>

            {appointments.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-slate-600">No appointments scheduled yet.</p>
                <button
                  onClick={() => setActiveModal('book-appointment')}
                  className="mt-3 px-4 py-2 rounded-md bg-teal-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Schedule First Consultation
                </button>
              </div>
            ) : (
              <>
                {/* Android Mobile Stacked List */}
                <div className="md:hidden divide-y divide-slate-100">
                  {appointments.slice(0, 5).map(apt => (
                    <div key={apt.id} className="p-4 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 truncate">{apt.patientName}</span>
                        <span className={`text-xs font-semibold capitalize shrink-0 ${statusTextClass(apt.status)}`}>
                          {apt.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{apt.serviceType}</p>
                      <p className="text-[11px] font-mono tabular-nums text-slate-500">
                        {apt.date} · {apt.timeSlot} · {apt.doctorName}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Tablet & Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                        <th className="py-2.5 px-5">Patient</th>
                        <th className="py-2.5 px-4">Service</th>
                        <th className="py-2.5 px-4">Date & Slot</th>
                        <th className="py-2.5 px-4">Doctor</th>
                        <th className="py-2.5 px-5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {appointments.slice(0, 5).map(apt => (
                        <tr key={apt.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-5 font-medium text-slate-900">{apt.patientName}</td>
                          <td className="py-3 px-4 text-slate-600">{apt.serviceType}</td>
                          <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                            {apt.date} · {apt.timeSlot}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{apt.doctorName}</td>
                          <td className={`py-3 px-5 text-right font-semibold capitalize ${statusTextClass(apt.status)}`}>
                            {apt.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Specialists Directory & Feedback */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">Attending Specialists</h2>
            </div>

            <div className="divide-y divide-slate-100">
              {doctors.map(doc => (
                <div key={doc.id} className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{doc.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{doc.specialty}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {doc.shift} Shift · {doc.room}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveModal('book-appointment')}
                    className="px-2.5 py-1 rounded border border-slate-200 hover:border-teal-700 hover:text-teal-700 text-xs font-medium text-slate-700 transition-colors shrink-0 cursor-pointer"
                  >
                    Book
                  </button>
                </div>
              ))}
            </div>
          </div>

          {approvedReviews.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200">
                <h2 className="text-sm font-semibold text-slate-900">Recent Patient Notes</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {approvedReviews.slice(0, 2).map(rev => (
                  <div key={rev.id} className="p-4 space-y-1.5">
                    <p className="text-xs text-slate-600 leading-relaxed">"{rev.comment}"</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-medium text-slate-700">{rev.patientName}</span>
                      <span>
                        {rev.service} · <span className="font-mono">{rev.rating}/5</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Eyewear Inventory Preview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Optical Dispensary Frames</h2>
          <button
            onClick={() => setActiveView('catalogue')}
            className="text-xs font-medium text-teal-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>View All {products.length} Frames</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.slice(0, 4).map(product => {
            const isWishlisted = wishlist.includes(product.id);
            return (
              <div
                key={product.id}
                onClick={() => {
                  setSelectedProduct(product);
                  setActiveModal('product-detail');
                }}
                className="group bg-white border border-slate-200 hover:border-slate-300 rounded-lg overflow-hidden transition-colors cursor-pointer flex flex-col justify-between"
              >
                <div className="relative aspect-4/3 bg-slate-100 overflow-hidden">
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-md bg-white/90 text-slate-600 hover:text-rose-600 border border-slate-200/70 transition-colors cursor-pointer"
                    aria-label="Save frame"
                  >
                    <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                  </button>
                </div>

                <div className="p-3.5 space-y-2">
                  <div>
                    <p className="text-[11px] text-slate-500">
                      {product.brand} · {product.frameShape}
                    </p>
                    <h3 className="text-sm font-semibold text-slate-900 mt-0.5 line-clamp-1">
                      {product.name}
                    </h3>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                      ₹{product.price.toLocaleString()}
                    </span>
                    <span className="text-xs font-medium text-teal-700">Select</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Chatbot Section */}
      <EyeCareChatbot compact />
    </div>
  );
};
