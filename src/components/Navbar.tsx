import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppPage, FarmerUser } from '../types';

interface NavbarProps {
  currentPage: AppPage;
  currentUser: FarmerUser | null;
  onNavigate: (page: AppPage) => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{ id: AppPage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'warnings', label: 'Warnings' },
  { id: 'crops', label: 'Crops' },
  { id: 'about', label: 'About' },
];

export function Navbar({ currentPage, currentUser, onNavigate, onLogout }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: AppPage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  const isNavActive = (id: AppPage) => {
    if (id === 'crops' && currentPage === 'history') return true;
    if (id === 'about' && currentPage === 'contact') return true;
    return currentPage === id;
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAFDF7]/95 backdrop-blur-sm border-b border-[#DCE6D5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl font-bold tracking-tight text-[#14261A] hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15803D] cursor-pointer"
        >
          AgroGuard
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15803D] ${
                  active
                    ? 'border-[#15803D] text-[#14261A]'
                    : 'border-transparent text-[#46604E] hover:text-[#14261A] hover:border-[#B6CEAD]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Auth action + Primary Scan CTA */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <button
              type="button"
              onClick={onLogout}
              title={`Signed in as ${currentUser.name}`}
              className="hidden sm:inline-flex items-center px-3 py-2 text-xs font-semibold text-[#35523D] hover:text-[#14261A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('login')}
              className={`hidden sm:inline-flex items-center px-3 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                currentPage === 'login'
                  ? 'text-[#15803D] font-semibold'
                  : 'text-[#35523D] hover:text-[#14261A]'
              }`}
            >
              Login
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav('detect')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] ${
              currentPage === 'detect'
                ? 'bg-[#14532D] text-white'
                : 'bg-[#15803D] text-white hover:bg-[#166534]'
            }`}
          >
            Scan Leaf
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-lg border border-[#DCE6D5] bg-white text-[#14261A] hover:bg-[#F2F7EE] min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#DCE6D5] bg-white px-4 py-3 space-y-1">
          {[
            ...NAV_ITEMS,
            { id: 'history' as AppPage, label: 'Detection History' },
            { id: 'contact' as AppPage, label: 'Contact Us' },
            { id: 'login' as AppPage, label: currentUser ? `Account (${currentUser.name})` : 'Farmer Login' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentPage === item.id
                  ? 'bg-[#F2F7EE] text-[#15803D]'
                  : 'text-[#35523D] hover:bg-[#FAFDF7]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
