import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export const productApi = createApi({
  reducerPath: 'productApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL.replace(/\/+$/, ''),
    prepareHeaders: (headers, { getState }) => {
      const state = getState();
      const token = state.user?.token || localStorage.getItem('rkmart_token');
      if (token) {
        headers.set('authorization', 'Bearer ' + token);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Product', 'Search', 'Category'],
  endpoints: (builder) => ({
    searchProducts: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        const q = typeof params === 'string' ? params : params.q || params.query || '';
        if (q) queryParams.set('q', q);
        if (params.categoryId && params.categoryId !== 'all') {
          queryParams.set('category_id', params.categoryId);
        }
        if (params.sort) queryParams.set('sort', params.sort);
        if (params.limit) queryParams.set('limit', params.limit);
        if (params.offset) queryParams.set('offset', params.offset);

        const qs = queryParams.toString();
        return '/search' + (qs ? '?' + qs : '');
      },
      transformResponse: (response) => {
        if (Array.isArray(response)) return response;
        return response?.products || [];
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Search', id })),
              { type: 'Search', id: 'LIST' },
            ]
          : [{ type: 'Search', id: 'LIST' }],
    }),

    getProducts: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.categoryId && params.categoryId !== 'all') {
          queryParams.set('category_id', params.categoryId);
        }
        if (params.featured) queryParams.set('featured', 'true');
        if (params.q || params.search) queryParams.set('q', params.q || params.search);
        const qs = queryParams.toString();
        return '/products' + (qs ? '?' + qs : '');
      },
      providesTags: ['Product'],
    }),

    getProductById: builder.query({
      query: (id) => '/products/' + id,
      providesTags: (result, error, id) => [{ type: 'Product', id }],
    }),

    getCategories: builder.query({
      query: () => '/categories',
      providesTags: ['Category'],
    }),
  }),
});

export const {
  useSearchProductsQuery,
  useLazySearchProductsQuery,
  useGetProductsQuery,
  useLazyGetProductsQuery,
  useGetProductByIdQuery,
  useGetCategoriesQuery,
} = productApi;

export default productApi;
