const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

/**
 * Universal fetch wrapper for RK Mart API
 */
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('rkmart_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const normalizedBase = API_BASE_URL.replace(/\/+$/, '');
  const normalizedEndpoint = endpoint.replace(/^\/+/, '');
  const url = `${normalizedBase}/${normalizedEndpoint}`;

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (networkError) {
    const error = new Error('Network error: Unable to connect to the backend server. Please verify the API is running at ' + API_BASE_URL);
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
      `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authApi = {
  /**
   * Register a new user
   * POST /api/auth/register
   * @param {{ phone: string, password: string, name?: string, email?: string }} payload
   */
  async register({ phone, password, name, email }) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        phone: String(phone).trim(),
        password: String(password),
        name: name && String(name).trim() ? String(name).trim() : null,
        email: email && String(email).trim() ? String(email).trim() : null,
      }),
    });
  },

  /**
   * Log in an existing user
   * POST /api/auth/login
   * @param {{ phone: string, password: string }} payload
   */
  async login({ phone, password }) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        phone: String(phone).trim(),
        password: String(password),
      }),
    });
  },

  /**
   * Fetch currently authenticated user profile & addresses
   * GET /api/user/profile
   */
  async getProfile() {
    return apiRequest('/user/profile', {
      method: 'GET',
    });
  },
};

export default authApi;
