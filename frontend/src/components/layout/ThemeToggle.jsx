import PropTypes from 'prop-types';
import clsx from 'clsx';
import { useTheme } from '../../hooks/useTheme';

/**
 * Inline SVG icon: Sun (outline, 1.5px stroke).
 */
function SunIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

SunIcon.propTypes = {
  className: PropTypes.string,
};

/**
 * Inline SVG icon: Moon (outline, 1.5px stroke).
 */
function MoonIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

MoonIcon.propTypes = {
  className: PropTypes.string,
};

/**
 * Dark/light theme toggle button.
 * Shows sun icon in dark mode, moon icon in light mode.
 */
export function ThemeToggle({ className }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className={clsx(
        'inline-flex items-center justify-center rounded-lg',
        'min-h-[44px] min-w-[44px] p-2',
        'text-[var(--foreground-muted)] hover:text-[var(--foreground)]',
        'hover:bg-[var(--surface-raised)] transition-colors duration-150 ease-out',
        className
      )}
    >
      {isDark ? (
        <SunIcon className="h-5 w-5" />
      ) : (
        <MoonIcon className="h-5 w-5" />
      )}
    </button>
  );
}

ThemeToggle.propTypes = {
  className: PropTypes.string,
};
