import { useState, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  Card,
  Button,
  FormField,
  Skeleton,
  EmptyState,
  ProgressRing,
} from '../components/ui/index.js';
import { useGoal, useUpdateGoal } from '../hooks/useGoals';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Build a list of selectable years (current year + 4 previous).
 *
 * @returns {number[]}
 */
function getYearOptions() {
  const years = [];
  for (let y = CURRENT_YEAR; y >= CURRENT_YEAR - 4; y--) {
    years.push(y);
  }
  return years;
}

/**
 * Year selector — a row of buttons to pick the active year.
 */
function YearSelector({ value, onChange }) {
  const years = useMemo(() => getYearOptions(), []);

  return (
    <div className="flex flex-wrap gap-2">
      {years.map((y) => (
        <button
          key={y}
          type="button"
          onClick={() => onChange(y)}
          className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors duration-150 ease-out min-h-[44px] ${
            y === value
              ? 'bg-lamp-500 text-white'
              : 'border border-[var(--border)] text-[var(--foreground-muted)] hover:bg-[var(--surface-raised)]'
          }`}
        >
          {y}
        </button>
      ))}
    </div>
  );
}

YearSelector.propTypes = {
  value: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
};

/**
 * GoalForm — editable fields for books target and pages target with
 * an update/create button.
 */
function GoalForm({ goal, year, isNew }) {
  const [booksTarget, setBooksTarget] = useState(
    goal?.booksTarget ?? 12
  );
  const [pagesTarget, setPagesTarget] = useState(
    goal?.pagesTarget ?? 3600
  );

  const updateGoal = useUpdateGoal(year);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      updateGoal.mutate({
        booksTarget: Number(booksTarget),
        pagesTarget: Number(pagesTarget),
      });
    },
    [booksTarget, pagesTarget, updateGoal]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FormField
        label="Books target"
        name="booksTarget"
        type="number"
        min={1}
        value={booksTarget}
        onChange={(e) => setBooksTarget(e.target.value)}
        required
      />
      <FormField
        label="Pages target"
        name="pagesTarget"
        type="number"
        min={1}
        value={pagesTarget}
        onChange={(e) => setPagesTarget(e.target.value)}
        required
      />
      <Button
        type="submit"
        loading={updateGoal.isPending}
        disabled={updateGoal.isPending}
      >
        {isNew ? 'Set Goal' : 'Update Goal'}
      </Button>
      {updateGoal.isError && (
        <p className="text-[var(--error)] text-sm" role="alert">
          {updateGoal.error?.message || 'Failed to update goal.'}
        </p>
      )}
      {updateGoal.isSuccess && (
        <p className="text-[var(--success)] text-sm" role="status">
          Goal updated successfully.
        </p>
      )}
    </form>
  );
}

GoalForm.propTypes = {
  goal: PropTypes.shape({
    booksTarget: PropTypes.number,
    pagesTarget: PropTypes.number,
  }),
  year: PropTypes.number.isRequired,
  isNew: PropTypes.bool,
};

/**
 * GoalsPage — manage yearly reading goals with progress visualisation.
 */
export function GoalsPage() {
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
  const { data: goal, isLoading, isError, error } = useGoal(selectedYear);

  const hasGoal = goal && goal.booksTarget != null;
  const booksRead = goal?.booksRead ?? 0;
  const booksTarget = goal?.booksTarget ?? 0;
  const progress =
    hasGoal && booksTarget > 0
      ? Math.min(100, Math.round((booksRead / booksTarget) * 100))
      : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      {/* Page title */}
      <h1
        className="text-3xl font-semibold"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Reading Goals
      </h1>

      {/* Year selector */}
      <YearSelector value={selectedYear} onChange={setSelectedYear} />

      {/* Loading state */}
      {isLoading && (
        <Card className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-20 w-20 rounded-full mx-auto" variant="circle" />
          <Skeleton className="h-4 w-48 mx-auto" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </Card>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <EmptyState
          message={error?.message || 'Failed to load goal. Please try again.'}
        />
      )}

      {/* No goal exists yet */}
      {!isLoading && !isError && !hasGoal && (
        <Card className="space-y-6">
          <div className="text-center space-y-2">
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
              className="mx-auto text-[var(--foreground-muted)]"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <p className="text-[var(--foreground-muted)]">
              Set your first reading goal for {selectedYear}
            </p>
          </div>
          <GoalForm year={selectedYear} isNew />
        </Card>
      )}

      {/* Existing goal */}
      {!isLoading && !isError && hasGoal && (
        <Card className="space-y-6">
          <div className="flex items-center gap-6">
            <ProgressRing progress={progress} size={96} strokeWidth={6} />
            <div>
              <h2 className="text-xl font-medium text-[var(--foreground)]">
                {selectedYear} Goal
              </h2>
              <p className="text-[var(--foreground-muted)] text-sm mt-1">
                {booksRead} of {booksTarget} books read ({progress}%)
              </p>
              {goal.pagesTarget > 0 && (
                <p className="text-[var(--foreground-muted)] text-xs mt-0.5">
                  {(goal.pagesRead ?? 0).toLocaleString()} of{' '}
                  {goal.pagesTarget.toLocaleString()} pages
                </p>
              )}
            </div>
          </div>

          <hr className="border-[var(--border)]" />

          <GoalForm goal={goal} year={selectedYear} />
        </Card>
      )}
    </div>
  );
}
