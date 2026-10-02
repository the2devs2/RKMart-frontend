import React from 'react';
import { useDispatch } from 'react-redux';
import { ArrowRight, Sparkles } from 'lucide-react';
import ProductCard from './ProductCard';
import { setSelectedCategory } from '../store/productsSlice';

const DealSection = ({ 
  title, 
  subtitle, 
  badge, 
  badgeColor = "bg-rose-100 text-rose-700",
  categoryFilter,
  products = [] 
}) => {
  const dispatch = useDispatch();

  const handleViewAll = () => {
    if (categoryFilter) {
      dispatch(setSelectedCategory(categoryFilter));
    }
    const elem = document.getElementById('products-section');
    if (elem) elem.scrollIntoView({ behavior: 'smooth' });
  };

  if (!products || products.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      {/* Section Header */}
      <div className="flex items-end justify-between mb-5">
        <div>
          {badge && (
            <div className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1.5 ${badgeColor}`}>
              <Sparkles className="w-3 h-3" />
              <span>{badge}</span>
            </div>
          )}
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
              {subtitle}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleViewAll}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-rkmart-700 hover:text-rkmart-800 hover:underline"
        >
          <span>See All</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Product cards row/grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default DealSection;
