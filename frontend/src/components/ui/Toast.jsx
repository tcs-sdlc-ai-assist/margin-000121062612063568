import { createContext, useCallback, useContext, useState } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import * as ToastPrimitive from '@radix-ui/react-toast';

const typeStyles = {
  success: 'border-l-4 border-l-[var(--success)]',
  error: 'border-l-4 border-l-[var(--error)]',
  info: 'border-l-4 border-l-[var(--info)]',
};

const ToastContext = createContext(null);

let toastIdCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = 'info') => {
    const id = ++toastIdCounter;
    setToasts((prev) => [...prev, { id, message, type, open: true }]);
  }, []);

  const handleOpenChange = useCallback((id, open) => {
    if (!open) {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      <ToastPrimitive.Provider swipeDirection="right" duration={4000}>
        {children}
        {toasts.map((t) => (
          <ToastPrimitive.Root
            key={t.id}
            open={t.open}
            onOpenChange={(open) => handleOpenChange(t.id, open)}
            className={clsx(
              'bg-[var(--surface)] border border-[var(--border)] rounded-lg p-4 shadow-lg',
              'data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-4 data-[state=open]:fade-in-0',
              'data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right-full data-[state=closed]:fade-out-0',
              typeStyles[t.type] || typeStyles.info
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <ToastPrimitive.Description className="text-sm text-[var(--foreground)]" aria-live="polite">
                {t.message}
              </ToastPrimitive.Description>
              <ToastPrimitive.Close
                className="inline-flex items-center justify-center rounded-lg p-1 text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors min-h-[44px] min-w-[44px]"
                aria-label="Dismiss"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </ToastPrimitive.Close>
            </div>
          </ToastPrimitive.Root>
        ))}
        <ToastPrimitive.Viewport className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm outline-none" />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
