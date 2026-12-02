import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  CreditCard,
  QrCode,
  Truck,
  CheckCircle2,
  ShieldCheck,
  Lock,
  Smartphone,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';
import { PaymentMethod } from '../../types';

const UPI_ID = 'uniqueamit543-1@okaxis';
const UPI_PAYEE_NAME = 'Amit Tiwari';
const UPI_QR_IMAGE = `${import.meta.env.BASE_URL}assets/aistudio/my_qr_2d6f860a.jpeg`;

export const CheckoutModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    cart,
    cartTotal,
    placeOrder,
    currentUser,
    setActiveView
  } = useApp();

  // Form states
  const [customerName, setCustomerName] = useState(currentUser.name || 'Aditya Sharma');
  const [customerPhone, setCustomerPhone] = useState(currentUser.phone || '+91 98765 43210');
  const [customerEmail, setCustomerEmail] = useState(currentUser.email || 'aditya.sharma@example.com');
  const [street, setStreet] = useState('Flat 402, Lotus Greens, Sector 29');
  const [city, setCity] = useState('Greater Noida');
  const [state, setState] = useState('Uttar Pradesh');
  const [pincode, setPincode] = useState('203201');

  // Payment Selection
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [upiVerified, setUpiVerified] = useState(false);
  const [upiReference, setUpiReference] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [showUpiApps, setShowUpiApps] = useState(false);
  const [selectedUpiApp, setSelectedUpiApp] = useState<string | null>(null);
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8921');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('321');

  // Completed order view
  const [completedOrder, setCompletedOrder] = useState<any>(null);

  if (activeModal !== 'checkout') return null;

  const discount = 300;
  const taxable = Math.max(0, cartTotal.total - discount);
  const gst = Math.round(taxable * 0.18);
  const finalAmount = taxable + gst;

  const upiParams = `pa=${UPI_ID}&pn=${encodeURIComponent(UPI_PAYEE_NAME)}&am=${finalAmount}&cu=INR&tn=${encodeURIComponent('EyeClinic Optical Order')}`;
  const upiDeepLink = `upi://pay?${upiParams}`;
  const upiApps = [
    { id: 'gpay', name: 'Google Pay', short: 'GPay', schemeUrl: `tez://upi/pay?${upiParams}`, badgeClass: 'text-indigo-700 bg-indigo-50 border-indigo-200 hover:bg-indigo-100' },
    { id: 'phonepe', name: 'PhonePe', short: 'PhonePe', schemeUrl: `phonepe://pay?${upiParams}`, badgeClass: 'text-purple-700 bg-purple-50 border-purple-200 hover:bg-purple-100' },
    { id: 'paytm', name: 'Paytm', short: 'Paytm', schemeUrl: `paytmmp://pay?${upiParams}`, badgeClass: 'text-sky-700 bg-sky-50 border-sky-200 hover:bg-sky-100' },
    { id: 'bhim', name: 'BHIM UPI', short: 'BHIM', schemeUrl: `bhim://upi/pay?${upiParams}`, badgeClass: 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100' }
  ];

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(UPI_ID);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handlePlaceOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      const order = placeOrder({
        patientId: currentUser.id || 'patient-demo',
        customerName,
        customerPhone,
        customerEmail,
        shippingAddress: {
          street,
          city,
          state,
          pincode
        },
        items: [...cart],
        subtotal: cartTotal.subtotal,
        lensTotal: cartTotal.lensTotal,
        tax: gst,
        discount,
        total: finalAmount,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'Pending (COD)' : 'Paid',
        estimatedDelivery: '3 to 5 business days'
      });

      setIsProcessing(false);
      setCompletedOrder(order);
    }, 1200);
  };

  const handleFinish = () => {
    setActiveModal(null);
    setCompletedOrder(null);
    setActiveView('patient-portal');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 relative">
          {!completedOrder && (
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
              aria-label="Close checkout"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Lock className="w-3.5 h-3.5 text-teal-700" />
            <span className="font-medium text-teal-800">Encrypted Optical Checkout</span>
          </div>

          <h3 className="text-lg font-bold text-slate-900">
            {completedOrder ? 'Payment & Order Confirmed' : 'Checkout & Payment Method'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {completedOrder
              ? 'Your prescription glasses order has been registered in the optical glazing lab.'
              : 'Choose between UPI QR Code, Razorpay Gateway, or Cash on Delivery (COD).'}
          </p>
        </div>

        {/* Order Completed Confirmation View */}
        {completedOrder ? (
          <div className="p-6 sm:p-8 space-y-6 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs font-mono font-semibold text-teal-800 bg-teal-50 px-3 py-1 rounded border border-teal-200">
                Order Reference: {completedOrder.orderNumber}
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-3">
                Thank You, {completedOrder.customerName}!
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Payment Method: <strong className="uppercase">{completedOrder.paymentMethod}</strong> • Status:{' '}
                <strong className="text-emerald-700">{completedOrder.paymentStatus}</strong>. Your custom spectacles have
                entered lens cut & alignment.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 text-left text-xs space-y-2">
              <div className="flex justify-between font-semibold text-slate-700 border-b border-slate-200 pb-2 gap-4">
                <span>Shipping Address:</span>
                <span className="font-normal text-slate-600 text-right">
                  {completedOrder.shippingAddress.street}, {completedOrder.shippingAddress.city},{' '}
                  {completedOrder.shippingAddress.pincode}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Frames & Prescription Glazing:</span>
                <span className="font-mono text-slate-800">
                  ₹{(completedOrder.subtotal + completedOrder.lensTotal).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Discount applied:</span>
                <span className="font-mono">-₹{completedOrder.discount}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%):</span>
                <span className="font-mono">₹{completedOrder.tax}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total Amount:</span>
                <span className="font-mono text-teal-700">₹{completedOrder.total.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleFinish}
                className="w-full sm:w-auto px-5 py-2.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs transition cursor-pointer"
              >
                Track Order in Patient Portal
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <form onSubmit={handlePlaceOrderSubmit} className="p-6 space-y-6">
            {/* Delivery Details */}
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-teal-700" />
                1. Delivery & Patient Shipping Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={e => setCustomerEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Address / Hostel</label>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={e => setStreet(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Pincode</label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={e => setPincode(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-md border border-slate-300 focus:border-teal-600 outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Selector (UPI QR / Razorpay / COD) */}
            <div className="border-t border-slate-200 pt-5">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-teal-700" />
                2. Select Payment Option
              </h4>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-3 rounded-lg border text-left transition cursor-pointer flex flex-col items-center gap-1 ${
                    paymentMethod === 'upi'
                      ? 'bg-teal-50 border-teal-700 text-teal-900'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <QrCode className="w-5 h-5 text-teal-700" />
                  <span className="text-xs font-bold">UPI QR Code</span>
                  <span className="text-[11px] text-slate-500">GPay / PhonePe</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`p-3 rounded-lg border text-left transition cursor-pointer flex flex-col items-center gap-1 ${
                    paymentMethod === 'razorpay'
                      ? 'bg-sky-50 border-sky-700 text-sky-900'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-sky-700" />
                  <span className="text-xs font-bold">Razorpay Gateway</span>
                  <span className="text-[11px] text-slate-500">Cards & Netbanking</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-3 rounded-lg border text-left transition cursor-pointer flex flex-col items-center gap-1 ${
                    paymentMethod === 'cod'
                      ? 'bg-amber-50 border-amber-700 text-amber-900'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Truck className="w-5 h-5 text-amber-700" />
                  <span className="text-xs font-bold">Cash on Delivery</span>
                  <span className="text-[11px] text-slate-500">Doorstep Pay</span>
                </button>
              </div>

              {/* UPI QR Payment UI */}
              {paymentMethod === 'upi' && (
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row items-center sm:items-start gap-5">
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-center shrink-0">
                    <img
                      src={UPI_QR_IMAGE}
                      alt={`UPI QR Code for ${UPI_PAYEE_NAME} (${UPI_ID})`}
                      className="w-44 sm:w-48 h-auto mx-auto rounded object-contain bg-white"
                    />
                  </div>

                  <div className="space-y-3 text-xs flex-1 w-full">
                    <div className="bg-white p-3 rounded-md border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 font-medium">Payee Name</span>
                        <span className="font-semibold text-slate-900">{UPI_PAYEE_NAME}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 font-medium">Amount Due</span>
                        <span className="font-mono font-bold text-teal-700">₹{finalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                        <code className="font-mono text-slate-800 text-[11px] break-all">{UPI_ID}</code>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-medium shrink-0 cursor-pointer"
                        >
                          {copiedUpi ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy UPI
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-slate-500">
                      <span>Accepted on:</span>
                      <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium text-slate-700">Google Pay</span>
                      <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium text-slate-700">PhonePe</span>
                      <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium text-slate-700">Paytm</span>
                      <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium text-slate-700">BHIM</span>
                    </div>

                    <div className="space-y-2.5">
                      <a
                        href={upiDeepLink}
                        onClick={e => {
                          e.preventDefault();
                          setShowUpiApps(prev => !prev);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs transition cursor-pointer"
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        Pay ₹{finalAmount.toLocaleString()} via UPI App
                      </a>

                      {showUpiApps && (
                        <div className="bg-white p-3 rounded-md border border-teal-200 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-slate-800">
                              Select UPI App to Pay ₹{finalAmount.toLocaleString()}
                            </span>
                            <a
                              href={upiDeepLink}
                              onClick={() => setSelectedUpiApp('Default UPI App')}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline"
                            >
                              Any UPI App <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {upiApps.map(app => (
                              <a
                                key={app.id}
                                href={app.schemeUrl}
                                onClick={() => setSelectedUpiApp(app.name)}
                                className={`flex flex-col items-center justify-center px-2.5 py-2 rounded-md border text-center transition cursor-pointer ${app.badgeClass} ${
                                  selectedUpiApp === app.name ? 'ring-2 ring-teal-600' : ''
                                }`}
                              >
                                <span className="text-xs font-bold">{app.short}</span>
                                <span className="text-[10px] opacity-80">Pay ₹{finalAmount.toLocaleString()}</span>
                              </a>
                            ))}
                          </div>

                          {selectedUpiApp && (
                            <p className="text-[11px] text-teal-800 bg-teal-50 border border-teal-200 rounded px-2.5 py-1.5">
                              Launching <strong>{selectedUpiApp}</strong> for {UPI_ID}. If you are on a desktop browser, scan the QR code with {selectedUpiApp} and enter the UTR below.
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        UPI Transaction / UTR Reference (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 432198765432"
                        value={upiReference}
                        onChange={e => setUpiReference(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-300 bg-white font-mono focus:border-teal-600 outline-hidden"
                      />
                    </div>

                    <label className="flex items-center gap-2 pt-0.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={upiVerified}
                        onChange={e => setUpiVerified(e.target.checked)}
                        className="rounded text-teal-700 focus:ring-teal-600"
                      />
                      <span className="text-xs font-medium text-slate-800">
                        I have completed the UPI payment of ₹{finalAmount.toLocaleString()}
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Razorpay Gateway UI */}
              {paymentMethod === 'razorpay' && (
                <div className="bg-sky-50/70 p-4 rounded-lg border border-sky-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-sky-700" /> Razorpay Trusted Gateway
                    </span>
                    <span className="text-[10px] bg-sky-100 text-sky-800 border border-sky-200 px-2 py-0.5 rounded font-semibold">
                      PCI-DSS Level 1
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={e => setCardNumber(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-md border border-slate-300 bg-white font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">Expiry</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={e => setCardExpiry(e.target.value)}
                          className="w-full px-2 py-1.5 rounded-md border border-slate-300 bg-white font-mono text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">CVV</label>
                        <input
                          type="password"
                          value={cardCvv}
                          onChange={e => setCardCvv(e.target.value)}
                          className="w-full px-2 py-1.5 rounded-md border border-slate-300 bg-white font-mono text-center"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Or Select Net Banking:</label>
                    <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                      {['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank'].map(b => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setSelectedBank(b)}
                          className={`p-1.5 rounded-md border text-center transition cursor-pointer ${
                            selectedBank === b
                              ? 'bg-sky-700 text-white border-sky-700 font-semibold'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* COD UI */}
              {paymentMethod === 'cod' && (
                <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 text-amber-900 font-bold">
                    <Truck className="w-4 h-4 text-amber-700" />
                    <span>Pay Cash or UPI Upon Doorstep Optical Delivery</span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Our courier executive carries a mobile UPI scanner as well as accepts exact cash. Free frame
                    alignment kit and case included in your parcel.
                  </p>
                </div>
              )}
            </div>

            {/* Price Breakdown Footer */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xs text-slate-500">Payable Total (incl. GST):</span>
                <span className="text-2xl font-bold text-teal-800 font-mono block">
                  ₹{finalAmount.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2.5 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isProcessing ? (
                    <span>Confirming Order...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {paymentMethod === 'cod'
                          ? 'Confirm Cash on Delivery Order'
                          : paymentMethod === 'upi'
                          ? `Confirm UPI Order (₹${finalAmount.toLocaleString()})`
                          : `Authorize ₹${finalAmount.toLocaleString()}`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
