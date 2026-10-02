import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isCartOpen: false,
  isLocationModalOpen: false,
  isLoginModalOpen: false,
  isQuickViewOpen: false,
  quickViewProduct: null,
  toast: null, // { message, type: 'success' | 'info' | 'error' }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleCart: (state) => {
      state.isCartOpen = !state.isCartOpen;
    },
    openCart: (state) => {
      state.isCartOpen = true;
    },
    closeCart: (state) => {
      state.isCartOpen = false;
    },
    toggleLocationModal: (state) => {
      state.isLocationModalOpen = !state.isLocationModalOpen;
    },
    openLocationModal: (state) => {
      state.isLocationModalOpen = true;
    },
    closeLocationModal: (state) => {
      state.isLocationModalOpen = false;
    },
    toggleLoginModal: (state) => {
      state.isLoginModalOpen = !state.isLoginModalOpen;
    },
    openLoginModal: (state) => {
      state.isLoginModalOpen = true;
    },
    closeLoginModal: (state) => {
      state.isLoginModalOpen = false;
    },
    openQuickView: (state, action) => {
      state.quickViewProduct = action.payload;
      state.isQuickViewOpen = true;
    },
    closeQuickView: (state) => {
      state.isQuickViewOpen = false;
      state.quickViewProduct = null;
    },
    showToast: (state, action) => {
      state.toast = action.payload;
    },
    clearToast: (state) => {
      state.toast = null;
    },
  },
});

export const {
  toggleCart,
  openCart,
  closeCart,
  toggleLocationModal,
  openLocationModal,
  closeLocationModal,
  toggleLoginModal,
  openLoginModal,
  closeLoginModal,
  openQuickView,
  closeQuickView,
  showToast,
  clearToast,
} = uiSlice.actions;

export const selectIsCartOpen = (state) => state.ui.isCartOpen;
export const selectIsLocationModalOpen = (state) => state.ui.isLocationModalOpen;
export const selectIsLoginModalOpen = (state) => state.ui.isLoginModalOpen;
export const selectIsQuickViewOpen = (state) => state.ui.isQuickViewOpen;
export const selectQuickViewProduct = (state) => state.ui.quickViewProduct;
export const selectToast = (state) => state.ui.toast;

export default uiSlice.reducer;
