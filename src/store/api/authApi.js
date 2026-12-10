import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL.replace(/\/+$/, ''),
    prepareHeaders: (headers, { getState }) => {
      const state = getState();
      const token = state.user?.token || localStorage.getItem('rkmart_token');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['User', 'Profile'],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: ({ phone, password }) => ({
        url: '/auth/login',
        method: 'POST',
        body: {
          phone: String(phone).trim(),
          password: String(password),
        },
      }),
      invalidatesTags: ['User', 'Profile'],
    }),
    register: builder.mutation({
      query: ({ phone, password, name, email }) => ({
        url: '/auth/register',
        method: 'POST',
        body: {
          phone: String(phone).trim(),
          password: String(password),
          name: name ? String(name).trim() : null,
          email: email ? String(email).trim() : null,
        },
      }),
      invalidatesTags: ['User', 'Profile'],
    }),
    addAddress: builder.mutation({
      query: (body) => ({ url: '/user/address', method: 'POST', body }),
      invalidatesTags: ['Profile'],
    }),
    getProfile: builder.query({
      query: () => '/user/profile',
      providesTags: ['Profile'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetProfileQuery,
  useAddAddressMutation,
  useLazyGetProfileQuery,
} = authApi;

export default authApi;
