import PropTypes from 'prop-types';
import clsx from 'clsx';

export function EmptyState({
  icon,
  message = 'Nothing here yet.',
  action,
  className,
}) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center gap-4 py-16 text-center',
        className
      )}
    >
      {icon && (
        <div className="text-[var(--foreground-muted)]">{icon}</div>
      )}
      <p className="text-[var(--foreground-muted)] text-base">{message}</p>
      {action && <div>{action}</div>}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.node,
  message: PropTypes.string,
  action: PropTypes.node,
  className: PropTypes.string,
};
