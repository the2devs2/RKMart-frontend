import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isAuthenticated: false,
  currentUser: {
    name: 'Guest Shopper',
    phone: '',
    email: '',
  },
  activeAddress: {
    type: 'Home',
    tag: 'Primary',
    street: 'Plot No. 42, Block C, Malviya Nagar',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302017',
    landmark: 'Near Central Park',
  },
  savedAddresses: [
    {
      id: 1,
      type: 'Home',
      tag: 'Primary',
      street: 'Plot No. 42, Block C, Malviya Nagar',
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302017',
      landmark: 'Near Central Park',
    },
    {
      id: 2,
      type: 'Office',
      tag: 'Work',
      street: 'Tower 4, World Trade Park, JLN Marg',
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302018',
      landmark: 'Opposite Gaurav Tower',
    },
  ],
  orders: [
    {
      id: 'RK-89241',
      date: '28 Sep 2026',
      status: 'Delivered',
      itemsCount: 4,
      totalAmount: 645,
      deliveryTime: '12 mins',
    },
  ],
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    loginUser: (state, action) => {
      state.isAuthenticated = true;
      state.currentUser = action.payload;
    },
    logoutUser: (state) => {
      state.isAuthenticated = false;
      state.currentUser = { name: 'Guest Shopper', phone: '', email: '' };
    },
    setActiveAddress: (state, action) => {
      state.activeAddress = action.payload;
    },
    addSavedAddress: (state, action) => {
      state.savedAddresses.push({
        id: Date.now(),
        ...action.payload,
      });
    },
  },
});

export const { loginUser, logoutUser, setActiveAddress, addSavedAddress } = userSlice.actions;

export const selectCurrentUser = (state) => state.user.currentUser;
export const selectIsAuthenticated = (state) => state.user.isAuthenticated;
export const selectActiveAddress = (state) => state.user.activeAddress;
export const selectSavedAddresses = (state) => state.user.savedAddresses;
export const selectUserOrders = (state) => state.user.orders;

export default userSlice.reducer;
