import React, { useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, SlidersHorizontal, PackageSearch } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import {
  selectAllProducts,
  selectCategories,
  selectCatalogStatus,
  selectSortBy,
  setSortBy,
  sortProducts,
} from '../store/productsSlice';

export default function CategoryPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const id = (String(slug).match(/^\d+/) || [])[0];
  const categories = useSelector(selectCategories);
  const allProducts = useSelector(selectAllProducts);
  const status = useSelector(selectCatalogStatus);
  const sortBy = useSelector(selectSortBy);

  const category = categories.find((c) => c.slug === id);
  const products = useMemo(
    () => sortProducts(allProducts.filter((p) => p.categoryId === id), sortBy),
    [allProducts, id, sortBy]
  );

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  const loading = status === 'idle';
  const notFound = !loading && !category;

  return (
    <section className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-rkmart-700 hover:underline mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      {notFound ? (
        <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-gray-200">
          <div className="w-16 h-16 rounded-full bg-rkmart-50 text-rkmart-700 flex items-center justify-center mx-auto mb-4">
            <PackageSearch className="w-8 h-8" />
          </div>
          <h1 className="text-lg font-bold text-gray-900 mb-1">Category not found</h1>
          <p className="text-sm text-gray-500 mb-5">This category may have been removed.</p>
          <Link to="/" className="bg-rkmart-700 text-white hover:bg-rkmart-800 text-xs font-bold px-5 py-2.5 rounded-xl shadow-md">
            Browse all products
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              {category?.icon && (
                <img src={category.icon} alt="" className="w-12 h-12 rounded-2xl bg-gray-50 object-contain p-1.5" />
              )}
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2 flex-wrap">
                <span>{category?.name || 'Loading…'}</span>
                {!loading && (
                  <span className="text-xs font-bold text-rkmart-700 bg-rkmart-50 px-2.5 py-1 rounded-full border border-rkmart-100">
                    {products.length} {products.length === 1 ? 'Product' : 'Products'}
                  </span>
                )}
              </h1>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm self-start md:self-auto">
              <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
              <span className="hidden sm:inline">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => dispatch(setSortBy(e.target.value))}
                className="bg-transparent text-xs font-bold text-gray-900 focus:outline-none cursor-pointer"
              >
                <option value="popular">Bestsellers & Featured</option>
                <option value="discount">Highest Discount</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-6 animate-pulse">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-100 h-72" />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-gray-200">
              <h2 className="text-lg font-bold text-gray-900 mb-1">No products here yet</h2>
              <p className="text-sm text-gray-500">Check back soon, or explore other categories.</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
