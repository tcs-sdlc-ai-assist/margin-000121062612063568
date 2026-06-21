import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';

const NAV_LINKS = [
  { to: '/library', label: 'Library' },
  { to: '/stats', label: 'Stats' },
  { to: '/goals', label: 'Goals' },
  { to: '/settings', label: 'Settings' },
];

/**
 * Inline SVG icon: X / Close (outline, 1.5px stroke).
 */
function CloseIcon({ className }) {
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
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

CloseIcon.propTypes = {
  className: PropTypes.string,
};

/**
 * Mobile off-canvas drawer. Slides in from left with overlay backdrop.
 * Only visible below lg breakpoint.
 */
export function Sidebar({ isOpen, onClose }) {
  const sidebarRef = useRef(null);

  // Focus trap: focus the sidebar when it opens
  useEffect(() => {
    if (isOpen && sidebarRef.current) {
      sidebarRef.current.focus();
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <div
      className={clsx('lg:hidden fixed inset-0 z-50', !isOpen && 'pointer-events-none')}
      aria-hidden={!isOpen}
    >
      {/* Overlay backdrop */}
      <div
        className={clsx(
          'absolute inset-0 bg-black/50 transition-opacity duration-200 ease-out',
          isOpen ? 'opacity-100' : 'opacity-0'
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <nav
        ref={sidebarRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        tabIndex={-1}
        className={clsx(
          'absolute top-0 left-0 h-full w-72 max-w-[80vw]',
          'bg-[var(--surface)] border-r border-[var(--border)]',
          'flex flex-col',
          'transition-transform duration-200 ease-out',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header with close button */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--border)]">
          <span className="font-display text-xl font-bold text-[var(--foreground)]">
            Margin
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className={clsx(
              'inline-flex items-center justify-center rounded-lg',
              'min-h-[44px] min-w-[44px] p-2',
              'text-[var(--foreground-muted)] hover:text-[var(--foreground)]',
              'hover:bg-[var(--surface-raised)] transition-colors duration-150 ease-out'
            )}
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Nav links */}
        <ul className="flex flex-col gap-1 px-3 py-4" role="list">
          {NAV_LINKS.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                onClick={onClose}
                className={({ isActive }) =>
                  clsx(
                    'block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ease-out',
                    isActive
                      ? 'text-lamp bg-[var(--surface-raised)]'
                      : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-raised)]'
                  )
                }
              >
                {({ isActive }) => (
                  <span aria-current={isActive ? 'page' : undefined}>
                    {link.label}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

Sidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
