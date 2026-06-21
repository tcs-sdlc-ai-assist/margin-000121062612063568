import { useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

/**
 * Main layout wrapper.
 * Header at top, main content area with max-width container,
 * and mobile Sidebar drawer.
 */
export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleMenuOpen = useCallback(() => {
    setSidebarOpen(true);
  }, []);

  const handleSidebarClose = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header onMenuOpen={handleMenuOpen} />
      <Sidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>
    </div>
  );
}
