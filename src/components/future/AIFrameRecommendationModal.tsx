import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, CheckCircle2, Eye } from 'lucide-react';
import { FrameShape } from '../../types';

export const AIFrameRecommendationModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    products,
    setSelectedProduct
  } = useApp();

  const [faceShape, setFaceShape] = useState<'Oval' | 'Round' | 'Square' | 'Heart' | 'Diamond'>('Round');
  const [screenHours, setScreenHours] = useState<'low' | 'moderate' | 'high'>('high');
  const [framePreference, setFramePreference] = useState<'lightweight' | 'bold' | 'classic'>('lightweight');

  if (activeModal !== 'ai-frame-finder') return null;

  let recommendedShape: FrameShape = 'Rectangular';
  let advice = '';

  if (faceShape === 'Round') {
    recommendedShape = 'Rectangular';
    advice = 'Rectangular and angular frames create visual contrast, balancing softer facial contours and providing structure.';
  } else if (faceShape === 'Square') {
    recommendedShape = 'Round';
    advice = 'Curved circular and oval silhouettes soften strong jawlines and bring balance to prominent cheekbones.';
  } else if (faceShape === 'Oval') {
    recommendedShape = 'Wayfarer';
    advice = 'Oval face proportions suit most silhouettes. Classic wayfarers or medium geometric shapes maintain natural balance.';
  } else if (faceShape === 'Heart') {
    recommendedShape = 'Cat-Eye';
    advice = 'Cat-eye or slightly flared frames balance a wider forehead with a narrower chin line.';
  } else {
    recommendedShape = 'Aviator';
    advice = 'Aviators or rimless frames complement distinctive cheekbones and soften narrower temples.';
  }

  const matchingProducts = products.filter(
    p => p.frameShape === recommendedShape || (faceShape === 'Oval' && p.frameShape === 'Rectangular')
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 relative">
          <button
            onClick={() => setActiveModal(null)}
            className="absolute top-4 right-4 p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
            aria-label="Close frame recommendation"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Eye className="w-3.5 h-3.5 text-teal-700" />
            <span className="font-medium text-teal-800">Optical Fitting Guide</span>
          </div>

          <h3 className="text-lg font-bold text-slate-900">Frame Shape Recommendation</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Find optical eyewear matching your facial proportions and daily screen usage.
          </p>
        </div>

        <div className="p-6 space-y-6">
          {/* Question 1: Face Shape */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              1. Face Shape
            </label>
            <div className="grid grid-cols-5 gap-2">
              {(['Round', 'Square', 'Oval', 'Heart', 'Diamond'] as const).map(shape => (
                <button
                  key={shape}
                  type="button"
                  onClick={() => setFaceShape(shape)}
                  className={`py-2.5 px-2 rounded-md border text-center transition cursor-pointer text-xs font-medium ${
                    faceShape === shape
                      ? 'bg-teal-50 border-teal-700 text-teal-900 font-semibold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {shape}
                </button>
              ))}
            </div>
          </div>

          {/* Question 2 & 3 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                2. Average Daily Screen Time
              </label>
              <div className="space-y-1.5 text-xs">
                {[
                  { id: 'low', label: 'Under 4 Hours (Casual)' },
                  { id: 'moderate', label: '4 - 8 Hours (Office Work)' },
                  { id: 'high', label: '8+ Hours (Developer/Power User)' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScreenHours(opt.id as any)}
                    className={`w-full p-2.5 rounded-md border text-left transition cursor-pointer flex items-center justify-between ${
                      screenHours === opt.id
                        ? 'border-teal-700 bg-teal-50/70 font-semibold text-teal-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {screenHours === opt.id && <CheckCircle2 className="w-4 h-4 text-teal-700" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                3. Frame Feel Preference
              </label>
              <div className="space-y-1.5 text-xs">
                {[
                  { id: 'lightweight', label: 'Featherlight Titanium (Sub-10g)' },
                  { id: 'bold', label: 'Bold Italian Bio-Acetate' },
                  { id: 'classic', label: 'Vintage Wire Rims' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFramePreference(opt.id as any)}
                    className={`w-full p-2.5 rounded-md border text-left transition cursor-pointer flex items-center justify-between ${
                      framePreference === opt.id
                        ? 'border-teal-700 bg-teal-50/70 font-semibold text-teal-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {framePreference === opt.id && <CheckCircle2 className="w-4 h-4 text-teal-700" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recommendation Output */}
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Recommended Frame Style:
              </span>
              <span className="px-2.5 py-0.5 rounded bg-teal-700 text-white font-semibold text-xs">
                {recommendedShape} Frames
              </span>
              {screenHours === 'high' && (
                <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-medium text-[11px]">
                  + Blue-Cut 420nm Lens
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{advice}</p>
          </div>

          {/* Top Matching Products */}
          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              Matching Frames in EyeClinic Inventory:
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {matchingProducts.slice(0, 3).map(p => (
                <div
                  key={p.id}
                  onClick={() => {
                    setSelectedProduct(p);
                    setActiveModal('product-detail');
                  }}
                  className="p-2.5 rounded-lg border border-slate-200 hover:border-teal-600 bg-white transition cursor-pointer group"
                >
                  <img src={p.image} alt={p.name} className="w-full h-20 object-cover rounded-md mb-2" />
                  <span className="text-[11px] font-semibold text-teal-700 block">{p.brand}</span>
                  <h5 className="text-xs font-bold text-slate-900 truncate">{p.name}</h5>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                    <span className="text-xs font-bold font-mono text-slate-900">₹{p.price.toLocaleString()}</span>
                    <span className="text-[11px] text-teal-700 font-semibold">View</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={() => setActiveModal(null)}
            className="px-4 py-2 rounded-md bg-teal-700 text-white font-semibold text-xs hover:bg-teal-800 transition cursor-pointer"
          >
            Close Recommendations
          </button>
        </div>
      </div>
    </div>
  );
};
