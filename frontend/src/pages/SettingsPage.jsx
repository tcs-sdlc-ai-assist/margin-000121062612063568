import { useState, useEffect, useId } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { Button, Card, LoadingSpinner, Skeleton } from '../components/ui/index.js';
import { useAuthStore } from '../stores/authStore';
import { useReminderPreferences, useUpdateReminder } from '../hooks/useSettings';

/**
 * Format a 24-hour value (0-23) as a 12-hour time string.
 *
 * @param {number} hour - Hour in 24-hour format.
 * @returns {string} Formatted string like '8:00 AM' or '9:00 PM'.
 */
function formatHour(hour) {
  const period = hour >= 12 ? 'PM' : 'AM';
  const display = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${display}:00 ${period}`;
}

/**
 * Build an array of hour options for the reminder-hour select.
 *
 * @returns {{ value: number, label: string }[]}
 */
function buildHourOptions() {
  return Array.from({ length: 24 }, (_, i) => ({
    value: i,
    label: formatHour(i),
  }));
}

const HOUR_OPTIONS = buildHourOptions();

const METHOD_OPTIONS = [
  { value: 'email', label: 'Email' },
  { value: 'web_push', label: 'Web Push' },
];

export function SettingsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const { data: preferences, isLoading: prefsLoading } = useReminderPreferences();
  const updateReminder = useUpdateReminder();

  const [hour, setHour] = useState(9);
  const [method, setMethod] = useState('email');

  const hourSelectId = useId();
  const methodFieldsetId = useId();

  useEffect(() => {
    if (preferences) {
      setHour(preferences.hour ?? 9);
      setMethod(preferences.method ?? 'email');
    }
  }, [preferences]);

  function handleSavePreferences(e) {
    e.preventDefault();
    updateReminder.mutate({ hour, method });
  }

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—';

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
      <h1 className="text-3xl font-display font-semibold text-[var(--foreground)] tracking-tight">
        Settings
      </h1>

      {/* ── Account ── */}
      <Card>
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
          Account
        </h2>

        <div className="space-y-3">
          <div className="flex flex-col gap-1">
            <span className="text-sm text-[var(--foreground-muted)]">Email</span>
            <span className="text-[var(--foreground)]">
              {user?.email ?? '—'}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm text-[var(--foreground-muted)]">
              Member since
            </span>
            <span className="text-[var(--foreground)]">{memberSince}</span>
          </div>
        </div>
      </Card>

      {/* ── Reminder Preferences ── */}
      <Card>
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
          Reminder Preferences
        </h2>

        {prefsLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-32" />
          </div>
        ) : (
          <form onSubmit={handleSavePreferences} className="space-y-5">
            {/* Reminder hour */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={hourSelectId}
                className="text-sm font-medium text-[var(--foreground)]"
              >
                Reminder hour
              </label>
              <select
                id={hourSelectId}
                value={hour}
                onChange={(e) => setHour(Number(e.target.value))}
                className={clsx(
                  'bg-[var(--surface)] border border-[var(--border)] rounded-lg px-4 py-2.5',
                  'text-[var(--foreground)] transition-colors duration-150 ease-out',
                  'focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-transparent'
                )}
              >
                {HOUR_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Reminder method */}
            <fieldset>
              <legend
                id={methodFieldsetId}
                className="text-sm font-medium text-[var(--foreground)] mb-2"
              >
                Reminder method
              </legend>
              <div className="flex gap-6" role="radiogroup" aria-labelledby={methodFieldsetId}>
                {METHOD_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2 cursor-pointer text-[var(--foreground)]"
                  >
                    <input
                      type="radio"
                      name="reminderMethod"
                      value={opt.value}
                      checked={method === opt.value}
                      onChange={() => setMethod(opt.value)}
                      className="accent-lamp-500"
                    />
                    <span className="text-sm">{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {updateReminder.isError && (
              <p className="text-[var(--error)] text-sm" role="alert">
                {updateReminder.error?.message || 'Failed to save preferences.'}
              </p>
            )}

            {updateReminder.isSuccess && (
              <p className="text-[var(--success)] text-sm" role="status">
                Preferences saved.
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              loading={updateReminder.isPending}
            >
              Save preferences
            </Button>
          </form>
        )}
      </Card>

      {/* ── Danger Zone ── */}
      <Card className="border-[var(--error)]">
        <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
          Danger Zone
        </h2>

        <Button variant="secondary" onClick={handleLogout}>
          Log out
        </Button>
      </Card>
    </div>
  );
}

SettingsPage.propTypes = {};
