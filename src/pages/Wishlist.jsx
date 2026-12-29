import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ArrowLeft, Trash2 } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { selectWishlistProducts, selectCatalogStatus, clearWishlist } from '../store/productsSlice';
import { showToast } from '../store/uiSlice';

export default function Wishlist() {
  const dispatch = useDispatch();
  const products = useSelector(selectWishlistProducts);
  const status = useSelector(selectCatalogStatus);
  const loading = status === 'idle';

  const handleClear = () => {
    if (!window.confirm('Remove all items from your wishlist?')) return;
    dispatch(clearWishlist());
    dispatch(showToast({ message: 'Wishlist cleared', type: 'info' }));
  };

  return (
    <section className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-rkmart-700 hover:underline mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-gray-100">
        <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2.5 flex-wrap">
          <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
          <span>My Wishlist</span>
          {!loading && (
            <span className="text-xs font-bold text-rkmart-700 bg-rkmart-50 px-2.5 py-1 rounded-full border border-rkmart-100">
              {products.length} {products.length === 1 ? 'Item' : 'Items'}
            </span>
          )}
        </h1>
        {products.length > 0 && (
          <button type="button" onClick={handleClear} className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-100 rounded-xl px-3 py-2">
            <Trash2 className="w-3.5 h-3.5" /> Clear all
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-6 animate-pulse">
          {[1, 2, 3, 4].map((i) => <div key={i} className="bg-white rounded-2xl border border-gray-100 h-72" />)}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-6">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-gray-200">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-1">Your wishlist is empty</h2>
          <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto mb-5">
            Tap the heart on any product to save it here and find it again quickly.
          </p>
          <Link to="/" className="inline-block bg-rkmart-700 text-white hover:bg-rkmart-800 text-xs font-bold px-5 py-2.5 rounded-xl shadow-md">
            Start shopping
          </Link>
        </div>
      )}
    </section>
  );
}
