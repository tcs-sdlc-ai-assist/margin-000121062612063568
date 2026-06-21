import { forwardRef, useId } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

export const FormField = forwardRef(function FormField(
  { label, name, type = 'text', error, required = false, className, ...inputProps },
  ref
) {
  const generatedId = useId();
  const inputId = inputProps.id || `${name}-${generatedId}`;
  const errorId = `${inputId}-error`;

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[var(--foreground)]"
        >
          {label}
          {required && (
            <span className="text-[var(--error)] ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        name={name}
        type={type}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={clsx(
          'bg-[var(--surface)] border rounded-lg px-4 py-2.5 text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] transition-colors duration-150 ease-out',
          'focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-transparent',
          error
            ? 'border-[var(--error)]'
            : 'border-[var(--border)]',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        )}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="text-[var(--error)] text-sm" role="alert">
          {error}
        </p>
      )}
    </div>
  );
});

FormField.propTypes = {
  label: PropTypes.string,
  name: PropTypes.string.isRequired,
  type: PropTypes.string,
  error: PropTypes.string,
  required: PropTypes.bool,
  className: PropTypes.string,
};
