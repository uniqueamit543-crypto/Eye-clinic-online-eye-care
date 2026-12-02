import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Camera, ShoppingBag } from 'lucide-react';

export const VirtualTryOnModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    selectedProduct,
    products,
    setSelectedProduct,
    addToCart
  } = useApp();

  const [selectedModel, setSelectedModel] = useState<number>(0);
  const [lensTint, setLensTint] = useState<'Clear' | 'Blue-Block' | 'Transition Grey'>('Blue-Block');

  const models = [
    {
      id: 0,
      name: 'Aditya (Male, Oval Face)',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 1,
      name: 'Priya (Female, Heart Face)',
      image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=80'
    },
    {
      id: 2,
      name: 'Rohan (Male, Square Face)',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80'
    }
  ];

  if (activeModal !== 'virtual-tryon' || !selectedProduct) return null;

  const currentModel = models[selectedModel];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 relative">
          <button
            onClick={() => setActiveModal(null)}
            className="absolute top-4 right-4 p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
            aria-label="Close frame preview"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Camera className="w-3.5 h-3.5 text-teal-700" />
            <span className="font-medium text-teal-800">Virtual Try-On Preview</span>
          </div>

          <h3 className="text-lg font-bold text-slate-900">{selectedProduct.name}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Preview frame geometry, bridge fitment, and lens coatings on face profiles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Preview Area */}
          <div className="relative aspect-square sm:aspect-auto bg-slate-100 flex items-center justify-center overflow-hidden border-b md:border-b-0 md:border-r border-slate-200">
            <img
              src={currentModel.image}
              alt="Face Model"
              className="w-full h-full object-cover"
            />

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative w-56 transform -translate-y-6 transition-all duration-300">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full mix-blend-multiply contrast-125"
                  style={{
                    filter: lensTint === 'Blue-Block' ? 'hue-rotate(180deg)' : 'none'
                  }}
                />
              </div>
            </div>

            <div className="absolute bottom-3 left-3 right-3 bg-white/95 border border-slate-200 px-3 py-2 rounded-md text-slate-900 text-xs flex items-center justify-between">
              <span className="font-medium">{currentModel.name}</span>
              <span className="text-[11px] text-slate-500 font-mono">PD: 63mm</span>
            </div>
          </div>

          {/* Controls & Options */}
          <div className="p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Select Face Model */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  1. Switch Face Profile
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {models.map(m => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedModel(m.id)}
                      className={`p-2 rounded-md border text-xs text-center transition cursor-pointer ${
                        selectedModel === m.id
                          ? 'border-teal-700 bg-teal-50 text-teal-900 font-semibold'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {m.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lens Coating Simulation */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  2. Lens Coating Preview
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Clear', 'Blue-Block', 'Transition Grey'] as const).map(tint => (
                    <button
                      key={tint}
                      onClick={() => setLensTint(tint)}
                      className={`py-2 px-2 rounded-md border text-[11px] text-center font-medium transition cursor-pointer ${
                        lensTint === tint
                          ? 'bg-teal-700 text-white border-teal-700 font-semibold'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {tint}
                    </button>
                  ))}
                </div>
              </div>

              {/* Try Other Frames from Catalogue */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  3. Swap with Other Frames
                </label>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {products.slice(0, 5).map(p => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedProduct(p)}
                      className={`shrink-0 w-16 p-1 rounded-md border transition cursor-pointer ${
                        selectedProduct.id === p.id
                          ? 'border-teal-700 bg-teal-50/40'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <img src={p.image} alt={p.name} className="w-full h-10 object-cover rounded" />
                      <span className="text-[10px] font-medium text-slate-700 block truncate mt-1">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer with Price & CTA */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 block">{selectedProduct.name}</span>
                <span className="text-lg font-bold font-mono text-slate-900">
                  ₹{selectedProduct.price.toLocaleString()}
                </span>
              </div>

              <button
                onClick={() => {
                  addToCart({
                    product: selectedProduct,
                    quantity: 1,
                    lensType: 'blue-cut-digital',
                    lensPrice: 1200,
                    prescriptionType: 'doctor-issued'
                  });
                  setActiveModal('cart-drawer');
                }}
                className="px-4 py-2 rounded-md bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Buy This Frame</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
