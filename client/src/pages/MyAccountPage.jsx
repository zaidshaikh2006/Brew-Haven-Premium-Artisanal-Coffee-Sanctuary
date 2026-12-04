import { useCallback, useEffect, useState } from 'react';
import { Calendar, RefreshCw, ShoppingBag, User } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function MyAccountPage({ onOpenReserve }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setOrders([]);
    setBookings([]);
    setLoading(true);
    try {
      const [ordRes, resRes] = await Promise.all([
        api.getMyOrders(),
        api.getMyReservations(),
      ]);
      setOrders(ordRes.orders || []);
      setBookings(resRes.reservations || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadHistory();
  }, [user?.id, loadHistory]);

  const handleCancelOrder = async (code) => {
    try {
      const { order } = await api.cancelOrder(code);
      setOrders((prev) => prev.map((o) => (o.orderCode === code ? order : o)));
      showToast(`Order ${code} cancelled.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCancelBooking = async (code) => {
    try {
      const { reservation } = await api.cancelReservation(code);
      setBookings((prev) => prev.map((r) => (r.bookingCode === code ? reservation : r)));
      showToast(`Table booking ${code} cancelled.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <div className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6 mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-primary/15 text-primary">
            <User className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-playfair text-2xl sm:text-3xl font-bold text-stone-100">
              {user?.fullName}
            </h1>
            <p className="text-xs text-stone-400">
              Username: <span className="text-primary font-bold">@{user?.username}</span> &bull;{' '}
              {user?.email}
            </p>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onOpenReserve}
            className="px-4 py-2.5 rounded-xl bg-primary text-coffee-950 text-xs font-bold uppercase tracking-wider hover:bg-primary-light transition"
          >
            Book Table
          </button>
          <button
            type="button"
            onClick={loadHistory}
            className="p-2.5 rounded-xl bg-coffee-950 border border-coffee-800 text-primary hover:border-primary"
            title="Refresh history"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Calendar className="h-5 w-5 text-primary" />
            <h2 className="font-playfair text-2xl font-bold text-stone-100">
              My Table Bookings ({bookings.length})
            </h2>
          </div>

          {loading ? (
            <p className="text-xs text-stone-400 py-8 text-center">Loading your bookings...</p>
          ) : bookings.length === 0 ? (
            <p className="text-xs text-stone-400 py-8 text-center">
              You have no table reservations yet.
            </p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.bookingCode}
                  className="bg-coffee-950 border border-coffee-800 rounded-xl p-4 space-y-2 text-xs"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-primary text-sm">
                      {b.bookingCode} &bull; Table {b.tableNumber}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        b.status === 'Confirmed'
                          ? 'bg-emerald-950 text-emerald-300'
                          : b.status === 'Pending'
                          ? 'bg-primary/15 text-primary'
                          : 'bg-red-950 text-red-300'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <p className="text-stone-300">
                    {b.date} at {b.time} &bull; {b.guests} guest(s) ({b.zone})
                  </p>
                  {(b.status === 'Pending' || b.status === 'Confirmed') && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b.bookingCode)}
                      className="px-3 py-1.5 rounded-lg border border-red-500/40 text-red-300 hover:bg-red-950/40 font-bold"
                    >
                      Cancel Table Booking
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <h2 className="font-playfair text-2xl font-bold text-stone-100">
              My Food Orders ({orders.length})
            </h2>
          </div>

          {loading ? (
            <p className="text-xs text-stone-400 py-8 text-center">Loading your orders...</p>
          ) : orders.length === 0 ? (
            <p className="text-xs text-stone-400 py-8 text-center">
              You have not placed any food orders yet.
            </p>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div
                  key={o.orderCode}
                  className="bg-coffee-950 border border-coffee-800 rounded-xl p-4 space-y-2.5 text-xs"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-primary text-sm">{o.orderCode}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        o.status === 'Completed'
                          ? 'bg-emerald-950 text-emerald-300'
                          : o.status === 'Cancelled'
                          ? 'bg-red-950 text-red-300'
                          : 'bg-primary/15 text-primary'
                      }`}
                    >
                      {o.status}
                    </span>
                  </div>
                  <div className="space-y-1 text-stone-300">
                    {o.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>
                          {item.quantity}x {item.name}
                        </span>
                        <span>${(item.unitPrice * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-coffee-800 font-bold">
                    <span className="text-stone-400">{o.prepTime}</span>
                    <span className="text-primary text-sm">${o.total.toFixed(2)}</span>
                  </div>
                  {(o.status === 'Pending' || o.status === 'Preparing' || o.status === 'Ready') && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(o.orderCode)}
                      className="px-3 py-1.5 rounded-lg border border-red-500/40 text-red-300 hover:bg-red-950/40 font-bold"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
