import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar,
  FileText,
  ShoppingBag,
  Printer,
  ArrowRight,
  Star
} from 'lucide-react';
import { Prescription } from '../../types';
import { formatRealTimeDateTime } from '../../lib/dateFormat';

export const PatientDashboard: React.FC = () => {
  const {
    currentUser,
    appointments,
    prescriptions,
    orders,
    setActiveModal,
    setActiveView,
    addReview,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'prescriptions' | 'appointments' | 'orders'>('prescriptions');
  const [selectedRxForPrint, setSelectedRxForPrint] = useState<Prescription | null>(null);

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewService, setReviewService] = useState('Comprehensive Eye Exam');
  const [reviewComment, setReviewComment] = useState('');

  const myAppointments = appointments.filter(
    a => a.patientEmail === currentUser.email || a.patientId === currentUser.id || a.userId === currentUser.id
  );
  const myOrders = orders.filter(
    o => o.customerEmail === currentUser.email || o.patientId === currentUser.id
  );

  const handlePrintRx = (rx: Prescription) => {
    setSelectedRxForPrint(rx);
  };

  const handleUseRxForShopping = (rx: Prescription) => {
    showToast(
      'success',
      'Prescription Selected',
      `Browsing eyewear catalogue with active Rx ${rx.id} (${rx.recommendedLens}).`
    );
    setActiveView('catalogue');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment) return;
    addReview({
      patientName: currentUser.name,
      patientLocation: 'Greater Noida',
      rating: reviewRating,
      comment: reviewComment,
      service: reviewService
    });
    setReviewComment('');
    setShowReviewForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Patient Profile Summary Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-base font-bold text-slate-700">
              {(currentUser?.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">{currentUser?.name || 'Patient'}</h1>
              <p className="text-xs text-slate-500">
                {currentUser?.email || 'No email'} · {currentUser?.phone || 'No phone'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowReviewForm(true)}
              className="px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 text-amber-500" />
              <span>Leave Feedback</span>
            </button>

            <button
              onClick={() => setActiveModal('book-appointment')}
              className="px-3.5 py-2 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Eye Exam</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-slate-100">
          <div>
            <span className="text-xs text-slate-500 block">Prescriptions</span>
            <span className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-0.5 block">
              {prescriptions.length}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Appointments</span>
            <span className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-0.5 block">
              {myAppointments.length}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Optical Orders</span>
            <span className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-0.5 block">
              {myOrders.length}
            </span>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <form onSubmit={handleReviewSubmit} className="bg-white rounded-lg border border-slate-200 p-6 max-w-md w-full shadow-lg space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-slate-900 text-base">Rate Clinic Experience</h3>
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Service</label>
              <select
                value={reviewService}
                onChange={e => setReviewService(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 bg-white"
              >
                <option value="Comprehensive Eye Exam">Comprehensive Eye Exam</option>
                <option value="Vision Refraction & Glasses">Vision Refraction & Glasses</option>
                <option value="Glaucoma Screening">Glaucoma Screening</option>
                <option value="Contact Lens Fitting">Contact Lens Fitting</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1 text-xl text-amber-500 cursor-pointer"
                  >
                    {star <= reviewRating ? '★' : '☆'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Comment</label>
              <textarea
                rows={3}
                required
                placeholder="Share your feedback on the consultation..."
                value={reviewComment}
                onChange={e => setReviewComment(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 outline-hidden"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="px-3.5 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs bg-teal-700 hover:bg-teal-800 text-white font-semibold rounded-md cursor-pointer"
              >
                Submit Feedback
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Segmented Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto p-1 bg-slate-200/70 rounded-md w-full sm:w-fit">
        <button
          onClick={() => setActiveTab('prescriptions')}
          className={`flex items-center gap-1.5 px-3.5 min-h-[38px] rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'prescriptions' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Prescriptions ({prescriptions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('appointments')}
          className={`flex items-center gap-1.5 px-3.5 min-h-[38px] rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'appointments' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Appointments ({myAppointments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-1.5 px-3.5 min-h-[38px] rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'orders' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Optical Orders ({myOrders.length})</span>
        </button>
      </div>

      {/* TAB 1: Prescriptions */}
      {activeTab === 'prescriptions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prescriptions.map(rx => (
            <div
              key={rx.id}
              className="bg-white rounded-lg border border-slate-200 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-xs font-mono text-slate-500">
                      {rx.id} · Issued {formatRealTimeDateTime(rx.date)}
                    </p>
                    <h3 className="text-base font-semibold text-slate-900 mt-1">{rx.doctorName}</h3>
                    <p className="text-xs text-slate-500">{rx.doctorDegree}</p>
                  </div>

                  <button
                    onClick={() => handlePrintRx(rx)}
                    className="px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-md border border-slate-200 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                    <span>Print</span>
                  </button>
                </div>

                {/* Power Table */}
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <table className="w-full text-xs text-left font-mono tabular-nums">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2 px-3">Eye</th>
                        <th className="py-2 px-3">SPH</th>
                        <th className="py-2 px-3">CYL</th>
                        <th className="py-2 px-3">AXIS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-2 px-3 font-semibold text-slate-800">OD (Right)</td>
                        <td className="py-2 px-3">{rx.od.sph}</td>
                        <td className="py-2 px-3">{rx.od.cyl}</td>
                        <td className="py-2 px-3">{rx.od.axis}°</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-semibold text-slate-800">OS (Left)</td>
                        <td className="py-2 px-3">{rx.os.sph}</td>
                        <td className="py-2 px-3">{rx.os.cyl}</td>
                        <td className="py-2 px-3">{rx.os.axis}°</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="text-xs text-slate-600 space-y-1.5">
                  <p>
                    <span className="font-medium text-slate-800">PD:</span>{' '}
                    <span className="font-mono tabular-nums">{rx.pd} mm</span> ·{' '}
                    <span className="font-medium text-slate-800">Lens:</span> {rx.recommendedLens}
                  </p>
                  <p className="text-slate-600 leading-relaxed">{rx.clinicalAdvice}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono tabular-nums">Valid until {rx.validUntil}</span>
                <button
                  onClick={() => handleUseRxForShopping(rx)}
                  className="px-3.5 py-1.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Order Glasses</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: Appointments */}
      {activeTab === 'appointments' && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          {myAppointments.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">No appointments booked under this account yet.</p>
              <button
                onClick={() => setActiveModal('book-appointment')}
                className="px-4 py-2 rounded-md bg-teal-700 text-white text-xs font-semibold cursor-pointer"
              >
                Book Appointment
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {myAppointments.map(apt => (
                <div key={apt.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-slate-900 text-sm">{apt.serviceType}</span>
                      <span className="text-xs font-medium capitalize text-slate-600">
                        · {apt.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {apt.doctorName} · {apt.doctorSpecialty}
                    </p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {apt.date} · {apt.timeSlot} ({apt.shift} Shift) · Ref {apt.id}
                    </p>
                  </div>

                  {apt.prescriptionId && (
                    <button
                      onClick={() => setActiveTab('prescriptions')}
                      className="px-3 py-1.5 rounded-md border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      <FileText className="w-3.5 h-3.5 text-teal-700" />
                      <span>View Rx ({apt.prescriptionId})</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {myOrders.length === 0 ? (
            <div className="bg-white rounded-lg border border-slate-200 p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">No eyewear orders placed yet.</p>
              <button
                onClick={() => setActiveView('catalogue')}
                className="px-4 py-2 rounded-md bg-teal-700 text-white text-xs font-semibold cursor-pointer"
              >
                Browse Eyewear Store
              </button>
            </div>
          ) : (
            myOrders.map(order => (
              <div key={order.id} className="bg-white rounded-lg border border-slate-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-xs font-mono font-semibold text-slate-900">{order.orderNumber}</span>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Placed {formatRealTimeDateTime(order.createdAt)} · {order.paymentMethod} ({order.paymentStatus})
                    </p>
                  </div>

                  <span className="text-base font-semibold text-slate-900 font-mono tabular-nums">
                    ₹{order.total.toLocaleString()}
                  </span>
                </div>

                {/* Progress Steps */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
                  {['Confirmed', 'Lens Glazing', 'Quality Check', 'Dispatched', 'Delivered'].map((step, idx) => {
                    const steps = ['Confirmed', 'Lens Glazing', 'Quality Check', 'Dispatched', 'Delivered'];
                    const currentIdx = steps.indexOf(order.orderStatus);
                    const isDone = currentIdx >= idx;
                    const isCurrent = currentIdx === idx;

                    return (
                      <div key={step} className="space-y-1.5">
                        <div className={`h-1.5 rounded-sm ${isDone ? 'bg-teal-700' : 'bg-slate-200'}`} />
                        <span
                          className={`text-[11px] block ${
                            isCurrent ? 'text-teal-700 font-semibold' : isDone ? 'text-slate-700' : 'text-slate-400'
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-slate-50 p-3 rounded-md border border-slate-200/80 text-xs space-y-1.5">
                  {order.items.map((it, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div>
                        <span className="font-medium text-slate-900">{it.product.name}</span>
                        <span className="text-slate-500"> · {it.lensType.replace(/-/g, ' ')}</span>
                      </div>
                      <span className="font-mono tabular-nums text-slate-700">x{it.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Printable Prescription Modal */}
      {selectedRxForPrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-lg p-6 sm:p-8 max-w-xl w-full shadow-lg space-y-5 border border-slate-200">
            <div className="border-b border-slate-200 pb-4 flex justify-between items-start">
              <div>
                <h2 className="text-lg font-bold text-slate-900">EyeClinic Prescription Slip</h2>
                <p className="text-xs text-slate-500">Noida Sector 29 · Tel: 9540295833</p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <span className="text-xs font-semibold text-slate-900 block">{selectedRxForPrint.id}</span>
                <span className="text-xs text-slate-500">{formatRealTimeDateTime(selectedRxForPrint.date)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-3 rounded-md border border-slate-200">
              <div>
                <span className="text-slate-500 block">Patient</span>
                <span className="font-semibold text-slate-900">{selectedRxForPrint.patientName}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Consultant</span>
                <span className="font-semibold text-slate-900">{selectedRxForPrint.doctorName}</span>
                <span className="text-[11px] text-slate-500 block">{selectedRxForPrint.doctorDegree}</span>
              </div>
            </div>

            <div className="border border-slate-200 rounded-md overflow-hidden">
              <table className="w-full text-xs text-center font-mono tabular-nums">
                <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-2 text-left">Eye</th>
                    <th className="p-2">Sphere</th>
                    <th className="p-2">Cylinder</th>
                    <th className="p-2">Axis</th>
                    <th className="p-2">Add</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-2 font-semibold text-left bg-slate-50">OD (Right)</td>
                    <td className="p-2">{selectedRxForPrint.od.sph}</td>
                    <td className="p-2">{selectedRxForPrint.od.cyl}</td>
                    <td className="p-2">{selectedRxForPrint.od.axis}°</td>
                    <td className="p-2">{selectedRxForPrint.od.add || '+0.00'}</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-semibold text-left bg-slate-50">OS (Left)</td>
                    <td className="p-2">{selectedRxForPrint.os.sph}</td>
                    <td className="p-2">{selectedRxForPrint.os.cyl}</td>
                    <td className="p-2">{selectedRxForPrint.os.axis}°</td>
                    <td className="p-2">{selectedRxForPrint.os.add || '+0.00'}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="text-xs space-y-1.5 text-slate-700">
              <p><strong>Pupillary Distance (PD):</strong> {selectedRxForPrint.pd} mm</p>
              <p><strong>Recommended Lens:</strong> {selectedRxForPrint.recommendedLens}</p>
              <p><strong>Clinical Advice:</strong> {selectedRxForPrint.clinicalAdvice}</p>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setSelectedRxForPrint(null)}
                className="px-4 py-2 rounded-md text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  setSelectedRxForPrint(null);
                }}
                className="px-4 py-2 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Document</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
