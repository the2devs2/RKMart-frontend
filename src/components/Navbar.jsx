import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Search, 
  ShoppingCart, 
  MapPin, 
  User, 
  Heart, 
  ChevronDown, 
  PhoneCall, 
  Zap, 
  Clock, 
  X,
  Menu,
  Sparkles,
  Loader2,
  ArrowRight,
  Package,
  LayoutDashboard
} from 'lucide-react';
import { categoryPath, goToSection } from '../utils/catalog';
import { 
  selectCartTotalCount, 
  selectCartSubtotal 
} from '../store/cartSlice';
import { 
  selectSearchQuery, 
  selectWishlistProducts, 
  selectCategories,
  selectAllProducts,
  setSearchQuery 
} from '../store/productsSlice';
import { 
  selectActiveAddress, 
  selectCurrentUser, 
  selectIsAuthenticated 
} from '../store/userSlice';
import { 
  openCart, 
  openLocationModal, 
  openLoginModal,
  openQuickView
} from '../store/uiSlice';
import { STORE_INFO } from '../data/mockData';
import { mapProduct, DELIVERY_MINUTES } from '../utils/catalog';
import { useSearchProductsQuery } from '../store/api/productApi';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const CATEGORIES = useSelector(selectCategories);
  const allProducts = useSelector(selectAllProducts);
  const cartCount = useSelector(selectCartTotalCount);
  const cartSubtotal = useSelector(selectCartSubtotal);
  const activeAddress = useSelector(selectActiveAddress);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);
  const wishlist = useSelector(selectWishlistProducts);
  const { pathname } = useLocation();
  const activeCategoryId = (pathname.match(/^\/category\/(\d+)/) || [])[1];
  const searchQuery = useSelector(selectSearchQuery);

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  // Close the "More Categories" menu on an outside click, Escape, or when the page changes.
  useEffect(() => {
    if (!moreOpen) return undefined;
    const onDown = (e) => { if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setMoreOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [moreOpen]);
  useEffect(() => { setMoreOpen(false); }, [pathname]);
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce search query for live API suggestions dropdown
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Query live search results from backend API
  const { data: rawLiveResults = [], isFetching: isSearching } = useSearchProductsQuery(
    { q: debouncedQuery, limit: 6 },
    { skip: debouncedQuery.length < 2 }
  );
  const liveResults = useMemo(() => rawLiveResults.map(mapProduct), [rawLiveResults]);

  // Suggestions come from the real catalog (featured items first), never hard-coded names.
  const searchSuggestions = [...allProducts].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured)).slice(0, 7).map((p) => p.name);

  const handleSearchChange = (e) => {
    dispatch(setSearchQuery(e.target.value));
  };

  const handleClearSearch = () => {
    dispatch(setSearchQuery(''));
  };

  const handleCategoryClick = (cat) => {
    if (cat === 'all') {
      goToSection(navigate, 'products-section');
      return;
    }
    navigate(categoryPath(cat));
    window.scrollTo({ top: 0 });
  };

  const handleSubmitSearch = (e) => {
    if (e) e.preventDefault();
    setIsSearchFocused(false);
    goToSection(navigate, 'products-section');
  };

  const handleSelectProduct = (product) => {
    setIsSearchFocused(false);
    dispatch(openQuickView(product));
  };

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md shadow-sm border-b border-rkgreen-100/70">
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-rkgreen-900 via-rkgreen-700 to-rkgreen-900 text-white text-[11px] sm:text-xs py-1.5 px-3 sm:px-4 font-medium">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide animate-pulse-subtle">
              <Zap className="w-3 h-3 text-amber-300 fill-amber-300" />
              SUPERFAST
            </span>
            <span className="hidden sm:inline">Delivery within {DELIVERY_MINUTES} minutes of approval</span>
            <span className="sm:hidden italic font-semibold tracking-tight">{STORE_INFO.tagline}</span>
          </div>

          <div className="hidden md:flex items-center gap-6 text-xs text-white/90">
            <div className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer" onClick={() => dispatch(openLocationModal())}>
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>Express Store Open (9 AM - 9 PM)</span>
            </div>
            <a href={`tel:${STORE_INFO.phoneRaw}`} className="flex items-center gap-1.5 hover:text-white transition-colors">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Support: {STORE_INFO.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-x-3 gap-y-2.5">
        {/* Mobile menu toggle & Brand Logo */}
        <div className="flex items-center gap-3">
          <button 
            type="button"
            className="md:hidden p-1.5 text-gray-700 hover:text-rkmart-700 hover:bg-gray-100 rounded-lg"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          <Link
            to="/"
            aria-label="RK Mart - go to the home page"
            onClick={() => {
              // Back to a clean home page: no leftover search, menu closed, scrolled to the top.
              dispatch(setSearchQuery(''));
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 group"
          >
            <div className="max-[359px]:hidden w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-rkmart-50 p-1 flex items-center justify-center border border-rkmart-100 shadow-sm group-hover:scale-105 transition-transform duration-200">
              <img 
                src={STORE_INFO.logo} 
                alt="RK Mart" 
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="font-display text-xl sm:text-2xl font-black tracking-tight text-rkmart-700 leading-none">
                  RK<span className="text-rkaccent">MART</span>
                </span>
                <span className="max-[359px]:hidden text-[10px] font-bold uppercase tracking-wider bg-rkaccent text-white px-1.5 py-0.5 rounded">
                  SMART
                </span>
              </div>
              <span className="hidden lg:block text-[11px] text-rkgreen-700 font-semibold italic tracking-tight">
                {STORE_INFO.tagline}
              </span>
            </div>
          </Link>
        </div>

        {/* Delivery Location Trigger */}
        <button
          type="button"
          onClick={() => dispatch(openLocationModal())}
          className="hidden lg:flex items-center gap-2 py-1.5 px-3 rounded-xl border border-gray-200 hover:border-rkmart-300 hover:bg-rkmart-50/50 transition-all text-left group"
        >
          <div className="w-8 h-8 rounded-lg bg-rkmart-100 text-rkmart-700 flex items-center justify-center group-hover:bg-rkmart-700 group-hover:text-white transition-colors">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1 text-[11px] font-bold text-rkmart-700 uppercase tracking-wider">
              <span>Delivery in {DELIVERY_MINUTES} Mins</span>
              <ChevronDown className="w-3 h-3 text-gray-400 group-hover:translate-y-0.5 transition-transform" />
            </div>
            <span className="text-xs text-gray-700 font-medium truncate max-w-[140px]">
              {activeAddress.street ? `${activeAddress.type} - ${activeAddress.street.split(',')[0]}` : 'Select Location'}
            </span>
          </div>
        </button>

        {/* Live Search Bar */}
        <div className="order-last md:order-none basis-full md:basis-0 md:flex-1 md:max-w-xl relative">
          <form onSubmit={handleSubmitSearch} className="relative">
            <div className={`relative flex items-center rounded-2xl bg-gray-100/90 border transition-all duration-200 ${
              isSearchFocused ? 'border-rkmart-600 bg-white ring-4 ring-rkmart-100' : 'border-transparent hover:bg-gray-100'
            }`}>
              {isSearching ? (
                <Loader2 className="w-5 h-5 text-rkmart-600 ml-3.5 flex-shrink-0 animate-spin" />
              ) : (
                <Search className="w-5 h-5 text-gray-400 ml-3.5 flex-shrink-0" />
              )}
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 250)}
                placeholder="Search atta, dal, oil, butter, shampoo, snacks..."
                className="w-full py-2.5 px-3 bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
              />
              {searchQuery && (
                <button 
                  type="button"
                  onClick={handleClearSearch}
                  className="p-1.5 mr-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>

          {/* Quick Search Suggestions Popover (when search input is empty) */}
          {isSearchFocused && !searchQuery && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-3 z-50 animate-fade-in">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Trending Searches in RK Mart</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {searchSuggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onMouseDown={() => {
                      dispatch(setSearchQuery(item));
                      goToSection(navigate, 'products-section');
                    }}
                    className="text-xs bg-gray-50 hover:bg-rkmart-50 hover:text-rkmart-700 text-gray-700 font-medium py-1.5 px-3 rounded-full border border-gray-100 transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live Search Results Dropdown (when query has 2+ characters) */}
          {isSearchFocused && debouncedQuery.length >= 2 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-fade-in">
              <div className="p-3 bg-gray-50/80 border-b border-gray-100 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-600 flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-rkmart-600" />
                  <span>Search results for "{debouncedQuery}"</span>
                </span>
                {liveResults.length > 0 && (
                  <span className="text-[11px] font-bold text-rkmart-700 bg-rkmart-100 px-2 py-0.5 rounded-full">
                    {liveResults.length} found
                  </span>
                )}
              </div>

              {isSearching ? (
                <div className="py-8 flex flex-col items-center justify-center gap-2 text-gray-400">
                  <Loader2 className="w-6 h-6 animate-spin text-rkmart-600" />
                  <span className="text-xs font-medium">Searching RK Mart catalog...</span>
                </div>
              ) : liveResults.length > 0 ? (
                <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
                  {liveResults.map((product) => (
                    <div
                      key={product.id}
                      onMouseDown={() => handleSelectProduct(product)}
                      className="p-2.5 sm:p-3 hover:bg-rkmart-50/60 cursor-pointer flex items-center gap-3 transition-colors group"
                    >
                      <div className="w-11 h-11 rounded-lg bg-gray-50 p-1 border border-gray-100 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                        <img
                          src={product.image || 'https://via.placeholder.com/80?text=Product'}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-gray-800 truncate group-hover:text-rkmart-700 transition-colors">
                          {product.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-gray-500 font-medium bg-gray-100 px-1.5 py-0.5 rounded">
                            {product.category || product.category_name || 'Groceries'}
                          </span>
                          {product.weight && (
                            <span className="text-[10px] text-gray-400 font-medium">
                              {product.weight}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="text-xs sm:text-sm font-black text-gray-900 block">
                          ₹{product.price || product.min_price || 0}
                        </span>
                        <span className="text-[10px] text-rkmart-700 font-bold group-hover:underline">
                          View Details
                        </span>
                      </div>
                    </div>
                  ))}

                  <div className="p-2.5 bg-gray-50/50 text-center border-t border-gray-100">
                    <button
                      type="button"
                      onMouseDown={handleSubmitSearch}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-rkmart-700 hover:text-rkmart-800 transition-colors"
                    >
                      <span>View all results in catalog</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-6 px-4 text-center">
                  <p className="text-xs text-gray-500">
                    No instant matches for "{debouncedQuery}".
                  </p>
                  <button
                    type="button"
                    onMouseDown={handleSubmitSearch}
                    className="mt-2 text-xs font-bold text-rkmart-700 underline"
                  >
                    Search catalog anyway
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Action Icons: Wishlist, Profile, Cart */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Wishlist */}
          <button
            type="button"
            onClick={() => navigate('/wishlist')}
            className="hidden sm:flex relative p-2 text-gray-600 hover:text-rkmart-700 hover:bg-rkmart-50 rounded-xl transition-all"
            title="Wishlist"
            aria-label="Wishlist"
          >
            <Heart className="w-6 h-6" />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rkmart-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </button>

          {isAuthenticated && currentUser.role === 'admin' && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="hidden sm:flex items-center gap-1.5 py-2 px-3 text-xs font-bold text-white bg-gray-900 hover:bg-black rounded-xl"
            >
              <LayoutDashboard className="w-4 h-4" /> Admin
            </button>
          )}
          {isAuthenticated && currentUser.role !== 'admin' && (
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="hidden sm:flex items-center gap-1.5 py-2 px-3 text-xs font-bold text-gray-700 hover:text-rkmart-700 hover:bg-rkmart-50 rounded-xl"
            >
              <Package className="w-4 h-4" /> My Orders
            </button>
          )}

          {/* User Account / Login */}
          <button
            type="button"
            onClick={() => dispatch(openLoginModal())}
            className="flex items-center gap-2 py-2 px-2.5 sm:px-3 text-gray-700 hover:text-rkmart-700 hover:bg-rkmart-50 rounded-xl transition-all font-medium text-xs sm:text-sm"
          >
            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
              <User className="w-4 h-4" />
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-[11px] text-gray-500 font-normal leading-tight">
                {isAuthenticated ? 'Welcome' : 'Account'}
              </span>
              <span className="font-semibold text-gray-800 leading-tight">
                {isAuthenticated ? currentUser.name : 'Sign In'}
              </span>
            </div>
          </button>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => dispatch(openCart())}
            className="flex items-center gap-2.5 bg-rkmart-700 hover:bg-rkmart-800 text-white py-2 px-3 sm:px-4 rounded-xl shadow-md hover:shadow-float transition-all active:scale-95 group"
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5 group-hover:animate-bounce" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-rkaccent text-white text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                  {cartCount}
                </span>
              )}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-[10px] font-medium text-white/80 leading-tight">
                {cartCount === 0 ? 'My Cart' : `${cartCount} items`}
              </span>
              <span className="text-xs sm:text-sm font-extrabold text-white leading-tight">
                ₹{cartSubtotal}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Secondary Category Navigation Strip.
          The scrolling part is a separate box from the "More Categories" menu: a scrolling box clips anything
          that drops out of it, which is why the menu used to be hidden. */}
      <nav className="relative border-t border-gray-100 bg-rkgreen-50/60">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-2">
          <div className="flex-1 min-w-0 overflow-x-auto no-scrollbar flex items-center gap-1 sm:gap-2 py-2">
            <button
              type="button"
              onClick={() => handleCategoryClick('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                pathname === '/' && !searchQuery
                  ? 'bg-rkmart-700 text-white shadow-sm'
                  : 'text-gray-700 hover:bg-white hover:text-rkmart-700'
              }`}
            >
              All Products
            </button>

            {CATEGORIES.slice(0, 8).map((cat) => {
              const isActive = activeCategoryId === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-rkmart-700 text-white shadow-sm'
                      : 'text-gray-700 hover:bg-white hover:text-rkmart-700'
                  }`}
                >
                  <img src={cat.icon} alt="" className="w-4 h-4 object-contain rounded-full" />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {CATEGORIES.length > 0 && (
            <div ref={moreRef} className="relative flex-shrink-0 py-2">
              <button
                type="button"
                onClick={() => setMoreOpen((open) => !open)}
                aria-haspopup="true"
                aria-expanded={moreOpen}
                className={`flex items-center gap-1 text-xs font-semibold py-1.5 px-2.5 rounded-lg whitespace-nowrap transition-colors ${
                  moreOpen ? 'bg-white text-rkmart-700 shadow-sm' : 'text-gray-700 hover:text-rkmart-700 hover:bg-white'
                }`}
              >
                <span>More Categories</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
              </button>
              {moreOpen && (
                <div className="absolute right-0 top-full mt-0.5 w-60 max-h-[65vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 animate-slide-down">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => { setMoreOpen(false); handleCategoryClick(cat); }}
                      className={`w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-left hover:bg-rkmart-50 hover:text-rkmart-700 ${
                        activeCategoryId === cat.slug ? 'text-rkmart-700 bg-rkmart-50/60 font-bold' : 'text-gray-700'
                      }`}
                    >
                      <img src={cat.icon} alt="" className="w-4 h-4 object-contain" />
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Slide-down Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-cream border-b border-gray-200 px-4 py-3 animate-slide-down max-h-[75vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
            <button 
              type="button" 
              onClick={() => {
                dispatch(openLocationModal());
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 text-xs font-medium text-gray-800"
            >
              <MapPin className="w-4 h-4 text-rkmart-700" />
              <span>{activeAddress.street ? activeAddress.street : 'Select Delivery Location'}</span>
            </button>
            <button 
              type="button" 
              onClick={() => setMobileMenuOpen(false)}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 py-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  handleCategoryClick(cat);
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 hover:bg-rkmart-50 text-left text-xs font-medium text-gray-700 hover:text-rkmart-700"
              >
                <img src={cat.icon} alt="" className="w-5 h-5 object-contain" />
                <span className="truncate">{cat.name}</span>
              </button>
            ))}
          </div>
          <div className="mt-2 pt-3 border-t border-gray-200 space-y-2 text-xs text-gray-700">
            <a href={`tel:${STORE_INFO.phoneRaw}`} className="flex items-center gap-2 font-bold text-rkgreen-800 py-1">
              <PhoneCall className="w-4 h-4" /> Call us: {STORE_INFO.phone}
            </a>
            <p className="flex items-start gap-2 text-gray-500"><MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" /> {STORE_INFO.address}</p>
            <p className="italic font-semibold text-rkgreen-700">{STORE_INFO.tagline}</p>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
