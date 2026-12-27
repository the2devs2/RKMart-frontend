import { createSlice, createSelector } from '@reduxjs/toolkit';
import { mapProduct, mapCategory } from '../utils/catalog';

const initialState = {
  products: [],
  categories: [],
  searchQuery: '',
  sortBy: 'popular', // 'popular', 'price-low', 'price-high', 'discount'
  wishlist: [],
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
      const productId = action.payload;
      if (state.wishlist.includes(productId)) {
        state.wishlist = state.wishlist.filter(id => id !== productId);
      } else {
        state.wishlist.push(productId);
      }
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

export const { setSearchQuery, setSortBy, toggleWishlist, setCatalog, setCatalogError } = productsSlice.actions;

// Selectors
export const selectAllProducts = (state) => state.products.products;
export const selectCategories = (state) => state.products.categories;
export const selectSearchQuery = (state) => state.products.searchQuery;
export const selectSortBy = (state) => state.products.sortBy;
export const selectWishlist = (state) => state.products.wishlist;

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
