/**
 * @file Custom hooks for book detail data management.
 * @description Provides React Query hooks for fetching a single library entry,
 * its highlights, logging reading sessions, adding highlights, and updating entries.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';

/**
 * Fetch a single library entry by ID.
 *
 * @param {string} entryId - The library entry ID.
 * @returns {import('@tanstack/react-query').UseQueryResult} Query result with
 *   the full book/entry data.
 */
export function useBookDetail(entryId) {
  return useQuery({
    queryKey: ['library', entryId],
    queryFn: () => api.get(`/api/library/${entryId}`),
    enabled: !!entryId,
  });
}

/**
 * Fetch highlights for a library entry.
 *
 * @param {string} entryId - The library entry ID.
 * @returns {import('@tanstack/react-query').UseQueryResult} Query result with
 *   an array of highlight objects.
 */
export function useHighlights(entryId) {
  return useQuery({
    queryKey: ['highlights', entryId],
    queryFn: () => api.get(`/api/library/${entryId}/highlights`),
    enabled: !!entryId,
  });
}

/**
 * Mutation hook to log a reading session.
 * Invalidates the library entry cache on success so progress updates.
 *
 * @param {string} entryId - The library entry ID to invalidate on success.
 * @returns {import('@tanstack/react-query').UseMutationResult} Mutation result
 *   with mutate/mutateAsync, isPending, isError, etc.
 */
export function useLogSession(entryId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => api.post('/api/sessions', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library', entryId] });
    },
  });
}

/**
 * Mutation hook to add a highlight to a library entry.
 * Invalidates the highlights cache on success.
 *
 * @param {string} entryId - The library entry ID.
 * @returns {import('@tanstack/react-query').UseMutationResult} Mutation result.
 */
export function useAddHighlight(entryId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => api.post(`/api/library/${entryId}/highlights`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['highlights', entryId] });
    },
  });
}

/**
 * Mutation hook to update a library entry (e.g. rating, notes, tags).
 * Invalidates both the single-entry and list caches on success.
 *
 * @param {string} entryId - The library entry ID.
 * @returns {import('@tanstack/react-query').UseMutationResult} Mutation result.
 */
export function useUpdateEntry(entryId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => api.patch(`/api/library/${entryId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library', entryId] });
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });
}
