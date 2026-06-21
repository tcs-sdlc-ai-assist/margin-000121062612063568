/**
 * @file Custom hooks for reminder preferences management.
 * @description Provides useReminderPreferences (query) and useUpdateReminder (mutation)
 * backed by TanStack React Query and the Margin API client.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';

const REMINDERS_KEY = ['reminders'];

/**
 * Fetch the current user's reminder preferences.
 *
 * @returns {import('@tanstack/react-query').UseQueryResult} Query result with
 *   data shaped as { hour: number, method: 'email' | 'web_push' }.
 */
export function useReminderPreferences() {
  return useQuery({
    queryKey: REMINDERS_KEY,
    queryFn: () => api.get('/api/reminders/preferences'),
  });
}

/**
 * Mutation to update reminder preferences.
 * Invalidates the ['reminders'] query on success so the UI stays in sync.
 *
 * @returns {import('@tanstack/react-query').UseMutationResult}
 */
export function useUpdateReminder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (preferences) => api.post('/api/reminders/preferences', preferences),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REMINDERS_KEY });
    },
  });
}
