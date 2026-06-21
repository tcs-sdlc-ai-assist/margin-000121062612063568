/**
 * @file Zustand authentication store for the Margin application.
 * @description Manages user authentication state including login, registration,
 * logout, and user profile fetching. Persists the JWT token in localStorage
 * under the key 'authToken'.
 */

import { create } from 'zustand';
import { api } from '../services/api';

/**
 * @typedef {Object} User
 * @property {number} user_id - The user's unique identifier.
 * @property {string} email - The user's email address.
 * @property {string} created_at - ISO 8601 timestamp of account creation.
 */

/**
 * @typedef {Object} AuthState
 * @property {User|null} user - The currently authenticated user, or null.
 * @property {string|null} token - The JWT access token, or null.
 * @property {boolean} isAuthenticated - Whether the user is authenticated.
 * @property {function} login - Authenticate with email and password.
 * @property {function} register - Register a new account.
 * @property {function} logout - Clear authentication state.
 * @property {function} fetchUser - Fetch the current user's profile.
 * @property {function} initialize - Restore auth state from stored token.
 */

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('authToken') || null,

  /** @returns {boolean} Whether a token is present. */
  get isAuthenticated() {
    return !!this.token;
  },

  /**
   * Authenticate with email and password.
   * Stores the token in localStorage and state, then fetches the user profile.
   *
   * @param {string} email - User email.
   * @param {string} password - User password.
   * @returns {Promise<void>}
   * @throws {Error} On invalid credentials or network failure.
   */
  login: async (email, password) => {
    const data = await api.post('/api/auth/login', { email, password });
    const token = data.access_token;
    localStorage.setItem('authToken', token);
    set({ token });

    // Fetch user profile after successful login
    try {
      const user = await api.get('/api/auth/me');
      set({ user });
    } catch (err) {
      // Token was just issued so this shouldn't fail, but handle gracefully
      console.error('Failed to fetch user profile after login:', err);
    }
  },

  /**
   * Register a new user account.
   * Does NOT auto-login — the caller should redirect to login on success.
   *
   * @param {string} email - User email.
   * @param {string} password - User password.
   * @returns {Promise<{user_id: number, email: string}>} The created user info.
   * @throws {Error} On validation or conflict errors.
   */
  register: async (email, password) => {
    const result = await api.post('/api/auth/register', { email, password });
    return result;
  },

  /**
   * Clear authentication state and remove the token from localStorage.
   */
  logout: () => {
    localStorage.removeItem('authToken');
    set({ token: null, user: null });
  },

  /**
   * Fetch the current user's profile from the API.
   * Updates the user state on success.
   *
   * @returns {Promise<void>}
   * @throws {Error} On unauthorized or network failure.
   */
  fetchUser: async () => {
    const user = await api.get('/api/auth/me');
    set({ user });
  },

  /**
   * Initialize auth state on app startup.
   * If a token exists in state, attempts to fetch the user profile.
   * On failure (e.g. expired token), clears the token.
   *
   * @returns {Promise<void>}
   */
  initialize: async () => {
    const { token } = get();
    if (!token) {
      return;
    }

    try {
      const user = await api.get('/api/auth/me');
      set({ user });
    } catch {
      // Token is invalid or expired — clear it
      localStorage.removeItem('authToken');
      set({ token: null, user: null });
    }
  },
}));
