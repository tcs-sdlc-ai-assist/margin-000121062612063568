import { useState, useRef, useCallback, useId } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { Button, Card, LoadingSpinner } from '../components/ui/index.js';
import { useImportGoodreads } from '../hooks/useImport';

export function ImportPage() {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const fileInputId = useId();

  const { mutate, isLoading, data, error, reset } = useImportGoodreads();

  const handleFileChange = useCallback((e) => {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    reset();
  }, [reset]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      const dropped = e.dataTransfer.files?.[0];
      if (dropped && dropped.name.endsWith('.csv')) {
        setFile(dropped);
        reset();
      }
    },
    [reset]
  );

  function handleImport() {
    if (!file) return;
    mutate(file);
  }

  function handleRetry() {
    reset();
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
      <h1 className="text-3xl font-display font-semibold text-[var(--foreground)] tracking-tight">
        Import from Goodreads
      </h1>

      {/* ── Instructions ── */}
      <Card>
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
          How to export your Goodreads library
        </h2>

        <ol className="list-decimal list-inside space-y-2 text-sm text-[var(--foreground-muted)]">
          <li>
            Go to{' '}
            <span className="text-[var(--foreground)] font-medium">
              Goodreads &rarr; My Books &rarr; Import/Export
            </span>
          </li>
          <li>
            Click{' '}
            <span className="text-[var(--foreground)] font-medium">
              Export Library
            </span>
          </li>
          <li>Upload the CSV file below</li>
        </ol>
      </Card>

      {/* ── Upload ── */}
      <Card>
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
          Upload CSV
        </h2>

        {/* Dropzone */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Drop CSV file here or click to browse"
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={clsx(
            'flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors duration-150 ease-out',
            dragOver
              ? 'border-lamp-500 bg-lamp-500/5'
              : 'border-[var(--border)] hover:border-[var(--foreground-muted)]'
          )}
        >
          {/* Upload icon */}
          <svg
            className="h-8 w-8 text-[var(--foreground-muted)]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>

          <p className="text-sm text-[var(--foreground-muted)]">
            {file ? (
              <span className="text-[var(--foreground)] font-medium">
                {file.name}
              </span>
            ) : (
              'Drag & drop your CSV file here, or click to browse'
            )}
          </p>

          <input
            ref={fileInputRef}
            id={fileInputId}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Select CSV file"
          />
        </div>

        <div className="mt-5 flex items-center gap-3">
          <Button
            variant="primary"
            disabled={!file || isLoading}
            loading={isLoading}
            onClick={handleImport}
          >
            Import
          </Button>

          {isLoading && (
            <span className="text-sm text-[var(--foreground-muted)]">
              Importing your library…
            </span>
          )}
        </div>
      </Card>

      {/* ── Results ── */}
      {data && !error && (
        <Card>
          <div className="flex items-start gap-3">
            <svg
              className="h-5 w-5 text-[var(--success)] mt-0.5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <p className="text-sm text-[var(--foreground)]" role="status">
              Imported{' '}
              <span className="font-semibold">{data.imported ?? 0}</span>{' '}
              books, skipped{' '}
              <span className="font-semibold">{data.skipped ?? 0}</span>{' '}
              duplicates.
            </p>
          </div>
        </Card>
      )}

      {error && (
        <Card className="border-[var(--error)]">
          <div className="flex flex-col gap-3">
            <p className="text-sm text-[var(--error)]" role="alert">
              {error.message || 'Something went wrong during import.'}
            </p>
            <Button variant="secondary" size="sm" onClick={handleRetry}>
              Try again
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

ImportPage.propTypes = {};
