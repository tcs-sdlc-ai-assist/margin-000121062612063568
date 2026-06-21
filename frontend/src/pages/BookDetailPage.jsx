import { useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import {
  Button,
  Card,
  StatusBadge,
  Skeleton,
  ProgressRing,
} from '../components/ui/index.js';
import {
  useBookDetail,
  useHighlights,
  useUpdateEntry,
  useAddHighlight,
} from '../hooks/useBookDetail';
import { LogSessionSheet } from '../components/features/LogSessionSheet';

/* ─── Star icon (inline SVG, 1.5px stroke) ─── */
function StarIcon({ filled, className }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill={filled ? 'var(--lamp)' : 'none'}
      stroke={filled ? 'var(--lamp)' : 'currentColor'}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

StarIcon.propTypes = {
  filled: PropTypes.bool,
  className: PropTypes.string,
};

/* ─── Rating stars ─── */
function RatingStars({ rating = 0, onRate }) {
  return (
    <div className="flex items-center gap-0.5" role="group" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onRate(star)}
          className="p-0.5 rounded transition-colors duration-150 hover:bg-[var(--surface-raised)] focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:outline-none min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
          aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
        >
          <StarIcon filled={star <= rating} />
        </button>
      ))}
    </div>
  );
}

RatingStars.propTypes = {
  rating: PropTypes.number,
  onRate: PropTypes.func.isRequired,
};

/* ─── Highlight item ─── */
function HighlightItem({ highlight }) {
  return (
    <blockquote className="border-l-2 border-lamp-500 pl-4 py-2">
      <p className="text-[var(--foreground)] font-quote text-sm leading-relaxed italic">
        {highlight.text}
      </p>
      {highlight.page && (
        <cite className="text-xs text-[var(--foreground-muted)] not-italic mt-1 block">
          Page {highlight.page}
        </cite>
      )}
    </blockquote>
  );
}

HighlightItem.propTypes = {
  highlight: PropTypes.shape({
    text: PropTypes.string.isRequired,
    page: PropTypes.number,
  }).isRequired,
};

/* ─── Loading skeleton ─── */
function DetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 flex flex-col items-center gap-4">
        <Skeleton variant="cover" className="w-48" />
        <Skeleton variant="text" className="w-24 h-6" />
      </div>
      <div className="lg:col-span-2 flex flex-col gap-4">
        <Skeleton variant="text" className="w-3/4 h-8" />
        <Skeleton variant="text" className="w-1/2 h-5" />
        <Skeleton variant="text" className="w-20 h-6" />
        <Skeleton variant="text" className="w-32 h-6" />
        <Skeleton variant="text" className="w-full h-24" />
      </div>
    </div>
  );
}

/* ─── Main page component ─── */
export function BookDetailPage() {
  const { entryId } = useParams();
  const { data: entry, isLoading, error, refetch } = useBookDetail(entryId);
  const {
    data: highlightsData,
    isLoading: highlightsLoading,
  } = useHighlights(entryId);
  const updateEntry = useUpdateEntry(entryId);
  const addHighlight = useAddHighlight(entryId);

  const [sessionOpen, setSessionOpen] = useState(false);
  const [noteValue, setNoteValue] = useState(null);
  const [highlightText, setHighlightText] = useState('');
  const [highlightPage, setHighlightPage] = useState('');
  const [showAddHighlight, setShowAddHighlight] = useState(false);

  const highlights = Array.isArray(highlightsData)
    ? highlightsData
    : highlightsData?.results || [];

  const handleNoteBlur = useCallback(() => {
    if (noteValue !== null && noteValue !== (entry?.notes || '')) {
      updateEntry.mutate({ notes: noteValue });
    }
  }, [noteValue, entry?.notes, updateEntry]);

  function handleRate(rating) {
    updateEntry.mutate({ rating });
  }

  async function handleAddHighlight(e) {
    e.preventDefault();
    if (!highlightText.trim()) return;

    try {
      await addHighlight.mutateAsync({
        text: highlightText.trim(),
        page: highlightPage ? Number(highlightPage) : undefined,
      });
      setHighlightText('');
      setHighlightPage('');
      setShowAddHighlight(false);
    } catch {
      // Error surfaced via addHighlight.isError
    }
  }

  /* ─── Shelf label mapping ─── */
  function shelfToStatus(shelf) {
    if (!shelf) return 'want-to-read';
    const lower = shelf.toLowerCase().replace(/\s+/g, '-');
    if (lower === 'reading' || lower === 'currently-reading') return 'reading';
    if (lower === 'finished' || lower === 'read') return 'finished';
    return 'want-to-read';
  }

  /* ─── Progress calculation ─── */
  function calcProgress() {
    if (!entry) return 0;
    if (entry.progress != null) return entry.progress;
    if (entry.current_page && entry.total_pages) {
      return Math.round((entry.current_page / entry.total_pages) * 100);
    }
    return 0;
  }

  /* ─── Error state ─── */
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
        <p className="text-[var(--error)] text-base">
          {error.message || 'Failed to load book details.'}
        </p>
        <Button variant="secondary" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link
          to="/library"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors duration-150"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Library
        </Link>
        {!isLoading && entry && (
          <h1 className="font-display text-2xl font-semibold text-[var(--foreground)] truncate">
            {entry.title}
          </h1>
        )}
      </div>

      {/* Loading */}
      {isLoading && <DetailSkeleton />}

      {/* Content */}
      {!isLoading && entry && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left column — cover + progress */}
            <div className="lg:col-span-1 flex flex-col items-center gap-4">
              <div className="relative">
                {entry.cover_url ? (
                  <img
                    src={entry.cover_url}
                    alt={`Cover of ${entry.title}`}
                    className="w-48 rounded-card shadow-md object-cover aspect-[2/3]"
                  />
                ) : (
                  <div className="w-48 aspect-[2/3] rounded-card bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center">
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
                      className="text-[var(--foreground-muted)]"
                    >
                      <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
                    </svg>
                  </div>
                )}
                {/* Spine shadow */}
                <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/10 to-transparent rounded-l-card pointer-events-none" />
              </div>

              <ProgressRing progress={calcProgress()} size={72} strokeWidth={5} />
              <span className="text-sm font-medium text-[var(--foreground-muted)]">
                {calcProgress()}% complete
              </span>
            </div>

            {/* Right column — details */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              {/* Title & author */}
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--foreground)]">
                  {entry.title}
                </h2>
                <p className="text-[var(--foreground-muted)] text-base mt-1">
                  {entry.author}
                </p>
              </div>

              {/* Status */}
              <div>
                <StatusBadge status={shelfToStatus(entry.shelf)}>
                  {entry.shelf}
                </StatusBadge>
              </div>

              {/* Rating */}
              <div>
                <p className="text-sm font-medium text-[var(--foreground)] mb-1">
                  Rating
                </p>
                <RatingStars
                  rating={entry.rating || 0}
                  onRate={handleRate}
                />
              </div>

              {/* Private note */}
              <div>
                <label
                  htmlFor="private-note"
                  className="text-sm font-medium text-[var(--foreground)] block mb-1"
                >
                  Private note
                </label>
                <textarea
                  id="private-note"
                  rows={3}
                  value={noteValue !== null ? noteValue : entry.notes || ''}
                  onChange={(e) => setNoteValue(e.target.value)}
                  onBlur={handleNoteBlur}
                  placeholder="Add a private note…"
                  className={clsx(
                    'w-full bg-[var(--surface)] border border-[var(--border)] rounded-lg px-4 py-2.5',
                    'text-[var(--foreground)] placeholder:text-[var(--foreground-muted)]',
                    'focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-transparent',
                    'transition-colors duration-150 ease-out resize-none'
                  )}
                />
              </div>

              {/* Tags */}
              {entry.tags && entry.tags.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)] mb-2">
                    Tags
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-full bg-[var(--surface-raised)] px-2.5 py-0.5 text-xs font-medium text-[var(--foreground-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Metadata */}
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--foreground-muted)]">
                {entry.total_pages && (
                  <span>{entry.total_pages} pages</span>
                )}
                {entry.source && (
                  <span>Source: {entry.source}</span>
                )}
              </div>

              {/* Log session button */}
              <div>
                <Button
                  variant="primary"
                  onClick={() => setSessionOpen(true)}
                >
                  Log a session
                </Button>
              </div>
            </div>
          </div>

          {/* Highlights section */}
          <Card className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-[var(--foreground)]">
                Highlights
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAddHighlight((v) => !v)}
              >
                {showAddHighlight ? 'Cancel' : 'Add highlight'}
              </Button>
            </div>

            {showAddHighlight && (
              <form
                onSubmit={handleAddHighlight}
                className="flex flex-col gap-3 mb-6 p-4 rounded-lg border border-[var(--border)] bg-[var(--surface)]"
              >
                <textarea
                  value={highlightText}
                  onChange={(e) => setHighlightText(e.target.value)}
                  placeholder="Paste or type a highlight…"
                  rows={3}
                  aria-label="Highlight text"
                  className={clsx(
                    'w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-4 py-2.5',
                    'text-[var(--foreground)] placeholder:text-[var(--foreground-muted)]',
                    'focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-transparent',
                    'transition-colors duration-150 ease-out resize-none'
                  )}
                />
                <div className="flex items-end gap-3">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="highlight-page"
                      className="text-xs font-medium text-[var(--foreground-muted)]"
                    >
                      Page (optional)
                    </label>
                    <input
                      id="highlight-page"
                      type="number"
                      min="0"
                      value={highlightPage}
                      onChange={(e) => setHighlightPage(e.target.value)}
                      className={clsx(
                        'w-24 bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2',
                        'text-sm text-[var(--foreground)]',
                        'focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-transparent',
                        'transition-colors duration-150 ease-out'
                      )}
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    loading={addHighlight.isPending}
                    disabled={addHighlight.isPending || !highlightText.trim()}
                  >
                    Save
                  </Button>
                </div>
                {addHighlight.isError && (
                  <p className="text-[var(--error)] text-sm" role="alert">
                    Failed to add highlight.
                  </p>
                )}
              </form>
            )}

            {highlightsLoading && (
              <div className="flex flex-col gap-3">
                <Skeleton variant="text" className="h-12" />
                <Skeleton variant="text" className="h-12" />
              </div>
            )}

            {!highlightsLoading && highlights.length === 0 && (
              <p className="text-[var(--foreground-muted)] text-sm py-4 text-center">
                No highlights yet.
              </p>
            )}

            {!highlightsLoading && highlights.length > 0 && (
              <div className="flex flex-col gap-4">
                {highlights.map((h, idx) => (
                  <HighlightItem
                    key={h.id || idx}
                    highlight={h}
                  />
                ))}
              </div>
            )}
          </Card>

          {/* Log session sheet */}
          <LogSessionSheet
            open={sessionOpen}
            onOpenChange={setSessionOpen}
            entryId={entryId}
            bookTitle={entry.title}
          />
        </>
      )}
    </div>
  );
}
