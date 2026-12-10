import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Home, Grid, Tag, ShoppingCart, User } from 'lucide-react';
import { selectCartTotalCount } from '../store/cartSlice';
import { openCart, openLoginModal } from '../store/uiSlice';
import { setSelectedCategory } from '../store/productsSlice';

const MobileBottomNav = () => {
  const dispatch = useDispatch();
  const cartCount = useSelector(selectCartTotalCount);

  const scrollTo = (id) => {
    const elem = document.getElementById(id);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 pt-2 pb-safe flex items-center justify-around shadow-lg">
      {/* Home */}
      <button
        type="button"
        onClick={() => {
          dispatch(setSelectedCategory('all'));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="flex flex-col items-center gap-1 text-gray-600 hover:text-rkmart-700 transition-colors"
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px] font-bold">Home</span>
      </button>

      {/* Categories */}
      <button
        type="button"
        onClick={() => scrollTo('products-section')}
        className="flex flex-col items-center gap-1 text-gray-600 hover:text-rkmart-700 transition-colors"
      >
        <Grid className="w-5 h-5" />
        <span className="text-[10px] font-bold">Categories</span>
      </button>

      {/* Offers */}
      <button
        type="button"
        onClick={() => scrollTo('products-section')}
        className="flex flex-col items-center gap-1 text-gray-600 hover:text-rkmart-700 transition-colors"
      >
        <Tag className="w-5 h-5 text-rkaccent" />
        <span className="text-[10px] font-bold text-rkaccent">Offers</span>
      </button>

      {/* Cart with Badge */}
      <button
        type="button"
        onClick={() => dispatch(openCart())}
        className="flex flex-col items-center gap-1 text-gray-600 hover:text-rkmart-700 transition-colors relative"
      >
        <div className="relative">
          <ShoppingCart className="w-5 h-5 text-rkmart-700" />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-2 bg-rkaccent text-white text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </div>
        <span className="text-[10px] font-black text-rkmart-700">Cart</span>
      </button>

      {/* Profile */}
      <button
        type="button"
        onClick={() => dispatch(openLoginModal())}
        className="flex flex-col items-center gap-1 text-gray-600 hover:text-rkmart-700 transition-colors"
      >
        <User className="w-5 h-5" />
        <span className="text-[10px] font-bold">Account</span>
      </button>
    </div>
  );
};

export default MobileBottomNav;
