import PropTypes from 'prop-types';
import clsx from 'clsx';

const variantStyles = {
  text: 'h-4 w-full rounded',
  cover: 'aspect-[2/3] w-full rounded-card',
  circle: 'rounded-full',
};

export function Skeleton({ variant = 'text', className }) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'animate-pulse bg-[var(--surface-raised)]',
        variantStyles[variant] || variantStyles.text,
        className
      )}
    />
  );
}

Skeleton.propTypes = {
  variant: PropTypes.oneOf(['text', 'cover', 'circle']),
  className: PropTypes.string,
};
