/**
 * @file Fetch-based API client for the Margin application.
 * @description Provides a thin wrapper around the native fetch API with
 * automatic JSON handling, JWT auth injection, and 401 redirect logic.
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Core fetch wrapper that prepends the API base URL, injects auth headers,
 * and handles common response statuses.
 *
 * @param {string} endpoint - The API path (e.g. '/api/library').
 * @param {RequestInit} [options={}] - Standard fetch options.
 * @returns {Promise<any>} Parsed JSON response, or null for 204 responses.
 * @throws {Error} On non-OK responses with status and error detail.
 */
async function api(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;

  const headers = { ...(options.headers || {}) };

  // Set Content-Type to JSON unless the body is FormData
  // (let the browser set the multipart boundary automatically)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  // Inject auth token if present
  const token = localStorage.getItem('authToken');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, { ...options, headers });

  // Handle 401 — clear token and redirect to login
  if (response.status === 401) {
    localStorage.removeItem('authToken');
    window.location.href = '/login';
    return;
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return null;
  }

  // Handle error responses
  if (!response.ok) {
    let errorBody;
    try {
      errorBody = await response.json();
    } catch {
      errorBody = { detail: response.statusText };
    }
    const error = new Error(
      errorBody.detail || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.body = errorBody;
    throw error;
  }

  return response.json();
}

/**
 * Send a GET request.
 *
 * @param {string} endpoint - The API path.
 * @returns {Promise<any>} Parsed JSON response.
 */
api.get = (endpoint) => api(endpoint, { method: 'GET' });

/**
 * Send a POST request with a JSON body.
 *
 * @param {string} endpoint - The API path.
 * @param {any} data - The request payload (will be JSON-stringified).
 * @returns {Promise<any>} Parsed JSON response.
 */
api.post = (endpoint, data) =>
  api(endpoint, { method: 'POST', body: JSON.stringify(data) });

/**
 * Send a PATCH request with a JSON body.
 *
 * @param {string} endpoint - The API path.
 * @param {any} data - The request payload (will be JSON-stringified).
 * @returns {Promise<any>} Parsed JSON response.
 */
api.patch = (endpoint, data) =>
  api(endpoint, { method: 'PATCH', body: JSON.stringify(data) });

/**
 * Send a DELETE request.
 *
 * @param {string} endpoint - The API path.
 * @returns {Promise<any>} Parsed JSON response or null for 204.
 */
api.delete = (endpoint) => api(endpoint, { method: 'DELETE' });

/**
 * Upload a file via multipart/form-data. Does NOT set Content-Type
 * so the browser can set the correct multipart boundary.
 *
 * @param {string} endpoint - The API path.
 * @param {FormData} formData - The FormData payload.
 * @returns {Promise<any>} Parsed JSON response.
 */
api.upload = (endpoint, formData) =>
  api(endpoint, { method: 'POST', body: formData });

export { api };
