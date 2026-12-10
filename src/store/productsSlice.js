import { createSlice, createSelector } from '@reduxjs/toolkit';
import { mapProduct, mapCategory } from '../utils/catalog';

const initialState = {
  products: [],
  categories: [],
  selectedCategory: 'all',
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
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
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
        // If the admin deleted the category the shopper is browsing, fall back to all items.
        if (state.selectedCategory !== 'all' && !state.categories.some((c) => c.slug === state.selectedCategory)) {
          state.selectedCategory = 'all';
        }
      }
      state.status = 'succeeded';
    },
  },
});

export const { setSelectedCategory, setSearchQuery, setSortBy, toggleWishlist, setCatalog, setCatalogError } = productsSlice.actions;

// Selectors
export const selectAllProducts = (state) => state.products.products;
export const selectCategories = (state) => state.products.categories;
export const selectSelectedCategory = (state) => state.products.selectedCategory;
export const selectSearchQuery = (state) => state.products.searchQuery;
export const selectSortBy = (state) => state.products.sortBy;
export const selectWishlist = (state) => state.products.wishlist;

export const selectCatalogStatus = (state) => state.products.status;
export const selectFeaturedProducts = createSelector([selectAllProducts], (products) => products.filter((p) => p.isFeatured));
export const selectDiscountedProducts = createSelector([selectAllProducts], (products) => products.filter((p) => p.discount));

export const selectFilteredProducts = (state) => {
  const { products, selectedCategory, searchQuery, sortBy } = state.products;
  return products
    .filter((product) => {
      const matchesCategory = selectedCategory === 'all' || product.categoryId === selectedCategory;
      const matchesSearch = !searchQuery || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'discount') {
        const discA = parseInt(a.discount) || 0;
        const discB = parseInt(b.discount) || 0;
        return discB - discA;
      }
      return 0; // Default / popular
    });
};

export default productsSlice.reducer;
