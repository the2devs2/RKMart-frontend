import { createSlice } from '@reduxjs/toolkit';
import { authApi } from './api/authApi';

const TOKEN_KEY = 'rkmart_token';
const USER_KEY = 'rkmart_user';

const getInitialToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || null;
  } catch (e) {
    return null;
  }
};

const getInitialUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

const initialToken = getInitialToken();
const initialUser = getInitialUser();

const initialState = {
  token: initialToken,
  isAuthenticated: Boolean(initialToken),
  currentUser: initialUser || {
    name: 'Guest Shopper',
    phone: '',
    email: '',
    role: 'user',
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
    setCredentials: (state, action) => {
      const { token, user } = action.payload;
      state.token = token || null;
      state.isAuthenticated = Boolean(token);
      if (user) {
        state.currentUser = {
          id: user.id,
          phone: user.phone,
          name: user.name || 'Valued Shopper',
          email: user.email || '',
          role: user.role || 'user',
        };
      }
      try {
        if (token) localStorage.setItem(TOKEN_KEY, token);
        if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
      } catch (e) {
        // ignore
      }
    },
    loginUser: (state, action) => {
      state.isAuthenticated = true;
      state.currentUser = action.payload;
    },
    logoutUser: (state) => {
      state.token = null;
      state.isAuthenticated = false;
      state.currentUser = { name: 'Guest Shopper', phone: '', email: '', role: 'user' };
      try {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      } catch (e) {
        // ignore
      }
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
  extraReducers: (builder) => {
    // Automatically capture login mutation fulfillment
    builder.addMatcher(
      authApi.endpoints.login.matchFulfilled,
      (state, { payload }) => {
        if (payload?.token) {
          state.token = payload.token;
          state.isAuthenticated = true;
          try {
            localStorage.setItem(TOKEN_KEY, payload.token);
          } catch (e) {}
        }
        if (payload?.user) {
          state.currentUser = {
            id: payload.user.id,
            phone: payload.user.phone,
            name: payload.user.name || 'Valued Shopper',
            email: payload.user.email || '',
            role: payload.user.role || 'user',
          };
          try {
            localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
          } catch (e) {}
        }
      }
    );

    // Automatically capture register mutation fulfillment
    builder.addMatcher(
      authApi.endpoints.register.matchFulfilled,
      (state, { payload }) => {
        if (payload?.token) {
          state.token = payload.token;
          state.isAuthenticated = true;
          try {
            localStorage.setItem(TOKEN_KEY, payload.token);
          } catch (e) {}
        }
        if (payload?.user) {
          state.currentUser = {
            id: payload.user.id,
            phone: payload.user.phone,
            name: payload.user.name || 'Valued Shopper',
            email: payload.user.email || '',
            role: payload.user.role || 'user',
          };
          try {
            localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
          } catch (e) {}
        }
      }
    );

    // Automatically capture getProfile query fulfillment
    builder.addMatcher(
      authApi.endpoints.getProfile.matchFulfilled,
      (state, { payload }) => {
        if (payload) {
          state.currentUser = {
            id: payload.id,
            phone: payload.phone,
            name: payload.name || state.currentUser?.name || 'Valued Shopper',
            email: payload.email || '',
            role: payload.role || 'user',
          };
          try {
            localStorage.setItem(USER_KEY, JSON.stringify(state.currentUser));
          } catch (e) {}

          if (payload.addresses && payload.addresses.length > 0) {
            state.savedAddresses = payload.addresses.map((addr) => ({
              id: addr.id,
              type: addr.is_default ? 'Home' : 'Other',
              tag: addr.is_default ? 'Primary' : 'Saved',
              street: addr.street,
              city: addr.city,
              state: addr.state,
              pincode: addr.pincode,
              landmark: '',
            }));
            const defaultAddr = payload.addresses.find((a) => a.is_default) || payload.addresses[0];
            state.activeAddress = {
              type: defaultAddr.is_default ? 'Home' : 'Other',
              tag: defaultAddr.is_default ? 'Primary' : 'Saved',
              street: defaultAddr.street,
              city: defaultAddr.city,
              state: defaultAddr.state,
              pincode: defaultAddr.pincode,
              landmark: '',
            };
          }
        }
      }
    );

    // If profile query returns 401 Unauthorized, automatically log out
    builder.addMatcher(
      authApi.endpoints.getProfile.matchRejected,
      (state, { payload }) => {
        if (payload?.status === 401) {
          state.token = null;
          state.isAuthenticated = false;
          state.currentUser = { name: 'Guest Shopper', phone: '', email: '', role: 'user' };
          try {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
          } catch (e) {}
        }
      }
    );
  },
});

export const {
  setCredentials,
  loginUser,
  logoutUser,
  setActiveAddress,
  addSavedAddress,
} = userSlice.actions;

export const selectCurrentUser = (state) => state.user.currentUser;
export const selectIsAuthenticated = (state) => state.user.isAuthenticated;
export const selectAuthToken = (state) => state.user.token;
export const selectActiveAddress = (state) => state.user.activeAddress;
export const selectSavedAddresses = (state) => state.user.savedAddresses;
export const selectUserOrders = (state) => state.user.orders;

export default userSlice.reducer;
