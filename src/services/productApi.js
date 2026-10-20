const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

/**
 * Universal fetch wrapper for RK Mart API
 */
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('rkmart_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: 'Bearer ' + token } : {}),
    ...(options.headers || {}),
  };

  const normalizedBase = API_BASE_URL.replace(/\/+$/, '');
  const normalizedEndpoint = endpoint.replace(/^\/+/, '');
  const url = normalizedBase + '/' + normalizedEndpoint;

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (networkError) {
    const error = new Error('Network error: Unable to connect to the backend server at ' + API_BASE_URL);
    error.isNetworkError = true;
    throw error;
  }

  const contentType = response.headers.get('content-type') || '';
  let data;
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const message =
      (typeof data === 'object' && data?.message) ||
      (typeof data === 'string' && data) ||
      'Request failed with status ' + response.status;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const productApi = {
  /**
   * Search products with query, category filter, sorting, and pagination
   * GET /api/search?q=...&category_id=...&sort=...
   */
  async search({ q, categoryId, sort, limit = 50, offset = 0 } = {}) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (categoryId && categoryId !== 'all') params.set('category_id', categoryId);
    if (sort) params.set('sort', sort);
    if (limit) params.set('limit', limit);
    if (offset) params.set('offset', offset);

    const qs = params.toString();
    return apiRequest('/search' + (qs ? '?' + qs : ''));
  },

  /**
   * Get all products with optional filters
   * GET /api/products
   */
  async getProducts(params = {}) {
    const queryParams = new URLSearchParams();
    if (params.categoryId && params.categoryId !== 'all') {
      queryParams.set('category_id', params.categoryId);
    }
    if (params.featured) queryParams.set('featured', 'true');
    if (params.q || params.search) queryParams.set('q', params.q || params.search);
    const qs = queryParams.toString();
    return apiRequest('/products' + (qs ? '?' + qs : ''));
  },

  /**
   * Get product details and variants by ID
   * GET /api/products/:id
   */
  async getProductById(id) {
    return apiRequest('/products/' + id);
  },

  /**
   * Get all categories
   * GET /api/categories
   */
  async getCategories() {
    return apiRequest('/categories');
  },
};

export default productApi;
