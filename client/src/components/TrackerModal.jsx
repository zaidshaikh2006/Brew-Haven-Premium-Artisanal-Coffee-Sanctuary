import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function TrackerModal({ open, initialCode = '', onClose }) {
  const [codeInput, setCodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const { user, isAuthenticated } = useAuth();
  const { recentCodes } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    setResult(null);
    setError('');
    setCodeInput('');
  }, [user?.id]);

  useEffect(() => {
    if (!open) {
      setResult(null);
      setError('');
      setCodeInput('');
    }
  }, [open]);

  const lookupCode = async (raw) => {
    const code = String(raw || '').trim().toUpperCase();
    if (!code) return;
    setCodeInput(code);
    setLoading(true);
    setError('');
    setResult(null);

    try {
      if (code.startsWith('RES-')) {
        const { reservation } = await api.getReservationByCode(code);
        setResult({ kind: 'reservation', data: reservation });
      } else {
        const { order } = await api.getOrderByCode(code);
        setResult({ kind: 'order', data: order });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && initialCode) {
      lookupCode(initialCode);
    }
  }, [open, initialCode]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCancelOrder = async (orderCode) => {
    try {
      const { order } = await api.cancelOrder(orderCode);
      setResult({ kind: 'order', data: order });
      showToast(`Order ${orderCode} cancelled.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCancelBooking = async (bookingCode) => {
    try {
      const { reservation } = await api.cancelReservation(bookingCode);
      setResult({ kind: 'reservation', data: reservation });
      showToast(`Table booking ${bookingCode} cancelled.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const allRecent = [...recentCodes.orders, ...recentCodes.reservations];

  const canCancelOrder = (status) =>
    status === 'Pending' || status === 'Preparing' || status === 'Ready';

  const canCancelBooking = (status) =>
    status === 'Pending' || status === 'Confirmed';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-coffee-950/80 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6 sm:p-8 w-full max-w-md relative shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-200 transition"
          aria-label="Close Tracker"
        >
          <X className="h-6 w-6" />
        </button>

        <h3 className="font-playfair text-2xl font-bold text-stone-100 mb-2">
          Track or Cancel Order / Booking
        </h3>
        <p className="text-xs text-stone-400 mb-5">
          {isAuthenticated
            ? 'Enter your RH-XXXX order ID or RES-XXXX booking code.'
            : 'Log in to look up your personal orders and table reservations.'}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookupCode(codeInput);
          }}
          className="flex gap-2 mb-4"
        >
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            placeholder="e.g., RH-4F9A12 or RES-..."
            className="flex-1 bg-coffee-950 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2.5 bg-primary hover:bg-primary-light text-coffee-950 font-bold rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5"
          >
            <Search className="h-4 w-4" />
            <span>Check</span>
          </button>
        </form>

        {allRecent.length > 0 && isAuthenticated && (
          <div className="mb-4">
            <p className="text-[10px] uppercase tracking-widest text-stone-500 font-bold mb-1.5">
              Your Recent Codes
            </p>
            <div className="flex flex-wrap gap-1.5">
              {allRecent.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => lookupCode(code)}
                  className="px-2.5 py-1 rounded-lg bg-coffee-950 border border-coffee-800 hover:border-primary text-xs text-primary font-semibold transition"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && <p className="text-xs text-stone-400 py-4">Looking up status...</p>}
        {error && <p className="text-xs text-red-400 py-2">{error}</p>}

        {result?.kind === 'order' && (
          <div className="bg-coffee-950 border border-coffee-800 rounded-xl p-4 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <span className="font-bold text-stone-200 text-sm">
                {result.data.orderCode} ({result.data.customerName})
              </span>
              <span
                className={`px-2.5 py-1 rounded-full font-bold border ${
                  result.data.status === 'Cancelled'
                    ? 'bg-red-950/60 text-red-300 border-red-500/30'
                    : 'bg-primary/15 text-primary border-primary/30'
                }`}
              >
                {result.data.status}
              </span>
            </div>
            <div className="space-y-1 text-stone-400 border-t border-coffee-800 pt-2">
              {result.data.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {item.quantity}x {item.name}
                  </span>
                  <span>${(item.unitPrice * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              {result.data.bonusItem && (
                <div className="flex justify-between text-primary">
                  <span>Bonus: {result.data.bonusItem}</span>
                  <span>FREE</span>
                </div>
              )}
            </div>
            <div className="flex justify-between font-bold text-stone-100 border-t border-coffee-800 pt-2">
              <span>Pickup in {result.data.prepTime}</span>
              <span className="text-primary">${result.data.total.toFixed(2)}</span>
            </div>
            {canCancelOrder(result.data.status) && (
              <button
                type="button"
                onClick={() => handleCancelOrder(result.data.orderCode)}
                className="w-full py-2 rounded-lg border border-red-500/40 text-red-300 hover:bg-red-950/40 font-bold transition"
              >
                Cancel Order
              </button>
            )}
          </div>
        )}

        {result?.kind === 'reservation' && (
          <div className="bg-coffee-950 border border-coffee-800 rounded-xl p-4 space-y-2.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="font-bold text-stone-200 text-sm">
                {result.data.bookingCode} &bull; Table {result.data.tableNumber}
              </span>
              <span
                className={`px-2.5 py-1 rounded-full font-bold border ${
                  result.data.status === 'Confirmed' || result.data.status === 'Pending'
                    ? 'bg-primary/15 text-primary border-primary/30'
                    : 'bg-red-950/60 text-red-300 border-red-500/30'
                }`}
              >
                {result.data.status}
              </span>
            </div>
            <p className="text-stone-400">
              {result.data.date} at {result.data.time} &bull; {result.data.guests} guest(s) (
              {result.data.zone})
            </p>
            {canCancelBooking(result.data.status) && (
              <button
                type="button"
                onClick={() => handleCancelBooking(result.data.bookingCode)}
                className="w-full py-2 rounded-lg border border-red-500/40 text-red-300 hover:bg-red-950/40 font-bold transition"
              >
                Cancel Table Booking
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
