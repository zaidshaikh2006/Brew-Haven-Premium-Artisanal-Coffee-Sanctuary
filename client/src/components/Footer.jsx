import { Coffee, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Footer({ onOpenTracker, onOpenReserve }) {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="bg-coffee-950 border-t border-coffee-850 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <span className="p-2.5 bg-gradient-to-br from-primary-dark to-coffee-800 rounded-xl">
                <Coffee className="h-5 w-5 text-primary" />
              </span>
              <span className="font-playfair text-xl font-bold tracking-wider text-stone-50">
                ROAST &amp; HEARTH
              </span>
            </Link>
            <p className="text-xs text-stone-400 leading-relaxed font-light max-w-sm">
              Artisan espresso, fresh masala chai, stone-baked flatbreads, and calm seating—built on a secure MERN stack with role-protected management.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-stone-200 uppercase tracking-widest mb-4">
              Quick Navigation
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-400 font-light">
              <li>
                <a href="/#custom-brew" className="hover:text-primary transition">
                  Custom Drink Builder
                </a>
              </li>
              <li>
                <a href="/#menu" className="hover:text-primary transition">
                  Full Menu &amp; Dietary Filters
                </a>
              </li>
              <li>
                <Link to="/register" className="hover:text-primary transition">
                  Register Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-primary transition">
                  Customer / Admin Login
                </Link>
              </li>
              {isAuthenticated && (
                <>
                  <li>
                    <button onClick={onOpenReserve} className="hover:text-primary transition">
                      Reserve a Table
                    </button>
                  </li>
                  <li>
                    <button onClick={onOpenTracker} className="hover:text-primary transition">
                      Track Order / Booking
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="bg-coffee-900 border border-coffee-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest mb-2">
              <ShieldCheck className="h-4 w-4" />
              <span>Secure MERN Platform</span>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed">
              Protected with bcrypt password hashing, httpOnly JWT sessions, role-based admin controls, and atomic duplicate table-booking prevention.
            </p>
          </div>
        </div>

        <hr className="border-coffee-850 my-8" />

        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-stone-500 font-light">
          <p>&copy; 2026 Roast &amp; Hearth Artisan Coffee &amp; Kitchen. All rights reserved.</p>
          <p>MERN Stack &bull; Secure Auth &amp; Admin Management</p>
        </div>
      </div>
    </footer>
  );
}
