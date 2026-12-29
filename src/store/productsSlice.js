import { createSlice, createSelector } from '@reduxjs/toolkit';
import { mapProduct, mapCategory } from '../utils/catalog';

// Wishlists are remembered in the browser, one list per signed-in account (plus one for guests).
const wishlistKey = (owner) => `rkmart_wishlist_${owner}`;
const readWishlist = (owner) => {
  try {
    const list = JSON.parse(localStorage.getItem(wishlistKey(owner)) || '[]');
    return Array.isArray(list) ? list.map(String) : [];
  } catch {
    return [];
  }
};
const saveWishlist = (owner, list) => {
  try {
    localStorage.setItem(wishlistKey(owner), JSON.stringify(list));
  } catch { /* storage may be unavailable (private mode); the list still works for this visit */ }
};

const initialState = {
  products: [],
  categories: [],
  searchQuery: '',
  sortBy: 'popular', // 'popular', 'price-low', 'price-high', 'discount'
  wishlist: readWishlist('guest'),
  wishlistOwner: 'guest',
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    toggleWishlist: (state, action) => {
      const productId = String(action.payload);
      if (state.wishlist.includes(productId)) {
        state.wishlist = state.wishlist.filter((id) => id !== productId);
      } else {
        state.wishlist.push(productId);
      }
      saveWishlist(state.wishlistOwner, state.wishlist);
    },
    clearWishlist: (state) => {
      state.wishlist = [];
      saveWishlist(state.wishlistOwner, []);
    },
    // Switch to the signed-in account's list (or the guest list). Items a guest saved before signing in are kept.
    loadWishlist: (state, action) => {
      const owner = action.payload || 'guest';
      let list = readWishlist(owner);
      if (owner !== 'guest') {
        const guest = readWishlist('guest');
        if (guest.length) {
          list = [...new Set([...list, ...guest])];
          saveWishlist('guest', []);
          saveWishlist(owner, list);
        }
      }
      state.wishlistOwner = owner;
      state.wishlist = list;
    },
    setCatalogError: (state) => {
      if (state.status !== 'succeeded') state.status = 'failed';
    },
    // Called with the raw API payload whenever the live catalog is (re)loaded.
    setCatalog: (state, action) => {
      const { products, categories } = action.payload;
      if (products) state.products = products.map(mapProduct);
      if (categories) {
        state.categories = categories.map(mapCategory);
      }
      state.status = 'succeeded';
    },
  },
});

export const { setSearchQuery, setSortBy, toggleWishlist, clearWishlist, loadWishlist, setCatalog, setCatalogError } = productsSlice.actions;

// Selectors
export const selectAllProducts = (state) => state.products.products;
export const selectCategories = (state) => state.products.categories;
export const selectSearchQuery = (state) => state.products.searchQuery;
export const selectSortBy = (state) => state.products.sortBy;
export const selectWishlist = (state) => state.products.wishlist;
// The wishlisted products that still exist in the store (the admin may have removed some).
export const selectWishlistProducts = createSelector([selectAllProducts, selectWishlist], (products, wishlist) =>
  wishlist.map((id) => products.find((p) => String(p.id) === id)).filter(Boolean)
);

export const selectCatalogStatus = (state) => state.products.status;
export const selectFeaturedProducts = createSelector([selectAllProducts], (products) => products.filter((p) => p.isFeatured));
export const selectDiscountedProducts = createSelector([selectAllProducts], (products) => products.filter((p) => p.discount));

export function sortProducts(list, sortBy) {
  const out = [...list];
  return out.sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'discount') return (parseInt(b.discount) || 0) - (parseInt(a.discount) || 0);
    return 0; // Default / popular
  });
}

export const selectFilteredProducts = (state) => {
  const { products, searchQuery, sortBy } = state.products;
  const q = searchQuery.toLowerCase();
  return sortProducts(
    products.filter(
      (product) =>
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.description?.toLowerCase().includes(q)
    ),
    sortBy
  );
};

export default productsSlice.reducer;
