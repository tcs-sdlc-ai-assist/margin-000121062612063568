import { useState } from 'react';
import PropTypes from 'prop-types';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { Modal, Button, SearchBar, EmptyState, LoadingSpinner } from '../ui/index.js';

/**
 * Modal for searching books and adding them to the user's library.
 */
export function BookSearchModal({ open, onOpenChange }) {
  const [query, setQuery] = useState('');
  const queryClient = useQueryClient();

  const {
    data: results,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['bookSearch', query],
    queryFn: () => api.get(`/api/books/search?q=${encodeURIComponent(query)}`),
    enabled: query.length > 0,
  });

  const addToLibrary = useMutation({
    mutationFn: (bookId) =>
      api.post('/api/library', { book_id: bookId, shelf: 'Want to Read' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
    },
  });

  function handleOpenChange(nextOpen) {
    if (!nextOpen) {
      setQuery('');
    }
    onOpenChange(nextOpen);
  }

  const books = results?.results || results || [];
  const hasQuery = query.length > 0;
  const isEmpty = hasQuery && !isLoading && !error && books.length === 0;

  return (
    <Modal open={open} onOpenChange={handleOpenChange} title="Search books">
      <div className="flex flex-col gap-4">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by title or author…"
        />

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="md" />
          </div>
        )}

        {error && (
          <p className="text-[var(--error)] text-sm text-center py-4" role="alert">
            Something went wrong. Please try again.
          </p>
        )}

        {isEmpty && (
          <EmptyState
            icon={
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            }
            message="No books found"
          />
        )}

        {!isLoading && !error && books.length > 0 && (
          <ul className="flex flex-col gap-2 max-h-80 overflow-y-auto" role="list">
            {books.map((book) => (
              <li
                key={book.id || book.book_id}
                className="flex items-center gap-3 p-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-raised)] transition-colors duration-150"
              >
                {book.cover_url ? (
                  <img
                    src={book.cover_url}
                    alt={`Cover of ${book.title}`}
                    className="w-10 h-14 rounded object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-14 rounded bg-[var(--surface-raised)] flex items-center justify-center flex-shrink-0">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="text-[var(--foreground-muted)]"
                    >
                      <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
                    </svg>
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--foreground)] truncate">
                    {book.title}
                  </p>
                  <p className="text-xs text-[var(--foreground-muted)] truncate">
                    {book.author}
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => addToLibrary.mutate(book.id || book.book_id)}
                  loading={
                    addToLibrary.isPending &&
                    addToLibrary.variables === (book.id || book.book_id)
                  }
                  disabled={addToLibrary.isPending}
                  className="flex-shrink-0"
                >
                  Add
                </Button>
              </li>
            ))}
          </ul>
        )}

        {addToLibrary.isError && (
          <p className="text-[var(--error)] text-sm text-center" role="alert">
            Failed to add book. Please try again.
          </p>
        )}
      </div>
    </Modal>
  );
}

BookSearchModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
};
