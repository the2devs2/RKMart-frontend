import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { selectCategories } from '../store/productsSlice';
import { categoryPath } from '../utils/catalog';

const TINTS = ['bg-rkgreen-50', 'bg-rkmart-50', 'bg-amber-50', 'bg-sky-50', 'bg-orange-50', 'bg-emerald-50'];

const CategoryGrid = () => {
  const navigate = useNavigate();
  const CATEGORIES = useSelector(selectCategories);

  if (CATEGORIES.length === 0) return null;

  return (
    <section id="categories-section" className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-rkgreen-700 uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5 text-rkgreen-600" />
            <span>Curated Collections</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Browse Categories
          </h2>
          <span className="leaf-rule mt-1.5" />
        </div>

        <button
          type="button"
          onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-rkmart-700 hover:text-rkmart-800 hover:underline"
        >
          <span>Shop All Products</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-4">
        {CATEGORIES.map((cat, idx) => {
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate(categoryPath(cat))}
              className="group flex flex-col items-center text-center p-2.5 sm:p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden bg-white border-gray-100 hover:border-rkmart-200 hover:shadow-card hover:-translate-y-1"
            >
              {/* Category Graphic Container */}
              <div className={`w-14 h-14 sm:w-20 sm:h-20 rounded-2xl ${TINTS[idx % TINTS.length]} flex items-center justify-center p-2 mb-3 group-hover:scale-105 transition-transform duration-300`}>
                <img
                  src={cat.icon}
                  alt={cat.name}
                  className="w-full h-full object-contain filter drop-shadow-sm"
                  loading="lazy"
                />
              </div>

              {/* Title & Item count */}
              <h3 className="text-[11px] sm:text-sm font-bold text-gray-800 group-hover:text-rkmart-700 transition-colors line-clamp-2">
                {cat.name}
              </h3>
              <span className="hidden sm:block text-[11px] text-gray-400 font-medium mt-1">
                {cat.itemCount}
              </span>

            </button>
          );
        })}
      </div>
    </section>
  );
};

export default CategoryGrid;
