import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SafeImage } from '../common/SafeImage';
import { Plus } from 'lucide-react';
import { OrderStatus, Doctor, Product, ShiftType } from '../../types';
import { formatRealTimeDateTime } from '../../lib/dateFormat';
import eyewearWayfarerImg from '../../assets/images/eyewear_wayfarer_sun_1794591465561.jpg';

export const AdminDashboard: React.FC = () => {
  const {
    appointments,
    updateAppointmentStatus,
    assignDoctorToAppointment,
    products,
    addProduct,
    updateProductStock,
    orders,
    updateOrderStatus,
    doctors,
    addDoctor,
    reviews,
    moderateReview
  } = useApp();

  const [activeTab, setActiveTab] = useState<'appointments' | 'inventory' | 'orders' | 'doctors' | 'reviews'>('appointments');
  const [shiftFilter, setShiftFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [newDocSpecialty, setNewDocSpecialty] = useState('');
  const [newDocDegree] = useState('B.Optom, M.Optom');
  const [newDocShift, setNewDocShift] = useState<ShiftType>('Morning');
  const [newDocRoom] = useState('Room 106');

  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdBrand, setNewProdBrand] = useState('Titan Eye+');
  const [newProdCategory, setNewProdCategory] = useState<any>('Men');
  const [newProdShape, setNewProdShape] = useState<any>('Rectangular');
  const [newProdPrice, setNewProdPrice] = useState(2999);
  const [newProdStock, setNewProdStock] = useState(15);
  const [newProdMaterial, setNewProdMaterial] = useState('Beta Titanium');

  const totalRevenue =
    orders.reduce((acc, o) => acc + o.total, 0) +
    appointments.filter(a => a.status === 'completed').length * 500;
  const lowStockProducts = products.filter(p => p.stockCount < 15).length;
  const activeOrdersCount = orders.filter(o => o.orderStatus !== 'Delivered').length;

  const handleCreateDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName) return;
    const newDoc: Doctor = {
      id: `doc-${Date.now().toString().slice(-4)}`,
      name: newDocName,
      specialty: newDocSpecialty || 'Senior Optometrist',
      degree: newDocDegree,
      shift: newDocShift,
      room: newDocRoom,
      experienceYears: 6,
      image: '',
      rating: 4.8,
      availableDays: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
      bio: 'Clinical specialist in ocular refractive diagnostics.'
    };
    addDoctor(newDoc);
    setNewDocName('');
    setShowAddDoctor(false);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName) return;
    const newProd: Product = {
      id: `prod-${Date.now().toString().slice(-4)}`,
      name: newProdName,
      brand: newProdBrand,
      category: newProdCategory,
      frameShape: newProdShape,
      gender: newProdCategory === 'Kids' ? 'Kids' : newProdCategory === 'Women' ? 'Women' : 'Men',
      frameMaterial: newProdMaterial,
      price: newProdPrice,
      originalPrice: Math.round(newProdPrice * 1.3),
      rating: 4.8,
      reviewCount: 1,
      inStock: true,
      stockCount: newProdStock,
      image: eyewearWayfarerImg,
      galleryImages: [eyewearWayfarerImg],
      description: 'Ergonomic precision eyewear with anti-slip silicone nosepads.',
      features: ['Ultra-Durable Frame', 'Prescription Glazing Compatible', '1-Year Warranty'],
      prescriptionReady: true,
      frameSize: 'Medium',
      color: 'Matte Charcoal'
    };
    addProduct(newProd);
    setNewProdName('');
    setShowAddProduct(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Clinic Operations</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage appointments, eyewear inventory, optical glazing orders, specialists, and reviews
        </p>
      </div>

      {/* 4-Column Flat KPI Bar */}
      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 md:grid-cols-4">
        <div className="p-4 sm:p-5 border-b border-r md:border-b-0 border-slate-200">
          <span className="text-xs font-medium text-slate-500 block">Total Revenue</span>
          <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 mt-1 block">
            ₹{totalRevenue.toLocaleString()}
          </span>
        </div>

        <div className="p-4 sm:p-5 border-b md:border-b-0 md:border-r border-slate-200">
          <span className="text-xs font-medium text-slate-500 block">Appointments</span>
          <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 mt-1 block">
            {appointments.length}
          </span>
        </div>

        <div className="p-4 sm:p-5 border-r border-slate-200">
          <span className="text-xs font-medium text-slate-500 block">Active Glazing Orders</span>
          <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 mt-1 block">
            {activeOrdersCount}
          </span>
        </div>

        <div className="p-4 sm:p-5">
          <span className="text-xs font-medium text-slate-500 block">Low Stock Frames</span>
          <span className="text-2xl font-semibold font-mono tabular-nums text-rose-700 mt-1 block">
            {lowStockProducts}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto p-1 bg-slate-200/70 rounded-md w-full lg:w-fit">
        {[
          { id: 'appointments', label: `Appointments (${appointments.length})` },
          { id: 'inventory', label: `Inventory (${products.length})` },
          { id: 'orders', label: `Orders (${orders.length})` },
          { id: 'doctors', label: `Doctors (${doctors.length})` },
          { id: 'reviews', label: `Reviews (${reviews.length})` }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-3.5 min-h-[38px] rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === t.id
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Appointments */}
      {activeTab === 'appointments' && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-900 text-sm">Consultation Bookings</h2>

            <div className="flex items-center gap-2 text-xs">
              <select
                value={shiftFilter}
                onChange={e => setShiftFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white"
              >
                <option value="all">All Shifts</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening</option>
              </select>

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-xs text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <tr>
                  <th className="py-2.5 px-4">Date & Slot</th>
                  <th className="py-2.5 px-4">Patient</th>
                  <th className="py-2.5 px-4">Service</th>
                  <th className="py-2.5 px-4">Assigned Doctor</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments
                  .filter(
                    a =>
                      (shiftFilter === 'all' || a.shift === shiftFilter) &&
                      (statusFilter === 'all' || a.status === statusFilter)
                  )
                  .map(apt => (
                    <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums">
                        <span className="font-semibold text-slate-900 block">{apt.timeSlot}</span>
                        <span className="text-[11px] text-slate-500">{apt.date} · {apt.shift}</span>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-medium text-slate-900 block">{apt.patientName}</span>
                        <span className="text-[11px] text-slate-500 font-mono tabular-nums">{apt.patientPhone}</span>
                      </td>

                      <td className="py-3 px-4 text-slate-700">{apt.serviceType}</td>

                      <td className="py-3 px-4">
                        <select
                          value={apt.doctorId}
                          onChange={e => assignDoctorToAppointment(apt.id, e.target.value)}
                          className="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
                        >
                          {doctors.map(d => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.shift})
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`font-semibold capitalize ${
                            apt.status === 'completed'
                              ? 'text-emerald-700'
                              : apt.status === 'confirmed'
                              ? 'text-teal-700'
                              : apt.status === 'pending'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        {apt.status === 'pending' && (
                          <button
                            onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                            className="px-2.5 py-1 rounded bg-teal-700 hover:bg-teal-800 text-white font-medium cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                          <button
                            onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}
                            className="px-2.5 py-1 rounded border border-rose-200 hover:bg-rose-50 text-rose-700 font-medium cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        {apt.status === 'confirmed' && (
                          <button
                            onClick={() => updateAppointmentStatus(apt.id, 'completed')}
                            className="px-2.5 py-1 rounded border border-emerald-300 hover:bg-emerald-50 text-emerald-700 font-medium cursor-pointer"
                          >
                            Complete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Inventory */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 text-sm">Optical Frame Inventory</h2>
            <button
              onClick={() => setShowAddProduct(!showAddProduct)}
              className="px-3.5 py-2 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Frame</span>
            </button>
          </div>

          {showAddProduct && (
            <form onSubmit={handleCreateProduct} className="p-5 bg-white rounded-lg border border-slate-200 space-y-4 text-xs">
              <h3 className="font-semibold text-slate-900">New Frame Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Model Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Titan FlexiLite Zero"
                    value={newProdName}
                    onChange={e => setNewProdName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Brand</label>
                  <input
                    type="text"
                    value={newProdBrand}
                    onChange={e => setNewProdBrand(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Category</label>
                  <select
                    value={newProdCategory}
                    onChange={e => setNewProdCategory(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white"
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Kids">Kids</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Frame Shape</label>
                  <select
                    value={newProdShape}
                    onChange={e => setNewProdShape(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white"
                  >
                    <option value="Rectangular">Rectangular</option>
                    <option value="Round">Round</option>
                    <option value="Aviator">Aviator</option>
                    <option value="Wayfarer">Wayfarer</option>
                    <option value="Cat-Eye">Cat-Eye</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    value={newProdPrice}
                    onChange={e => setNewProdPrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Stock Count</label>
                  <input
                    type="number"
                    value={newProdStock}
                    onChange={e => setNewProdStock(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Material</label>
                  <input
                    type="text"
                    value={newProdMaterial}
                    onChange={e => setNewProdMaterial(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  className="px-3 py-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer"
                >
                  Save Frame
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-xs text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                  <tr>
                    <th className="py-2.5 px-4">Frame</th>
                    <th className="py-2.5 px-4">Category & Shape</th>
                    <th className="py-2.5 px-4">Material</th>
                    <th className="py-2.5 px-4 text-right">Price</th>
                    <th className="py-2.5 px-4 text-right">Stock</th>
                    <th className="py-2.5 px-4 text-right">Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 flex items-center gap-3">
                        <div className="w-10 h-8 rounded border border-slate-200 overflow-hidden shrink-0 bg-slate-100">
                          <SafeImage src={p.image} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <span className="font-medium text-slate-900 block">{p.name}</span>
                          <span className="text-[11px] text-slate-500">{p.brand}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-slate-800">{p.category}</span>
                        <span className="text-slate-400"> · {p.frameShape}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{p.frameMaterial}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900">
                        ₹{p.price.toLocaleString()}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono tabular-nums font-medium ${
                          p.stockCount < 10 ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {p.stockCount}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => updateProductStock(p.id, Math.max(0, p.stockCount - 1))}
                          className="px-2 py-1 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 font-mono cursor-pointer"
                        >
                          -1
                        </button>
                        <button
                          onClick={() => updateProductStock(p.id, p.stockCount + 5)}
                          className="px-2 py-1 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 font-mono cursor-pointer"
                        >
                          +5
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Orders */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900 text-sm">Eyewear Orders & Glazing Queue</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-xs text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <tr>
                  <th className="py-2.5 px-4">Order</th>
                  <th className="py-2.5 px-4">Patient</th>
                  <th className="py-2.5 px-4">Items</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                  <th className="py-2.5 px-4">Stage</th>
                  <th className="py-2.5 px-4 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono tabular-nums">
                      <span className="font-semibold text-slate-900 block">{order.orderNumber}</span>
                      <span className="text-[11px] text-slate-400">{formatRealTimeDateTime(order.createdAt)}</span>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-900 block">{order.customerName}</span>
                      <span className="text-[11px] text-slate-500">
                        {order.shippingAddress.city}, {order.shippingAddress.pincode}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      {order.items.map((it, i) => (
                        <div key={i} className="text-slate-700">
                          {it.product.name} × {it.quantity}
                          {it.prescriptionId ? ` (Rx ${it.prescriptionId})` : ''}
                        </div>
                      ))}
                    </td>

                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      <span className="font-semibold text-slate-900 block">₹{order.total.toLocaleString()}</span>
                      <span className="text-[11px] text-slate-500">{order.paymentMethod}</span>
                    </td>

                    <td className="py-3 px-4 font-medium text-teal-700">{order.orderStatus}</td>

                    <td className="py-3 px-4 text-right">
                      <select
                        value={order.orderStatus}
                        onChange={e => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Lens Glazing">Lens Glazing</option>
                        <option value="Quality Check">Quality Check</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Doctors */}
      {activeTab === 'doctors' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 text-sm">Specialist Team</h2>
            <button
              onClick={() => setShowAddDoctor(!showAddDoctor)}
              className="px-3.5 py-2 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Specialist</span>
            </button>
          </div>

          {showAddDoctor && (
            <form onSubmit={handleCreateDoctor} className="p-5 bg-white rounded-lg border border-slate-200 space-y-3 text-xs">
              <h3 className="font-semibold text-slate-900">New Specialist Profile</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1">Doctor Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Amit Tiwari"
                    value={newDocName}
                    onChange={e => setNewDocName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Specialty</label>
                  <input
                    type="text"
                    placeholder="e.g. Pediatric Optometry"
                    value={newDocSpecialty}
                    onChange={e => setNewDocSpecialty(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Clinic Shift</label>
                  <select
                    value={newDocShift}
                    onChange={e => setNewDocShift(e.target.value as ShiftType)}
                    className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDoctor(false)}
                  className="px-3 py-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {doctors.map(doc => (
              <div key={doc.id} className="bg-white p-4 rounded-lg border border-slate-200 space-y-2.5">
                <div>
                  <p className="text-[11px] font-medium text-teal-700">{doc.shift} Shift</p>
                  <h4 className="font-semibold text-slate-900 text-sm mt-0.5">{doc.name}</h4>
                  <p className="text-xs text-slate-500">{doc.degree}</p>
                  <p className="text-xs text-slate-700 mt-1">{doc.specialty}</p>
                </div>
                <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span>{doc.room}</span>
                  <span className="font-mono tabular-nums font-medium text-slate-700">★ {doc.rating}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Reviews */}
      {activeTab === 'reviews' && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900 text-sm">Patient Reviews Moderation</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {reviews.map(rev => (
              <div key={rev.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900">{rev.patientName}</span>
                    <span className="text-slate-400">· {rev.patientLocation}</span>
                    <span className="font-mono tabular-nums text-amber-600">★ {rev.rating}/5</span>
                  </div>
                  <p className="text-xs text-slate-600">"{rev.comment}"</p>
                  <p className="text-[11px] text-slate-400">
                    {rev.service} · {formatRealTimeDateTime(rev.date)}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs shrink-0">
                  <button
                    onClick={() => moderateReview(rev.id, !rev.approved, rev.featured)}
                    className={`px-3 py-1.5 rounded-md font-medium border cursor-pointer ${
                      rev.approved
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {rev.approved ? 'Approved' : 'Hidden'}
                  </button>

                  <button
                    onClick={() => moderateReview(rev.id, rev.approved, !rev.featured)}
                    className={`px-3 py-1.5 rounded-md font-medium border cursor-pointer ${
                      rev.featured
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'border-slate-300 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    {rev.featured ? 'Featured' : 'Feature'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
