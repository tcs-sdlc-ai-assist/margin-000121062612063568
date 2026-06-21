/**
 * @file Custom hooks for library data management.
 * @description Provides React Query hooks for fetching, adding, updating,
 * and deleting library entries via the Margin API.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';

/**
 * Fetch library entries from the API.
 *
 * @param {Object} [params={}] - Query parameters.
 * @param {string} [params.shelf] - Filter by shelf (e.g. 'Reading', 'Finished').
 * @param {string} [params.tag] - Filter by tag.
 * @param {string} [params.search] - Search by title/author.
 * @param {number} [params.page] - Page number.
 * @param {number} [params.page_size] - Items per page.
 * @returns {Promise<Object>} Parsed JSON response with library entries.
 */
export async function fetchLibrary(params = {}) {
  const searchParams = new URLSearchParams();

  if (params.shelf) searchParams.set('shelf', params.shelf);
  if (params.tag) searchParams.set('tag', params.tag);
  if (params.search) searchParams.set('search', params.search);
  if (params.page) searchParams.set('page', String(params.page));
  if (params.page_size) searchParams.set('page_size', String(params.page_size));

  const query = searchParams.toString();
  const endpoint = query ? `/api/library?${query}` : '/api/library';

  return api.get(endpoint);
}

/**
 * React Query hook for fetching library entries.
 *
 * @param {Object} [params={}] - Query parameters forwarded to fetchLibrary.
 * @returns {{ data: any, isLoading: boolean, error: Error | null }}
 */
export function useLibrary(params = {}) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['library', params],
    queryFn: () => fetchLibrary(params),
  });

  return { data, isLoading, error };
}

/**
 * Mutation hook to add a new entry to the library.
 * Invalidates the ['library'] query on success.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useAddToLibrary() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (entry) => api.post('/api/library', entry),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });
}

/**
 * Mutation hook to update an existing library entry.
 * Invalidates the ['library'] query on success.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useUpdateEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ entryId, ...data }) =>
      api.patch(`/api/library/${entryId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });
}

/**
 * Mutation hook to delete a library entry.
 * Invalidates the ['library'] query on success.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useDeleteEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (entryId) => api.delete(`/api/library/${entryId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });
}
