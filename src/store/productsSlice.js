import { createSlice } from '@reduxjs/toolkit';
import { PRODUCTS, CATEGORIES } from '../data/mockData';

const initialState = {
  products: PRODUCTS,
  categories: CATEGORIES,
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
    // Action ready for future API payload integration
    setProductsFromApi: (state, action) => {
      state.products = action.payload;
      state.status = 'succeeded';
    },
  },
});

export const { setSelectedCategory, setSearchQuery, setSortBy, toggleWishlist, setProductsFromApi } = productsSlice.actions;

// Selectors
export const selectAllProducts = (state) => state.products.products;
export const selectCategories = (state) => state.products.categories;
export const selectSelectedCategory = (state) => state.products.selectedCategory;
export const selectSearchQuery = (state) => state.products.searchQuery;
export const selectSortBy = (state) => state.products.sortBy;
export const selectWishlist = (state) => state.products.wishlist;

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
