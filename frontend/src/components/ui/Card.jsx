import PropTypes from 'prop-types';
import clsx from 'clsx';

export function Card({ children, className, ...rest }) {
  return (
    <div
      className={clsx(
        'bg-[var(--surface)] border border-[var(--border)] rounded-card p-6',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
};
