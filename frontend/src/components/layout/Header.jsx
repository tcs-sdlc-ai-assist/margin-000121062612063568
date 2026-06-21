import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { NavLink, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Avatar } from '../ui/index.js';
import { ThemeToggle } from './ThemeToggle';

const NAV_LINKS = [
  { to: '/library', label: 'Library' },
  { to: '/stats', label: 'Stats' },
  { to: '/goals', label: 'Goals' },
  { to: '/settings', label: 'Settings' },
];

/**
 * Inline SVG icon: Menu / Hamburger (outline, 1.5px stroke).
 */
function MenuIcon({ className }) {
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
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

MenuIcon.propTypes = {
  className: PropTypes.string,
};

/**
 * Inline SVG icon: Chevron Down (outline, 1.5px stroke).
 */
function ChevronDownIcon({ className }) {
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
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

ChevronDownIcon.propTypes = {
  className: PropTypes.string,
};

/**
 * Top navigation bar.
 * Logo, desktop nav links, theme toggle, user avatar with dropdown.
 * Mobile: hamburger button that triggers Sidebar open.
 */
export function Header({ onMenuOpen }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return;

    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [dropdownOpen]);

  // Close dropdown on Escape
  useEffect(() => {
    if (!dropdownOpen) return;

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [dropdownOpen]);

  function handleLogout() {
    setDropdownOpen(false);
    try {
      localStorage.removeItem('token');
    } catch {
      // localStorage unavailable
    }
    navigate('/login');
  }

  return (
    <header className="bg-[var(--surface)] border-b border-[var(--border)] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: hamburger (mobile) + logo */}
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={onMenuOpen}
              aria-label="Open navigation menu"
              className={clsx(
                'lg:hidden inline-flex items-center justify-center rounded-lg',
                'min-h-[44px] min-w-[44px] p-2',
                'text-[var(--foreground-muted)] hover:text-[var(--foreground)]',
                'hover:bg-[var(--surface-raised)] transition-colors duration-150 ease-out'
              )}
            >
              <MenuIcon className="h-5 w-5" />
            </button>

            {/* Logo */}
            <NavLink
              to="/"
              className="font-display text-xl font-bold text-[var(--foreground)] tracking-tight"
            >
              Margin
            </NavLink>
          </div>

          {/* Center: desktop nav links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  clsx(
                    'px-3 py-2 text-sm font-medium transition-colors duration-150 ease-out',
                    isActive
                      ? 'text-lamp border-b-2 border-lamp-500'
                      : 'text-[var(--foreground-muted)] hover:text-[var(--foreground)] border-b-2 border-transparent'
                  )
                }
              >
                {({ isActive }) => (
                  <span aria-current={isActive ? 'page' : undefined}>
                    {link.label}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right: theme toggle + avatar dropdown */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            {/* Avatar dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
                aria-label="User menu"
                className={clsx(
                  'inline-flex items-center gap-1.5 rounded-lg p-1',
                  'min-h-[44px] min-w-[44px]',
                  'hover:bg-[var(--surface-raised)] transition-colors duration-150 ease-out'
                )}
              >
                <Avatar fallback="U" size="sm" />
                <ChevronDownIcon className="h-4 w-4 text-[var(--foreground-muted)] hidden sm:block" />
              </button>

              {/* Dropdown menu */}
              {dropdownOpen && (
                <div
                  role="menu"
                  className={clsx(
                    'absolute right-0 mt-2 w-44',
                    'bg-[var(--surface)] border border-[var(--border)] rounded-lg shadow-lg',
                    'py-1 z-50'
                  )}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className={clsx(
                      'w-full text-left px-4 py-2.5 text-sm font-medium',
                      'text-[var(--foreground-muted)] hover:text-[var(--foreground)]',
                      'hover:bg-[var(--surface-raised)] transition-colors duration-150 ease-out'
                    )}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

Header.propTypes = {
  onMenuOpen: PropTypes.func.isRequired,
};
