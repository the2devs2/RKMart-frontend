import { createSlice } from '@reduxjs/toolkit';

// Retrieve cart from localStorage if present
const getSavedCart = () => {
  try {
    const saved = localStorage.getItem('rkmart_cart');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const persist = (items) => {
  try {
    localStorage.setItem('rkmart_cart', JSON.stringify(items));
  } catch (e) {
    console.error(e);
  }
};

// Coupons are switched off for now. Set to true (and add codes in rkmartBE/config/store.js) to bring them back.
export const COUPONS_ENABLED = false;

const initialState = {
  items: getSavedCart(),
  coupon: null, // { code: 'RKMART50', discount: 50 }
  deliveryFee: 30, // must match rkmartBE/config/store.js
  freeDeliveryThreshold: 500, // item total at or above this ships free (also in store.js)
  handlingFee: 0,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;
      const existing = state.items.find(item => item.id === product.id && item.selectedOption === product.selectedOption);
      if (existing) {
        if (existing.stock != null && existing.quantity >= existing.stock) return; // cannot exceed stock
        existing.quantity += 1;
      } else {
        state.items.push({
          ...product,
          quantity: 1,
          selectedOption: product.selectedOption || product.weight || 'Standard',
        });
      }
      try {
        localStorage.setItem('rkmart_cart', JSON.stringify(state.items));
      } catch (e) {
        console.error(e);
      }
    },
    decreaseQuantity: (state, action) => {
      const { id, selectedOption } = action.payload;
      const existing = state.items.find(item => item.id === id && (!selectedOption || item.selectedOption === selectedOption));
      if (existing) {
        if (existing.quantity > 1) {
          existing.quantity -= 1;
        } else {
          state.items = state.items.filter(item => !(item.id === id && (!selectedOption || item.selectedOption === selectedOption)));
        }
      }
      try {
        localStorage.setItem('rkmart_cart', JSON.stringify(state.items));
      } catch (e) {
        console.error(e);
      }
    },
    removeFromCart: (state, action) => {
      const { id, selectedOption } = action.payload;
      state.items = state.items.filter(item => !(item.id === id && (!selectedOption || item.selectedOption === selectedOption)));
      try {
        localStorage.setItem('rkmart_cart', JSON.stringify(state.items));
      } catch (e) {
        console.error(e);
      }
    },
    clearCart: (state) => {
      state.items = [];
      state.coupon = null;
      try {
        localStorage.removeItem('rkmart_cart');
      } catch (e) {
        console.error(e);
      }
    },
    applyCoupon: (state, action) => {
      if (!COUPONS_ENABLED) throw new Error('Coupons are not available');
      const code = action.payload.trim().toUpperCase();
      if (code === 'RKMART50') {
        state.coupon = { code: 'RKMART50', discount: 50, message: '₹50 flat discount applied!' };
      } else if (code === 'WELCOME20') {
        state.coupon = { code: 'WELCOME20', discount: 35, message: '₹35 welcome discount applied!' };
      } else {
        throw new Error('Invalid coupon code');
      }
    },
    removeCoupon: (state) => {
      state.coupon = null;
    },
    // Re-price the saved cart against the live catalog (prices/stock may have changed, items may be gone).
    syncCart: (state, action) => {
      const catalog = action.payload; // mapped products
      const variants = new Map();
      for (const p of catalog) for (const v of p.variants) variants.set(v.id, { p, v });
      state.items = state.items
        .map((item) => {
          const hit = variants.get(item.variantId);
          if (!hit || hit.v.stock < 1) return null;
          const { p, v } = hit;
          return {
            ...item,
            name: p.name,
            image: p.image,
            price: v.price,
            mrp: v.mrp && v.mrp > v.price ? v.mrp : null,
            stock: v.stock,
            quantity: Math.min(item.quantity, v.stock),
          };
        })
        .filter(Boolean);
      persist(state.items);
    },
  },
});

export const { addToCart, decreaseQuantity, removeFromCart, clearCart, applyCoupon, removeCoupon, syncCart } = cartSlice.actions;

// Selectors
export const selectCartItems = (state) => state.cart.items;
export const selectCartTotalCount = (state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartSubtotal = (state) => state.cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
export const selectCartMrpTotal = (state) => state.cart.items.reduce((sum, item) => sum + ((item.mrp || item.price) * item.quantity), 0);
export const selectCartCoupon = (state) => state.cart.coupon;
export const selectDeliveryFee = (state) => {
  const subtotal = selectCartSubtotal(state);
  if (subtotal === 0 || subtotal >= state.cart.freeDeliveryThreshold) return 0;
  return state.cart.deliveryFee;
};
export const selectFreeDeliveryThreshold = (state) => state.cart.freeDeliveryThreshold;
export const selectGrandTotal = (state) => {
  const subtotal = selectCartSubtotal(state);
  if (subtotal === 0) return 0;
  const deliveryFee = selectDeliveryFee(state);
  // The server never lets a coupon exceed the item total, so mirror that here.
  const discount = state.cart.coupon ? Math.min(state.cart.coupon.discount, subtotal) : 0;
  return subtotal + deliveryFee + state.cart.handlingFee - discount;
};
export const selectTotalSavings = (state) => {
  const mrpTotal = selectCartMrpTotal(state);
  const subtotal = selectCartSubtotal(state);
  const discount = state.cart.coupon ? Math.min(state.cart.coupon.discount, subtotal) : 0;
  return Math.max(0, (mrpTotal - subtotal) + discount);
};

export default cartSlice.reducer;
