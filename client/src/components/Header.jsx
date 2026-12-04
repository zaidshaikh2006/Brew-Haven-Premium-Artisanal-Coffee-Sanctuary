import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Coffee,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  SearchCheck,
  ShoppingBag,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function Header({ onOpenReserve, onOpenTracker }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalCount, setCartOpen } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    showToast('You have been logged out.');
    setMobileOpen(false);
    navigate('/');
  };

  const navLinks = [
    { href: '/#about', label: 'About' },
    { href: '/#custom-brew', label: 'Drink Builder' },
    { href: '/#menu', label: 'Menu' },
    { href: '/#tables', label: 'Tables' },
    { href: '/#offers', label: 'Offers' },
    { href: '/#gallery', label: 'Gallery' },
    { href: '/#contact', label: 'Contact' },
  ];

  const handleReserveClick = () => {
    setMobileOpen(false);
    if (!isAuthenticated) {
      showToast('Please log in to book a table.', 'error');
      navigate('/login');
      return;
    }
    onOpenReserve();
  };

  const isHome = location.pathname === '/';

  return (
    <header
      className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
        scrolled || !isHome
          ? 'bg-coffee-950/95 backdrop-blur-md border-b border-coffee-800/80 py-3.5 shadow-xl'
          : 'bg-transparent py-5 border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <span className="p-2.5 bg-gradient-to-br from-primary-dark to-coffee-800 rounded-xl group-hover:scale-105 transition-transform duration-300">
              <Coffee className="h-6 w-6 text-primary" />
            </span>
            <div>
              <span className="font-playfair text-xl sm:text-2xl font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-stone-50 to-primary-light">
                ROAST &amp; HEARTH
              </span>
              <p className="text-[9px] tracking-[0.28em] text-primary uppercase font-bold leading-none mt-0.5">
                ARTISAN COFFEE &amp; KITCHEN
              </p>
            </div>
          </Link>

          <nav className="hidden xl:flex items-center gap-5">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium tracking-wide text-stone-200 hover:text-primary transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2">
            {isAdmin ? (
              <>
                <Link
                  to="/admin"
                  className="px-4 py-2 rounded-full bg-primary text-coffee-950 font-bold text-xs tracking-wide hover:bg-primary-light transition flex items-center gap-1.5"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Admin Dashboard</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-3.5 py-2 rounded-full border border-coffee-700 hover:border-red-400/60 text-stone-300 hover:text-red-300 text-xs font-semibold transition flex items-center gap-1.5"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/my-account"
                      className="px-3.5 py-2 rounded-full border border-coffee-700 hover:border-primary/60 text-stone-200 hover:text-primary text-xs font-semibold transition flex items-center gap-1.5"
                      title="View your orders and table bookings"
                    >
                      <UserCheck className="h-4 w-4 text-primary" />
                      <span>@{user.username}</span>
                    </Link>
                    <button
                      onClick={onOpenTracker}
                      className="px-3 py-2 rounded-full border border-coffee-700 hover:border-primary/60 text-stone-300 hover:text-primary text-xs font-semibold transition flex items-center gap-1.5"
                    >
                      <SearchCheck className="h-4 w-4" />
                      <span>Track</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="px-3 py-2 rounded-full border border-coffee-700 hover:border-red-400/60 text-stone-300 hover:text-red-300 text-xs font-semibold transition flex items-center gap-1"
                      title="Logout"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="px-3.5 py-2 rounded-full border border-coffee-700 hover:border-primary/60 text-stone-200 hover:text-primary text-xs font-semibold transition flex items-center gap-1.5"
                    >
                      <LogIn className="h-4 w-4" />
                      <span>Login</span>
                    </Link>
                    <Link
                      to="/register"
                      className="px-3.5 py-2 rounded-full border border-primary/40 hover:border-primary text-primary hover:bg-primary/10 text-xs font-semibold transition flex items-center gap-1.5"
                    >
                      <UserPlus className="h-4 w-4" />
                      <span>Register</span>
                    </Link>
                  </>
                )}

                <button
                  onClick={handleReserveClick}
                  className="px-4 py-2 rounded-full border border-primary/40 hover:border-primary text-primary hover:text-white hover:bg-primary/10 text-xs font-semibold transition-all duration-300 tracking-wide"
                >
                  Book Table
                </button>

                <button
                  onClick={() => setCartOpen(true)}
                  className="relative px-4 py-2 rounded-full bg-gradient-to-r from-primary to-primary-dark hover:from-primary-light hover:to-primary text-coffee-950 font-bold text-xs tracking-wide transition-all duration-300 shadow-lg shadow-primary/20 flex items-center gap-2"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Tray</span>
                  {totalCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-extrabold rounded-full bg-coffee-950 text-primary leading-none">
                      {totalCount}
                    </span>
                  )}
                </button>
              </>
            )}
          </div>

          <div className="flex lg:hidden items-center gap-2">
            {!isAdmin && (
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2 rounded-lg bg-primary text-coffee-950 font-bold"
                aria-label="Open Order Tray"
              >
                <ShoppingBag className="h-5 w-5" />
                {totalCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 text-[10px] font-extrabold rounded-full bg-coffee-950 text-primary border border-primary leading-none">
                    {totalCount}
                  </span>
                )}
              </button>
            )}
            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="p-2 rounded-lg hover:bg-coffee-800 text-stone-200 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-coffee-900 border-b border-coffee-800">
          <div className="px-4 pt-2 pb-6 space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-lg hover:bg-coffee-800 hover:text-primary font-medium transition"
              >
                {link.label}
              </a>
            ))}

            <div className="pt-4 border-t border-coffee-800 grid grid-cols-2 gap-2.5">
              {isAdmin ? (
                <>
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 rounded-xl bg-primary text-coffee-950 text-center text-xs font-bold"
                  >
                    Admin Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="py-2.5 rounded-xl border border-red-500/40 text-red-300 text-xs font-bold"
                  >
                    Logout
                  </button>
                </>
              ) : isAuthenticated ? (
                <>
                  <Link
                    to="/my-account"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 rounded-xl border border-primary/40 text-primary text-center text-xs font-bold"
                  >
                    @{user.username}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="py-2.5 rounded-xl border border-red-500/40 text-red-300 text-xs font-bold"
                  >
                    Logout
                  </button>
                  <button
                    onClick={handleReserveClick}
                    className="col-span-2 py-3 rounded-xl border border-primary/50 text-primary font-bold text-sm"
                  >
                    Book a Table
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 rounded-xl border border-coffee-700 text-stone-200 text-center text-xs font-bold"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 rounded-xl bg-primary text-coffee-950 text-center text-xs font-bold"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
