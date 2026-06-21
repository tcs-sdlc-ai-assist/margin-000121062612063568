import { useState } from 'react';
import PropTypes from 'prop-types';
import { Modal, Button, FormField } from '../ui/index.js';
import { useLogSession } from '../../hooks/useBookDetail';

/**
 * Bottom-sheet style modal for logging a reading session.
 * Collects current page, pages read, and minutes spent.
 */
export function LogSessionSheet({ open, onOpenChange, entryId, bookTitle }) {
  const [currentPage, setCurrentPage] = useState('');
  const [pagesRead, setPagesRead] = useState('');
  const [minutes, setMinutes] = useState('');

  const logSession = useLogSession(entryId);

  function resetForm() {
    setCurrentPage('');
    setPagesRead('');
    setMinutes('');
  }

  async function handleSave(e) {
    e.preventDefault();

    try {
      await logSession.mutateAsync({
        entry_id: entryId,
        current_page: currentPage ? Number(currentPage) : undefined,
        pages_read: pagesRead ? Number(pagesRead) : undefined,
        minutes: minutes ? Number(minutes) : undefined,
      });
      resetForm();
      onOpenChange(false);
    } catch {
      // Error is surfaced via logSession.isError
    }
  }

  function handleOpenChange(nextOpen) {
    if (!nextOpen) {
      resetForm();
    }
    onOpenChange(nextOpen);
  }

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title={bookTitle ? `Log session — ${bookTitle}` : 'Log a session'}
    >
      <form onSubmit={handleSave} className="flex flex-col gap-4">
        <FormField
          label="Current page"
          name="currentPage"
          type="number"
          min="0"
          value={currentPage}
          onChange={(e) => setCurrentPage(e.target.value)}
          placeholder="e.g. 142"
        />

        <FormField
          label="Pages read"
          name="pagesRead"
          type="number"
          min="0"
          value={pagesRead}
          onChange={(e) => setPagesRead(e.target.value)}
          placeholder="e.g. 30"
        />

        <FormField
          label="Minutes"
          name="minutes"
          type="number"
          min="0"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          placeholder="e.g. 45"
        />

        {logSession.isError && (
          <p className="text-[var(--error)] text-sm" role="alert">
            Failed to save session. Please try again.
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          loading={logSession.isPending}
          disabled={logSession.isPending}
          className="mt-2"
        >
          Save session
        </Button>
      </form>
    </Modal>
  );
}

LogSessionSheet.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  entryId: PropTypes.string.isRequired,
  bookTitle: PropTypes.string,
};
