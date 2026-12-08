import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Moon, ShoppingBag, Sun, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Navbar({ theme, onToggleTheme }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { cartItems, openBag } = useStore();

  const params = new URLSearchParams(search);
  const currentCategory = params.get('category');
  const currentTryOn = params.get('tryon');

  const cartCount = isAuthenticated
    ? cartItems.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0)
    : 0;

  const navItems = [
    {
      label: 'Collection',
      to: '/catalog',
      active: pathname === '/catalog' && !currentCategory && currentTryOn !== 'active',
    },
    {
      label: 'Outerwear',
      to: '/catalog?category=Outerwear',
      active: pathname === '/catalog' && currentCategory === 'Outerwear',
    },
    {
      label: 'Eyewear',
      to: '/catalog?category=Glasses',
      active: pathname === '/catalog' && currentCategory === 'Glasses',
    },
    {
      label: 'Try-On Studio',
      to: '/catalog?tryon=active',
      active: pathname === '/catalog' && currentTryOn === 'active',
    },
    {
      label: 'Saved',
      to: '/wishlist',
      active: pathname === '/wishlist',
    },
    ...(user?.isAdmin
      ? [
          {
            label: 'Admin',
            to: '/admin',
            active: pathname === '/admin' || pathname === '/admin-dashboard',
          },
        ]
      : []),
  ];

  const handleBagClick = () => {
    if (!isAuthenticated) {
      navigate('/auth', {
        state: { from: { pathname: '/cart' }, notice: 'Please sign in to access your shopping bag.' },
      });
      return;
    }
    openBag();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--bg)]/88 backdrop-blur-xl border-b border-[var(--line)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="font-editorial text-2xl font-bold tracking-tight atelier-text-gradient whitespace-nowrap shrink-0"
        >
          Fitsy
        </Link>

        {/* Zone 2: Single-Line Navigation Links (Query-Aware Active State) */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              aria-current={item.active ? 'page' : undefined}
              className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                item.active
                  ? 'text-[var(--ink)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <span>{item.label}</span>
              {item.active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full atelier-btn-gradient"
                />
              )}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-10 h-10 flex items-center justify-center rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to={isAuthenticated ? '/account' : '/auth'}
            aria-label={isAuthenticated ? 'Account' : 'Sign In'}
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-lg text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap shrink-0"
          >
            <User className="w-4 h-4" />
            <span>{isAuthenticated ? user?.name?.split(' ')[0] || 'Account' : 'Sign In'}</span>
          </Link>

          <button
            type="button"
            onClick={handleBagClick}
            className="h-10 px-4 rounded-lg atelier-btn-gradient text-xs font-semibold inline-flex items-center gap-2 transition-opacity hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">{isAuthenticated ? `Bag (${cartCount})` : 'Bag'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            className="md:hidden w-11 h-11 flex items-center justify-center rounded-lg text-[var(--ink)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-[var(--line)] bg-[var(--bg-elevated)] px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setIsMenuOpen(false)}
              className={`flex items-center justify-between min-h-[44px] px-3 text-sm font-medium rounded-lg ${
                item.active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--ink)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <span>{item.label}</span>
            </Link>
          ))}
          <Link
            to={isAuthenticated ? '/account' : '/auth'}
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center min-h-[44px] px-3 text-sm font-medium text-[var(--ink)] rounded-lg hover:bg-[var(--bg-subtle)]"
          >
            {isAuthenticated ? 'Account & Fit Profile' : 'Sign In / Admin'}
          </Link>
        </div>
      )}
    </header>
  );
}
