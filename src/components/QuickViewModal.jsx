import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  X, 
  Plus, 
  Minus, 
  Heart, 
  Zap, 
  ShieldCheck, 
  Star, 
  Check, 
  Package, 
  Clock 
} from 'lucide-react';
import { 
  selectIsQuickViewOpen, 
  selectQuickViewProduct, 
  closeQuickView, 
  showToast 
} from '../store/uiSlice';
import { 
  addToCart, 
  decreaseQuantity, 
  selectCartItems 
} from '../store/cartSlice';
import { 
  toggleWishlist, 
  selectWishlist 
} from '../store/productsSlice';
import { cartLineFor, DELIVERY_MINUTES, PLACEHOLDER_IMAGE } from '../utils/catalog';

const QuickViewModal = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector(selectIsQuickViewOpen);
  const product = useSelector(selectQuickViewProduct);
  const cartItems = useSelector(selectCartItems);
  const wishlist = useSelector(selectWishlist);

  const [selectedOption, setSelectedOption] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedOption(product.options && product.options.length > 0 ? product.options[0] : product.weight);
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const isWishlisted = wishlist.includes(String(product.id));
  const cartItem = cartItems.find(
    (item) => item.id === product.id && item.selectedOption === selectedOption
  );
  const quantityInCart = cartItem ? cartItem.quantity : 0;
  const line = cartLineFor(product, selectedOption) || { ...product, stock: 0 };
  const { price, mrp, stock } = line;
  const outOfStock = stock < 1;

  const handleAddToCart = () => {
    if (outOfStock || quantityInCart >= stock) {
      dispatch(showToast({ message: stock < 1 ? 'Sorry, this item is out of stock' : `Only ${stock} available`, type: 'error' }));
      return;
    }
    dispatch(addToCart(line));
    dispatch(showToast({
      message: `Added ${product.name} to cart`,
      type: 'success',
    }));
  };

  const handleDecreaseQuantity = () => {
    dispatch(decreaseQuantity({
      id: product.id,
      selectedOption,
    }));
  };

  const handleToggleWishlist = () => {
    dispatch(toggleWishlist(product.id));
    dispatch(showToast({
      message: isWishlisted ? 'Removed from wishlist' : 'Added to wishlist ❤️',
      type: 'info',
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={() => dispatch(closeQuickView())}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl z-10 overflow-hidden animate-slide-up flex flex-col md:flex-row max-h-[90vh]">
        {/* Close Button */}
        <button
          type="button"
          onClick={() => dispatch(closeQuickView())}
          aria-label="Close"
          className="absolute top-4 right-4 z-20 p-2 text-gray-400 hover:text-gray-700 bg-white/80 hover:bg-white rounded-full shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Product Image & Badges */}
        <div className="w-full md:w-1/2 bg-gray-50/70 p-6 flex flex-col items-center justify-center relative border-b md:border-b-0 md:border-r border-gray-100">
          <div className="absolute top-4 left-4 flex flex-col gap-1 items-start">
            {product.discount && (
              <span className="bg-rkaccent text-white text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full shadow-sm">
                {product.discount}
              </span>
            )}
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
              <Zap className="w-3 h-3 fill-emerald-500 text-emerald-500" />
              {DELIVERY_MINUTES} MINS
            </span>
          </div>

          <img
            src={product.image}
            alt={product.name}
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER_IMAGE; }}
            className="w-48 h-48 md:w-60 md:h-60 object-contain drop-shadow-md my-4 transform hover:scale-105 transition-transform"
          />

          <div className="flex items-center gap-4 text-xs text-gray-500 font-medium">
            {/* <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              100% Genuine
            </span> */}
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4 text-blue-600" />
              Delivery in {DELIVERY_MINUTES} mins
            </span>
          </div>
        </div>

        {/* Right: Details & Purchase Actions */}
        <div className="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Category & Wishlist */}
            <div className="flex items-center justify-between gap-2 mb-2 md:pr-12">
              <span className="text-xs font-bold text-rkmart-700 uppercase tracking-wider">
                {product.category}
              </span>
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-rose-500 transition-colors"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>

            {/* Title */}
            <h2 className="text-lg sm:text-xl font-black text-gray-900 leading-snug mb-2">
              {product.name}
            </h2>

            {/* Rating */}
            {product.rating && (
              <div className="flex items-center gap-1.5 mb-3">
                <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{product.rating}</span>
                </div>
                <span className="text-xs text-gray-400 font-medium">
                  ({product.reviewsCount} customer reviews)
                </span>
              </div>
            )}

            {/* Description */}
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4">
              {product.description || "Fresh, authentic and carefully packed grocery item delivered fast directly from RK Mart."}
            </p>

            {/* Options / Pack Size Selector */}
            {product.options && product.options.length > 0 && (
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-700 mb-2">
                  Select Pack Size / Quantity:
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedOption(opt)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
                        selectedOption === opt
                          ? 'border-rkmart-600 bg-rkmart-50 text-rkmart-700 ring-2 ring-rkmart-600/20'
                          : 'border-gray-200 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Pricing & Add to Cart */}
          <div className="pt-4 border-t border-gray-100">
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-2xl font-black text-gray-900">
                ₹{price}
              </span>
              {mrp && mrp > price && (
                <span className="text-sm text-gray-400 line-through">
                  ₹{mrp}
                </span>
              )}
              {mrp && mrp > price && (
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Save ₹{mrp - price}
                </span>
              )}
            </div>

            {outOfStock ? (
              <div className="w-full text-center bg-rose-50 text-rose-600 border border-rose-100 font-black py-3 rounded-2xl">
                Out of stock
              </div>
            ) : quantityInCart === 0 ? (
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full bg-rkmart-700 hover:bg-rkmart-800 text-white font-black py-3 rounded-2xl shadow-lg hover:shadow-float flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
              >
                <Plus className="w-5 h-5 stroke-[2.5]" />
                <span>Add to Cart</span>
              </button>
            ) : (
              <div className="flex items-center justify-between bg-rkmart-50 border border-rkmart-200 rounded-2xl p-1.5">
                <span className="text-xs font-bold text-rkmart-800 pl-3">
                  Quantity in Cart
                </span>
                <div className="flex items-center bg-rkmart-700 text-white rounded-xl overflow-hidden shadow-sm">
                  <button
                    type="button"
                    onClick={handleDecreaseQuantity}
                    className="p-2 hover:bg-rkmart-800 transition-colors"
                  >
                    <Minus className="w-4 h-4 stroke-[3]" />
                  </button>
                  <span className="px-3 text-sm font-black min-w-[32px] text-center">
                    {quantityInCart}
                  </span>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="p-2 hover:bg-rkmart-800 transition-colors"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickViewModal;
