/**
 * @file Custom hooks for reading and updating reading goals.
 * @description Wraps the /api/goals/{year} endpoint with TanStack Query
 * for caching, mutations, and automatic cache invalidation.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';

/**
 * Fetch the reading goal for a specific year.
 *
 * @param {number|string} year - The calendar year.
 * @returns {import('@tanstack/react-query').UseQueryResult} Query result with
 *   goal data (books target, pages target, progress).
 */
export function useGoal(year) {
  return useQuery({
    queryKey: ['goals', year],
    queryFn: () => api.get(`/api/goals/${year}`),
    enabled: !!year,
  });
}

/**
 * Mutation hook to update (PATCH) the reading goal for a specific year.
 * On success, invalidates both the goal cache and the stats cache.
 *
 * @param {number|string} year - The calendar year to update.
 * @returns {import('@tanstack/react-query').UseMutationResult} Mutation result
 *   with mutate/mutateAsync, isLoading, isError, etc.
 */
export function useUpdateGoal(year) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => api.patch(`/api/goals/${year}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals', year] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}
