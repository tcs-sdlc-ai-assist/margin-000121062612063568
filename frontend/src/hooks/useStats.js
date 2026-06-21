/**
 * @file Custom hooks for reading stats and year-in-review data.
 * @description Wraps the /api/stats and /api/year-in-review endpoints with
 * TanStack Query for caching, loading, and error states.
 */

import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

/**
 * Fetch aggregate reading statistics for the authenticated user.
 *
 * @returns {import('@tanstack/react-query').UseQueryResult} Query result with
 *   data containing books read, pages read, streak, genre distribution, etc.
 */
export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: () => api.get('/api/stats'),
  });
}

/**
 * Fetch year-in-review data for a specific year.
 *
 * @param {number|string} year - The calendar year to retrieve.
 * @returns {import('@tanstack/react-query').UseQueryResult} Query result with
 *   monthly breakdowns, top books, and yearly totals.
 */
export function useYearInReview(year) {
  return useQuery({
    queryKey: ['year-in-review', year],
    queryFn: () => api.get(`/api/year-in-review?year=${year}`),
    enabled: !!year,
  });
}
