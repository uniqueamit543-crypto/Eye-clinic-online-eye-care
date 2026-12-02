import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  FileText
} from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    cart,
    removeFromCart,
    updateCartQuantity,
    cartTotal
  } = useApp();

  if (activeModal !== 'cart-drawer') return null;

  const handleProceedToCheckout = () => {
    setActiveModal('checkout');
  };

  const discountedTotal = Math.max(0, cartTotal.total - 300);
  const estimatedGst = Math.round(discountedTotal * 0.18);
  const finalOrderAmount = discountedTotal + estimatedGst;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
      <div className="relative w-full max-w-md bg-white h-full border-l border-slate-200 shadow-lg flex flex-col justify-between overflow-hidden">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-teal-700" />
            <div>
              <h3 className="font-bold text-slate-900 text-base">Your Optical Cart</h3>
              <p className="text-xs text-slate-500">{cartTotal.itemCount} items ready for lens glazing</p>
            </div>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center py-20 space-y-3">
              <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h4 className="font-semibold text-sm text-slate-800">Your Cart is Empty</h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Explore our designer frames for Men, Women, and Kids with tailored prescription coatings.
              </p>
              <button
                onClick={() => setActiveModal(null)}
                className="mt-2 px-4 py-2 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs transition cursor-pointer"
              >
                Browse Eyewear Catalogue
              </button>
            </div>
          ) : (
            cart.map(item => (
              <div
                key={item.id}
                className="p-3.5 rounded-lg border border-slate-200 bg-white space-y-3"
              >
                <div className="flex gap-3">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-20 h-20 rounded-md object-cover border border-slate-200 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <span className="text-[11px] font-semibold text-teal-700">
                          {item.product.brand}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 truncate">{item.product.name}</h4>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-slate-400 hover:text-rose-600 transition p-1 cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium border border-slate-200">
                        {item.lensType.replace(/-/g, ' ')}
                      </span>
                      {item.prescriptionId && (
                        <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium flex items-center gap-1 border border-slate-200">
                          <FileText className="w-3 h-3" />
                          Rx: {item.prescriptionId}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                  <div className="flex items-center border border-slate-200 rounded-md overflow-hidden bg-slate-50">
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="px-2 py-1 text-slate-600 hover:bg-slate-200 cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2.5 py-0.5 text-xs font-bold font-mono bg-white">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="px-2 py-1 text-slate-600 hover:bg-slate-200 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-900 font-mono">
                      ₹{((item.product.price + item.lensPrice) * item.quantity).toLocaleString()}
                    </span>
                    <span className="text-[11px] text-slate-400 block">
                      (Frame: ₹{item.product.price} + Lens: ₹{item.lensPrice})
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer with Calculations */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Frames Subtotal</span>
                <span className="font-mono text-slate-800">₹{cartTotal.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Optical Lens Glazing</span>
                <span className="font-mono text-slate-800">₹{cartTotal.lensTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Academic Clinic Discount</span>
                <span className="font-mono">-₹300</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated GST (18%)</span>
                <span className="font-mono text-slate-800">
                  ₹{estimatedGst.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>Final Order Amount</span>
                <span className="font-mono text-base text-teal-800">
                  ₹{finalOrderAmount.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              onClick={handleProceedToCheckout}
              className="w-full py-2.5 px-4 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Secure Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-3 text-[11px] text-slate-500 pt-1">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-700" /> UPI QR
              </span>
              <span>•</span>
              <span>Razorpay Gateway</span>
              <span>•</span>
              <span>Cash on Delivery</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
