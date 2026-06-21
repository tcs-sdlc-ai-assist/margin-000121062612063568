import PropTypes from 'prop-types';
import clsx from 'clsx';

const statusStyles = {
  reading: 'bg-lamp-500/15 text-lamp-500',
  finished: 'bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]',
  'want-to-read': 'bg-[var(--surface-raised)] text-[var(--foreground-muted)]',
};

export function StatusBadge({ status, children }) {
  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        statusStyles[status] || statusStyles['want-to-read']
      )}
    >
      {children || status}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.oneOf(['reading', 'finished', 'want-to-read']).isRequired,
  children: PropTypes.node,
};
