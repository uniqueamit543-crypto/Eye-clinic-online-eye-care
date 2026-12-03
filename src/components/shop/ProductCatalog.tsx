import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SafeImage } from '../common/SafeImage';
import { Search, Heart, ShoppingBag, Camera, SlidersHorizontal } from 'lucide-react';
import { Product } from '../../types';

export const ProductCatalog: React.FC = () => {
  const {
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    setSelectedProduct,
    setActiveModal
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedShape, setSelectedShape] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-low' | 'price-high' | 'rating'>('popular');

  const categories = ['All', 'Men', 'Women', 'Kids', 'Unisex', 'Sunglasses'];
  const shapes = ['All', 'Rectangular', 'Round', 'Aviator', 'Wayfarer', 'Cat-Eye', 'Geometric'];

  const filteredProducts = products
    .filter(product => {
      const matchesCategory =
        selectedCategory === 'All' ||
        product.category === selectedCategory ||
        (selectedCategory === 'Unisex' && product.gender === 'Unisex');
      const matchesShape = selectedShape === 'All' || product.frameShape === selectedShape;
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.frameMaterial.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPrice = product.price <= maxPrice;
      const matchesStock = !onlyInStock || product.inStock;

      return matchesCategory && matchesShape && matchesSearch && matchesPrice && matchesStock;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.reviewCount || 0) - (a.reviewCount || 0);
    });

  const handleOpenDetail = (product: Product) => {
    setSelectedProduct(product);
    setActiveModal('product-detail');
  };

  const handleOpenTryOn = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedProduct(product);
    setActiveModal('virtual-tryon');
  };

  const handleQuickAdd = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({
      product,
      quantity: 1,
      lensType: 'standard-anti-glare',
      lensPrice: 600,
      prescriptionType: 'doctor-issued'
    });
  };

  return (
    <div className="space-y-6">
      {/* Store Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Optical Eyewear Store</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Prescription-ready frames crafted from titanium and bio-acetate · Free lens glazing options
          </p>
        </div>

        <button
          onClick={() => setActiveModal('ai-frame-finder')}
          className="px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
          <span>Face-Shape Frame Guide</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Category Segmented Controls */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 min-h-[36px] rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search brand, model, or material..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 min-h-[38px] text-xs rounded-md border border-slate-300 focus:border-teal-700 outline-hidden bg-white"
            />
          </div>
        </div>

        {/* Secondary Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 font-medium mr-1">Shape:</span>
            {shapes.map(s => (
              <button
                key={s}
                onClick={() => setSelectedShape(s)}
                className={`px-2.5 py-1 rounded text-xs transition-colors cursor-pointer ${
                  selectedShape === s
                    ? 'bg-slate-900 text-white font-medium'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-mono tabular-nums">
                Max ₹{maxPrice.toLocaleString()}
              </span>
              <input
                type="range"
                min={1500}
                max={10000}
                step={500}
                value={maxPrice}
                onChange={e => setMaxPrice(Number(e.target.value))}
                className="w-24 accent-teal-700 cursor-pointer"
              />
            </div>

            <label className="flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={e => setOnlyInStock(e.target.checked)}
                className="rounded text-teal-700 focus:ring-teal-700"
              />
              <span className="text-slate-700 font-medium">In stock</span>
            </label>

            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="px-2.5 py-1 rounded-md border border-slate-300 bg-white text-slate-700 outline-hidden text-xs font-medium"
            >
              <option value="popular">Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <p className="text-sm font-medium text-slate-700">No frames match your active filters.</p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSelectedShape('All');
              setSearchQuery('');
              setMaxPrice(10000);
              setOnlyInStock(false);
            }}
            className="mt-3 px-4 py-2 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredProducts.map(product => {
            const isWishlisted = wishlist.includes(product.id);
            const discountPercent = Math.round(
              ((product.originalPrice - product.price) / product.originalPrice) * 100
            );

            return (
              <div
                key={product.id}
                onClick={() => handleOpenDetail(product)}
                className="group bg-white rounded-lg border border-slate-200 hover:border-slate-300 overflow-hidden transition-colors flex flex-col cursor-pointer"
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

                  <button
                    type="button"
                    onClick={e => handleOpenTryOn(product, e)}
                    className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-slate-900/85 hover:bg-slate-900 text-white text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Camera className="w-3 h-3" />
                    <span>Try On</span>
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{product.brand}</span>
                      <span className="font-mono tabular-nums">★ {product.rating}</span>
                    </div>

                    <h3 className="font-semibold text-slate-900 text-sm mt-1 line-clamp-1">
                      {product.name}
                    </h3>

                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                      {product.frameShape} · {product.frameMaterial}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
                          ₹{product.price.toLocaleString()}
                        </span>
                        <span className="text-xs text-slate-400 line-through font-mono tabular-nums">
                          ₹{product.originalPrice.toLocaleString()}
                        </span>
                      </div>
                      <span className="text-[11px] text-emerald-700 font-medium">
                        {discountPercent}% off
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={e => handleQuickAdd(product, e)}
                      className="p-2 rounded-md border border-slate-200 hover:border-teal-700 hover:bg-teal-700 text-slate-700 hover:text-white transition-colors cursor-pointer"
                      title="Add to Cart"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
