import PropTypes from 'prop-types';
import clsx from 'clsx';
import * as TabsPrimitive from '@radix-ui/react-tabs';

export function Tabs({ tabs, value, onValueChange, children, className }) {
  return (
    <TabsPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      className={clsx('w-full', className)}
    >
      <TabsPrimitive.List className="flex border-b border-[var(--border)]">
        {tabs.map((tab) => (
          <TabsPrimitive.Trigger
            key={tab.value}
            value={tab.value}
            className={clsx(
              'px-4 py-2.5 text-sm font-medium transition-colors duration-150 ease-out',
              'text-[var(--foreground-muted)] hover:text-[var(--foreground)]',
              'border-b-2 border-transparent -mb-px',
              'data-[state=active]:text-[var(--foreground)] data-[state=active]:border-lamp-500',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-inset',
              'min-h-[44px]'
            )}
          >
            {tab.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {children}
    </TabsPrimitive.Root>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  value: PropTypes.string,
  onValueChange: PropTypes.func,
  children: PropTypes.node,
  className: PropTypes.string,
};

export function TabContent({ value, children, className }) {
  return (
    <TabsPrimitive.Content
      value={value}
      className={clsx('pt-4 focus:outline-none', className)}
    >
      {children}
    </TabsPrimitive.Content>
  );
}

TabContent.propTypes = {
  value: PropTypes.string.isRequired,
  children: PropTypes.node,
  className: PropTypes.string,
};
