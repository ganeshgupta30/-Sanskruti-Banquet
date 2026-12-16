/* ==========================================================================
   Sanskruti Banquet — Shared REST API Client
   Connects the frontend and Admin Dashboard to the Spring Boot /api/v1 backend.
   ========================================================================== */

const API_BASE_URL =
  window.SANSKRUTI_API_BASE ||
  (window.location.protocol.startsWith('http') &&
  (window.location.port === '8080' || window.location.port === '')
    ? `${window.location.origin}/api/v1`
    : 'http://localhost:8080/api/v1');
const ADMIN_TOKEN_KEY = 'sanskruti_admin_jwt';

class ApiError extends Error {
  constructor(message, { status = 0, fieldErrors = null, isNetworkError = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.isNetworkError = isNetworkError;
  }
}

function getAuthToken() {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY);
}

function setAuthToken(token) {
  if (token) {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

async function apiRequest(path, { method = 'GET', body = null, auth = false, timeoutMs = 15000 } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== null) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });
  } catch (err) {
    clearTimeout(timer);
    throw new ApiError(
      'Unable to reach the server right now. Please ensure the Spring Boot backend is running on port 8080.',
      { isNetworkError: true }
    );
  }
  clearTimeout(timer);

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || (payload && payload.success === false)) {
    const message = (payload && payload.message) || `Request failed (${response.status})`;
    const fieldErrors =
      payload && payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)
        ? payload.data
        : null;
    throw new ApiError(message, { status: response.status, fieldErrors });
  }

  return payload ? payload.data : null;
}

const BanquetAPI = {
  getBaseUrl: () => API_BASE_URL,
  getToken: getAuthToken,
  setToken: setAuthToken,

  // Public Catalog & Availability
  checkHealth: () => apiRequest('/health'),
  checkBookingAvailability: (date) =>
    apiRequest(`/bookings/availability?date=${encodeURIComponent(date)}`),
  getGallery: (category) =>
    apiRequest(category && category !== 'All' ? `/gallery?category=${encodeURIComponent(category)}` : '/gallery'),
  getMenu: () => apiRequest('/menu'),
  getPackages: () => apiRequest('/packages'),

  // Public Submissions
  submitBooking: (data) => apiRequest('/bookings', { method: 'POST', body: data }),
  submitAppointment: (data) => apiRequest('/appointments', { method: 'POST', body: data }),
  submitContact: (data) => apiRequest('/contacts', { method: 'POST', body: data }),

  // Admin Auth
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials }),
  getAdminProfile: () => apiRequest('/auth/me', { auth: true }),

  // Admin Bookings
  getBookings: (status = '', page = 0, size = 50) => {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    if (status) query.set('status', status);
    return apiRequest(`/bookings?${query.toString()}`, { auth: true });
  },
  updateBookingStatus: (id, data) =>
    apiRequest(`/bookings/${id}/status`, { method: 'PATCH', body: data, auth: true }),
  deleteBooking: (id) => apiRequest(`/bookings/${id}`, { method: 'DELETE', auth: true }),

  // Admin Appointments
  getAppointments: (status = '', page = 0, size = 50) => {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    if (status) query.set('status', status);
    return apiRequest(`/appointments?${query.toString()}`, { auth: true });
  },
  updateAppointmentStatus: (id, data) =>
    apiRequest(`/appointments/${id}/status`, { method: 'PATCH', body: data, auth: true }),
  deleteAppointment: (id) => apiRequest(`/appointments/${id}`, { method: 'DELETE', auth: true }),

  // Admin Contacts
  getContacts: (status = '', page = 0, size = 50) => {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    if (status) query.set('status', status);
    return apiRequest(`/contacts?${query.toString()}`, { auth: true });
  },
  updateContact: (id, data) => apiRequest(`/contacts/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteContact: (id) => apiRequest(`/contacts/${id}`, { method: 'DELETE', auth: true }),

  // Admin Menu
  getAdminMenuCategories: () => apiRequest('/menu/admin/categories', { auth: true }),
  createMenuCategory: (data) => apiRequest('/menu/categories', { method: 'POST', body: data, auth: true }),
  deleteMenuCategory: (id) => apiRequest(`/menu/categories/${id}`, { method: 'DELETE', auth: true }),
  createMenuItem: (data) => apiRequest('/menu/items', { method: 'POST', body: data, auth: true }),
  updateMenuItem: (id, data) => apiRequest(`/menu/items/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteMenuItem: (id) => apiRequest(`/menu/items/${id}`, { method: 'DELETE', auth: true }),

  // Admin Packages
  getAdminPackages: () => apiRequest('/packages/admin', { auth: true }),
  createPackage: (data) => apiRequest('/packages', { method: 'POST', body: data, auth: true }),
  updatePackage: (id, data) => apiRequest(`/packages/${id}`, { method: 'PUT', body: data, auth: true }),
  deletePackage: (id) => apiRequest(`/packages/${id}`, { method: 'DELETE', auth: true }),

  // Admin Gallery
  getAdminGallery: () => apiRequest('/gallery/admin', { auth: true }),
  createGalleryItem: (data) => apiRequest('/gallery', { method: 'POST', body: data, auth: true }),
  updateGalleryItem: (id, data) => apiRequest(`/gallery/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteGalleryItem: (id) => apiRequest(`/gallery/${id}`, { method: 'DELETE', auth: true })
};
