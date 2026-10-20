import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { SlidersHorizontal, SearchX, Loader2, Sparkles } from 'lucide-react';
import { 
  selectFilteredProducts, 
  selectSelectedCategory, 
  selectSearchQuery, 
  selectSortBy, 
  setSelectedCategory, 
  setSearchQuery, 
  setSortBy 
} from '../store/productsSlice';
import { CATEGORIES } from '../data/mockData';
import ProductCard from './ProductCard';
import { useSearchProductsQuery } from '../store/api/productApi';

const ProductCatalog = () => {
  const dispatch = useDispatch();
  const localFilteredProducts = useSelector(selectFilteredProducts);
  const selectedCategory = useSelector(selectSelectedCategory);
  const searchQuery = useSelector(selectSearchQuery);
  const sortBy = useSelector(selectSortBy);

  // Search API integration via RTK Query
  const { 
    data: apiSearchResults = [], 
    isFetching: isSearching, 
    isSuccess: isApiSuccess 
  } = useSearchProductsQuery(
    { 
      q: searchQuery, 
      categoryId: selectedCategory !== 'all' ? selectedCategory : undefined, 
      sort: sortBy 
    },
    { skip: !searchQuery }
  );

  // When searching, prefer API search results if returned; otherwise gracefully fallback to local products
  const products = searchQuery
    ? (isApiSuccess && apiSearchResults.length > 0 ? apiSearchResults : localFilteredProducts)
    : localFilteredProducts;

  const isLiveApiResults = searchQuery && isApiSuccess && apiSearchResults.length > 0;

  const activeCategoryObj = CATEGORIES.find(c => c.slug === selectedCategory);
  const categoryTitle = selectedCategory === 'all' ? 'All Groceries & Essentials' : activeCategoryObj?.name || selectedCategory;

  return (
    <section id="products-section" className="max-w-7xl mx-auto px-4 py-8">
      {/* Catalog Top Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2 flex-wrap">
            <span>{categoryTitle}</span>
            <span className="text-xs font-bold text-rkmart-700 bg-rkmart-50 px-2.5 py-1 rounded-full border border-rkmart-100 flex items-center gap-1">
              {isSearching ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin text-rkmart-600" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  {isLiveApiResults && <Sparkles className="w-3 h-3 text-amber-500" />}
                  <span>{products.length} Products</span>
                </>
              )}
            </span>
            {isLiveApiResults && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                Live Store Results
              </span>
            )}
          </h2>
          {searchQuery && (
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Showing search results for "<span className="font-semibold text-gray-800">{searchQuery}</span>"
              <button 
                type="button" 
                onClick={() => dispatch(setSearchQuery(''))}
                className="text-rkmart-700 font-bold ml-2 underline"
              >
                Clear
              </button>
            </p>
          )}
        </div>

        {/* Sort & Filter Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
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
      </div>

      {/* Quick Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
        <button
          type="button"
          onClick={() => dispatch(setSelectedCategory('all'))}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'bg-rkmart-700 text-white shadow-md'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          All Items
        </button>
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => dispatch(setSelectedCategory(cat.slug))}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                isSelected
                  ? 'bg-rkmart-700 text-white shadow-md'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <img src={cat.icon} alt="" className="w-4 h-4 object-contain rounded-full" />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Products Grid */}
      {isSearching ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 h-72 flex flex-col justify-between">
              <div className="w-full h-36 bg-gray-100 rounded-xl mb-3" />
              <div className="space-y-2">
                <div className="h-4 bg-gray-100 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
              <div className="h-8 bg-gray-100 rounded-xl mt-3" />
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-gray-200">
          <div className="w-16 h-16 rounded-full bg-rkmart-50 text-rkmart-700 flex items-center justify-center mx-auto mb-4">
            <SearchX className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            No products found
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto mb-5">
            We couldn't find matches in this category or search query. Try exploring other categories or clearing your search.
          </p>
          <button
            type="button"
            onClick={() => {
              dispatch(setSelectedCategory('all'));
              dispatch(setSearchQuery(''));
            }}
            className="bg-rkmart-700 text-white hover:bg-rkmart-800 text-xs font-bold px-5 py-2.5 rounded-xl shadow-md transition-all"
          >
            Show All Products
          </button>
        </div>
      )}
    </section>
  );
};

export default ProductCatalog;
