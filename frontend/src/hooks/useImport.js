/**
 * @file Custom hook for Goodreads CSV import.
 * @description Provides useImportGoodreads — a TanStack React Query mutation
 * that uploads a CSV file via multipart/form-data.
 */

import { useMutation } from '@tanstack/react-query';
import { api } from '../services/api';

/**
 * Mutation hook to import a Goodreads CSV export.
 * Creates a FormData payload with the file and uploads it via api.upload.
 *
 * @returns {{ mutate: Function, isLoading: boolean, data: any, error: Error|null }}
 */
export function useImportGoodreads() {
  const mutation = useMutation({
    mutationFn: (file) => {
      const formData = new FormData();
      formData.append('file', file);
      return api.upload('/api/import/goodreads', formData);
    },
  });

  return {
    mutate: mutation.mutate,
    isLoading: mutation.isPending,
    data: mutation.data ?? null,
    error: mutation.error ?? null,
    reset: mutation.reset,
  };
}
