import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Sparkles, ArrowRight } from 'lucide-react';
import { selectSelectedCategory, setSelectedCategory, selectCategories } from '../store/productsSlice';

const CategoryGrid = () => {
  const dispatch = useDispatch();
  const selectedCategory = useSelector(selectSelectedCategory);
  const CATEGORIES = useSelector(selectCategories);

  if (CATEGORIES.length === 0) return null;

  const handleSelect = (slug) => {
    dispatch(setSelectedCategory(slug));
    const elem = document.getElementById('products-section');
    if (elem) elem.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-rkmart-700 uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5 text-rkaccent" />
            <span>Curated Collections</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Browse Categories
          </h2>
        </div>

        <button
          type="button"
          onClick={() => handleSelect('all')}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-rkmart-700 hover:text-rkmart-800 hover:underline"
        >
          <span>View All Products</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-4">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelect(cat.slug)}
              className={`group flex flex-col items-center text-center p-2.5 sm:p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
                isSelected
                  ? 'bg-rkmart-50/70 border-rkmart-500 shadow-md ring-2 ring-rkmart-500/20'
                  : 'bg-white border-gray-100 hover:border-rkmart-200 hover:shadow-card hover:-translate-y-1'
              }`}
            >
              {/* Category Graphic Container */}
              <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-gray-50 flex items-center justify-center p-2 mb-3 group-hover:scale-105 transition-transform duration-300">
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

              {/* Active Dot Indicator */}
              {isSelected && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rkmart-700" />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default CategoryGrid;
