import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { productApi } from './productApi';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Customer orders + the whole admin panel (orders, catalog, customers).
export const shopApi = createApi({
  reducerPath: 'shopApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL.replace(/\/+$/, ''),
    prepareHeaders: (headers, { getState }) => {
      const token = getState().user?.token || localStorage.getItem('rkmart_token');
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['MyOrders', 'AdminOrders', 'Stats', 'AdminProducts', 'Customers', 'Offers', 'ActiveOffer'],
  endpoints: (builder) => {
    // After the admin changes the catalog, the shop front must refetch too.
    const refreshStorefront = async (arg, { dispatch, queryFulfilled }) => {
      try {
        await queryFulfilled;
        dispatch(productApi.util.invalidateTags(['Search', 'Product', 'Category']));
      } catch { /* the failed mutation already reports its own error */ }
    };

    return {
      /* ----- customer ----- */
      placeOrder: builder.mutation({
        query: (body) => ({ url: '/orders/checkout', method: 'POST', body }),
        invalidatesTags: ['MyOrders'],
        onQueryStarted: refreshStorefront,
      }),
      getMyOrders: builder.query({
        query: () => '/orders',
        providesTags: ['MyOrders'],
      }),
      cancelMyOrder: builder.mutation({
        query: (id) => ({ url: `/orders/${id}/cancel`, method: 'PUT' }),
        invalidatesTags: ['MyOrders'],
        onQueryStarted: refreshStorefront,
      }),

      /* ----- admin: orders ----- */
      getAdminStats: builder.query({ query: () => '/admin/stats', providesTags: ['Stats'] }),
      getAdminOrders: builder.query({
        query: ({ status, q, page, limit } = {}) => {
          const params = new URLSearchParams();
          if (status) params.set('status', status);
          if (q) params.set('q', q);
          if (page) params.set('page', page);
          if (limit) params.set('limit', limit);
          const qs = params.toString();
          return `/admin/orders${qs ? `?${qs}` : ''}`;
        },
        providesTags: ['AdminOrders'],
      }),
      updateOrderStatus: builder.mutation({
        query: ({ id, status, note }) => ({ url: `/admin/orders/${id}/status`, method: 'PUT', body: { status, note } }),
        invalidatesTags: ['AdminOrders', 'Stats', 'AdminProducts'],
        onQueryStarted: refreshStorefront,
      }),

      /* ----- admin: catalog ----- */
      getAdminProducts: builder.query({ query: () => '/admin/products', providesTags: ['AdminProducts'] }),
      saveProduct: builder.mutation({
        query: ({ id, ...body }) => ({ url: id ? `/admin/products/${id}` : '/admin/products', method: id ? 'PUT' : 'POST', body }),
        invalidatesTags: ['AdminProducts', 'Stats'],
        onQueryStarted: refreshStorefront,
      }),
      deleteProduct: builder.mutation({
        query: (id) => ({ url: `/admin/products/${id}`, method: 'DELETE' }),
        invalidatesTags: ['AdminProducts', 'Stats'],
        onQueryStarted: refreshStorefront,
      }),
      saveCategory: builder.mutation({
        query: ({ id, ...body }) => ({ url: id ? `/admin/categories/${id}` : '/admin/categories', method: id ? 'PUT' : 'POST', body }),
        invalidatesTags: ['AdminProducts'],
        onQueryStarted: refreshStorefront,
      }),
      deleteCategory: builder.mutation({
        query: (id) => ({ url: `/admin/categories/${id}`, method: 'DELETE' }),
        invalidatesTags: ['AdminProducts'],
        onQueryStarted: refreshStorefront,
      }),

      /* ----- admin: image upload (multipart; the browser sets the content type) ----- */
      uploadImage: builder.mutation({
        query: (file) => {
          const body = new FormData();
          body.append('image', file);
          return { url: '/admin/upload', method: 'POST', body };
        },
      }),

      /* ----- offers (the Flash Deals banner) ----- */
      getActiveOffer: builder.query({
        query: () => '/offers/active',
        transformResponse: (r) => r?.offer || null,
        providesTags: ['ActiveOffer'],
      }),
      getAdminOffers: builder.query({ query: () => '/admin/offers', providesTags: ['Offers'] }),
      saveOffer: builder.mutation({
        query: ({ id, ...body }) => ({ url: id ? `/admin/offers/${id}` : '/admin/offers', method: id ? 'PUT' : 'POST', body }),
        invalidatesTags: ['Offers', 'ActiveOffer'],
      }),
      deleteOffer: builder.mutation({
        query: (id) => ({ url: `/admin/offers/${id}`, method: 'DELETE' }),
        invalidatesTags: ['Offers', 'ActiveOffer'],
      }),

      // Removes a just-uploaded photo that was replaced or abandoned. The server keeps it if any product/category uses it.
      cleanupImage: builder.mutation({
        query: (url) => ({ url: '/admin/images/cleanup', method: 'POST', body: { url } }),
      }),

      /* ----- admin: customers ----- */
      getCustomers: builder.query({ query: () => '/admin/users', providesTags: ['Customers'] }),
    };
  },
});

export const {
  usePlaceOrderMutation,
  useGetMyOrdersQuery,
  useCancelMyOrderMutation,
  useGetAdminStatsQuery,
  useGetAdminOrdersQuery,
  useUpdateOrderStatusMutation,
  useGetAdminProductsQuery,
  useSaveProductMutation,
  useDeleteProductMutation,
  useSaveCategoryMutation,
  useDeleteCategoryMutation,
  useGetCustomersQuery,
  useGetActiveOfferQuery,
  useGetAdminOffersQuery,
  useSaveOfferMutation,
  useDeleteOfferMutation,
  useUploadImageMutation,
  useCleanupImageMutation,
} = shopApi;

export const apiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.data?.message || (error?.status === 'FETCH_ERROR' ? 'Cannot reach the server. Check your connection.' : fallback);
