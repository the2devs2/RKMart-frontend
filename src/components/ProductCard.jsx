import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Minus, Heart, Zap, Eye, Star } from 'lucide-react';
import { addToCart, decreaseQuantity, selectCartItems } from '../store/cartSlice';
import { toggleWishlist, selectWishlist } from '../store/productsSlice';
import { openQuickView, showToast } from '../store/uiSlice';
import { cartLineFor, DELIVERY_MINUTES, PLACEHOLDER_IMAGE } from '../utils/catalog';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const wishlist = useSelector(selectWishlist);

  const [selectedOption, setSelectedOption] = useState(
    product.options && product.options.length > 0 ? product.options[0] : product.weight
  );

  const isWishlisted = wishlist.includes(String(product.id));

  // Price, MRP and stock belong to the selected size/pack.
  const line = cartLineFor(product, selectedOption) || { ...product, stock: 0 };
  const { price, mrp, stock } = line;
  const outOfStock = stock < 1;

  // Check if this product with the selectedOption is currently in the cart
  const cartItem = cartItems.find(
    (item) => item.id === product.id && item.selectedOption === selectedOption
  );
  const quantityInCart = cartItem ? cartItem.quantity : 0;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (outOfStock || quantityInCart >= stock) {
      dispatch(showToast({ message: stock < 1 ? 'Sorry, this item is out of stock' : `Only ${stock} available`, type: 'error' }));
      return;
    }
    dispatch(addToCart(line));
    dispatch(showToast({
      message: `Added "${product.name}" to cart`,
      type: 'success',
    }));
  };

  const handleDecreaseQuantity = (e) => {
    e.stopPropagation();
    dispatch(decreaseQuantity({
      id: product.id,
      selectedOption,
    }));
  };

  const handleToggleWishlist = (e) => {
    e.stopPropagation();
    dispatch(toggleWishlist(product.id));
    dispatch(showToast({
      message: isWishlisted ? 'Removed from wishlist' : 'Added to wishlist ❤️',
      type: 'info',
    }));
  };

  const handleOpenQuickView = (e) => {
    e.stopPropagation();
    dispatch(openQuickView(product));
  };

  return (
    <div 
      onClick={handleOpenQuickView}
      className="group relative bg-white rounded-2xl sm:rounded-3xl border border-gray-100 hover:border-rkmart-200 shadow-sm hover:shadow-float hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer"
    >
      {/* Top badges & Wishlist */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between pointer-events-none">
        <div className="flex flex-col gap-1 items-start">
          {product.discount && (
            <span className="bg-rkaccent text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm">
              {product.discount}
            </span>
          )}
          <span className="hidden sm:flex bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-1.5 py-0.5 rounded-md items-center gap-0.5">
            <Zap className="w-2.5 h-2.5 fill-emerald-500 text-emerald-500" />
            {DELIVERY_MINUTES} MIN
          </span>
        </div>

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label="Wishlist"
          className="pointer-events-auto p-1.5 rounded-full bg-white/90 hover:bg-white text-gray-400 hover:text-rose-500 shadow-sm transition-all hover:scale-110"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>
      </div>

      {/* Product Image */}
      <div className="relative pt-9 pb-3 px-3 sm:px-4 flex items-center justify-center bg-gradient-to-b from-rkmart-50/50 via-orange-50/20 to-white overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER_IMAGE; }}
          className="w-28 h-28 sm:w-44 sm:h-44 object-contain group-hover:scale-105 transition-transform duration-500 filter drop-shadow-sm"
          loading="lazy"
        />

        {/* Quick View Hover Overlay Button */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            type="button"
            onClick={handleOpenQuickView}
            className="bg-white/95 text-gray-800 hover:text-rkmart-700 text-xs font-bold py-1.5 px-3 rounded-full shadow-md flex items-center gap-1.5 hover:scale-105 transition-transform"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>
        </div>
      </div>

      {/* Product Info & Pricing */}
      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between bg-white border-t border-gray-50">
        <div>
          {/* Rating & Category */}
          <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1">
            <span className="truncate max-w-[120px] font-medium">{product.category}</span>
            {product.rating && (
              <span className="flex items-center gap-0.5 text-amber-500 font-semibold">
                <Star className="w-3 h-3 fill-amber-400" />
                <span>{product.rating}</span>
                <span className="text-gray-400 text-[10px]">({product.reviewsCount})</span>
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-xs sm:text-sm font-bold text-gray-800 line-clamp-2 leading-snug group-hover:text-rkmart-700 transition-colors mb-2">
            {product.name}
          </h3>

          {/* Weight / Pack Options */}
          {product.options && product.options.length > 1 ? (
            <div className="mb-3">
              <select
                value={selectedOption}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => setSelectedOption(e.target.value)}
                className="w-full text-[11px] font-semibold text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:border-rkmart-500"
              >
                {product.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="text-[11px] font-semibold text-gray-500 mb-3 bg-gray-50 inline-block px-2 py-0.5 rounded">
              {product.weight}
            </div>
          )}
        </div>

        {/* Pricing & Add to Cart button */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-black text-gray-900 leading-tight">
                ₹{price}
              </span>
              {mrp && mrp > price && (
                <span className="text-xs text-gray-400 line-through">
                  ₹{mrp}
                </span>
              )}
            </div>
            {mrp && mrp > price && (
              <span className="text-[10px] font-bold text-emerald-600">
                Save ₹{mrp - price}
              </span>
            )}
          </div>

          {/* Cart Quantity Stepper or Add Button */}
          {outOfStock ? (
            <span className="text-[11px] font-black uppercase tracking-wider text-rose-600 bg-rose-50 border border-rose-100 px-3 py-1.5 rounded-xl">
              Out of stock
            </span>
          ) : quantityInCart === 0 ? (
            <button
              type="button"
              onClick={handleAddToCart}
              className="bg-rkmart-50 hover:bg-rkmart-700 text-rkmart-700 hover:text-white border border-rkmart-200 hover:border-rkmart-700 px-3 sm:px-4 py-1.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1 transition-all duration-200 shadow-sm active:scale-95"
            >
              <span>ADD</span>
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          ) : (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="flex items-center bg-rkmart-700 text-white rounded-xl shadow-sm overflow-hidden"
            >
              <button
                type="button"
                onClick={handleDecreaseQuantity}
                aria-label="Decrease quantity"
                className="p-1.5 sm:px-2.5 hover:bg-rkmart-800 transition-colors"
              >
                <Minus className="w-3.5 h-3.5 stroke-[3]" />
              </button>
              <span className="px-2 text-xs font-black min-w-[20px] text-center">
                {quantityInCart}
              </span>
              <button
                type="button"
                onClick={handleAddToCart}
                aria-label="Increase quantity"
                className="p-1.5 sm:px-2.5 hover:bg-rkmart-800 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
