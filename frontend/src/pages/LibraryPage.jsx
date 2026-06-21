import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { useLibrary } from '../hooks/useLibrary';
import {
  Button,
  Card,
  EmptyState,
  SearchBar,
  Tabs,
  Skeleton,
  StatusBadge,
  ProgressRing,
} from '../components/ui/index.js';

/** Shelf filter tab definitions */
const SHELF_TABS = [
  { value: 'all', label: 'All' },
  { value: 'Want to Read', label: 'Want to Read' },
  { value: 'Reading', label: 'Reading' },
  { value: 'Finished', label: 'Finished' },
];

/** Map shelf values to StatusBadge status keys */
const shelfToStatus = {
  Reading: 'reading',
  Finished: 'finished',
  'Want to Read': 'want-to-read',
};

const PAGE_SIZE = 24;

/* ─── Book cover card ─── */
function BookCard({ entry, onClick }) {
  const status = shelfToStatus[entry.shelf] || 'want-to-read';

  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'group flex flex-col gap-2 text-left',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] rounded-card'
      )}
    >
      <div
        className={clsx(
          'relative aspect-[2/3] w-full overflow-hidden rounded-card',
          'border border-[var(--border)]',
          'bg-[var(--surface-raised)]',
          'shadow-sm',
          'transition-shadow duration-150 ease-out',
          'group-hover:shadow-md'
        )}
      >
        {entry.cover_url ? (
          <img
            src={entry.cover_url}
            alt={`Cover of ${entry.title}`}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4">
            <span className="text-center text-sm text-[var(--foreground-muted)] font-body leading-snug">
              {entry.title}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-0.5 px-0.5">
        <p className="text-sm font-medium text-[var(--foreground)] line-clamp-2 leading-snug">
          {entry.title}
        </p>
        <p className="text-xs text-[var(--foreground-muted)] line-clamp-1">
          {entry.author}
        </p>
        <StatusBadge status={status}>{entry.shelf}</StatusBadge>
      </div>
    </button>
  );
}

BookCard.propTypes = {
  entry: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
    author: PropTypes.string,
    cover_url: PropTypes.string,
    shelf: PropTypes.string,
    progress: PropTypes.number,
  }).isRequired,
  onClick: PropTypes.func.isRequired,
};

/* ─── Currently-reading hero ─── */
function ReadingHero({ entry, onContinue }) {
  return (
    <Card className="mb-8 flex flex-col sm:flex-row items-center gap-6 p-6 sm:p-8">
      {/* Cover with ambient glow */}
      <div className="relative flex-shrink-0">
        <div
          className={clsx(
            'w-28 sm:w-36 aspect-[2/3] overflow-hidden rounded-card',
            'shadow-lg shadow-lamp-500/20'
          )}
        >
          {entry.cover_url ? (
            <img
              src={entry.cover_url}
              alt={`Cover of ${entry.title}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[var(--surface-raised)] p-3">
              <span className="text-center text-xs text-[var(--foreground-muted)]">
                {entry.title}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col items-center sm:items-start gap-3 text-center sm:text-left">
        <div className="flex items-center gap-3">
          <ProgressRing progress={entry.progress || 0} size={48} strokeWidth={3} />
          <span className="text-sm text-[var(--foreground-muted)]">
            {entry.progress || 0}% complete
          </span>
        </div>

        <h2 className="text-xl font-display font-semibold text-[var(--foreground)] leading-tight">
          {entry.title}
        </h2>
        <p className="text-sm text-[var(--foreground-muted)]">{entry.author}</p>

        <Button variant="primary" size="sm" onClick={onContinue}>
          Continue reading
        </Button>
      </div>
    </Card>
  );
}

ReadingHero.propTypes = {
  entry: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
    author: PropTypes.string,
    cover_url: PropTypes.string,
    progress: PropTypes.number,
  }).isRequired,
  onContinue: PropTypes.func.isRequired,
};

/* ─── Skeleton grid for loading state ─── */
function CoverGridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton variant="cover" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

/* ─── Pagination ─── */
function Pagination({ page, total, pageSize, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Library pagination"
      className="flex items-center justify-center gap-2 pt-8"
    >
      <Button
        variant="secondary"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>

      <span className="text-sm text-[var(--foreground-muted)] px-3">
        Page {page} of {totalPages}
      </span>

      <Button
        variant="secondary"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}

Pagination.propTypes = {
  page: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  pageSize: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
};

/* ─── Book icon for empty state ─── */
function BookIcon() {
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15z" />
    </svg>
  );
}

/* ─── Main LibraryPage ─── */
export function LibraryPage() {
  const navigate = useNavigate();

  const [shelf, setShelf] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const params = useMemo(() => {
    const p = { page, page_size: PAGE_SIZE };
    if (shelf !== 'all') p.shelf = shelf;
    if (search.trim()) p.search = search.trim();
    return p;
  }, [shelf, search, page]);

  const { data, isLoading, error } = useLibrary(params);

  const entries = data?.results ?? data?.items ?? [];
  const total = data?.total ?? data?.count ?? entries.length;

  /* Find the first "Reading" entry for the hero */
  const currentlyReading = useMemo(() => {
    if (shelf !== 'all' && shelf !== 'Reading') return null;
    return entries.find((e) => e.shelf === 'Reading') || null;
  }, [entries, shelf]);

  function handleShelfChange(value) {
    setShelf(value);
    setPage(1);
  }

  function handleSearchChange(value) {
    setSearch(value);
    setPage(1);
  }

  function handleBookClick(entryId) {
    navigate(`/library/${entryId}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-semibold text-[var(--foreground)]">
          Library
        </h1>

        {/* Placeholder for BookSearchModal trigger (T17) */}
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            /* BookSearchModal will be wired in T17 */
          }}
        >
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
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add a book
        </Button>
      </div>

      {/* Currently-reading hero */}
      {!isLoading && currentlyReading && (
        <ReadingHero
          entry={currentlyReading}
          onContinue={() => handleBookClick(currentlyReading.id)}
        />
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-4 mb-6">
        <Tabs
          tabs={SHELF_TABS}
          value={shelf}
          onValueChange={handleShelfChange}
          className="flex-1"
        />
        <SearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder="Search by title or author…"
          className="w-full sm:w-72"
        />
      </div>

      {/* Error state */}
      {error && (
        <div role="alert" className="mb-6 rounded-lg border border-[var(--error)]/30 bg-[var(--error)]/5 p-4 text-sm text-[var(--error)]">
          {error.message || 'Something went wrong loading your library.'}
        </div>
      )}

      {/* Loading state */}
      {isLoading && <CoverGridSkeleton />}

      {/* Empty state */}
      {!isLoading && !error && entries.length === 0 && (
        <EmptyState
          icon={<BookIcon />}
          message="Your shelves are empty — add the book you're reading now."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                /* BookSearchModal will be wired in T17 */
              }}
            >
              Add a book
            </Button>
          }
        />
      )}

      {/* Cover grid */}
      {!isLoading && entries.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {entries.map((entry) => (
            <BookCard
              key={entry.id}
              entry={entry}
              onClick={() => handleBookClick(entry.id)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && total > PAGE_SIZE && (
        <Pagination
          page={page}
          total={total}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
