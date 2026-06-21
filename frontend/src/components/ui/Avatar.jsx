import { useState } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

const sizeStyles = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
};

export function Avatar({ src, alt = '', fallback = '', size = 'md', className }) {
  const [imgError, setImgError] = useState(false);

  const showImage = src && !imgError;
  const initials = fallback
    ? fallback
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '';

  return (
    <div
      className={clsx(
        'relative inline-flex items-center justify-center rounded-full overflow-hidden',
        'bg-[var(--surface-raised)] text-[var(--foreground-muted)] font-medium select-none',
        sizeStyles[size] || sizeStyles.md,
        className
      )}
      role="img"
      aria-label={alt || fallback || 'Avatar'}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}

Avatar.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string,
  fallback: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
};
