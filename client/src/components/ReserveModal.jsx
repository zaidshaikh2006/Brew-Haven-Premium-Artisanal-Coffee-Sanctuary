import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CalendarCheck, LogIn, X, XCircle } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const TIME_OPTIONS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
];

function getTodayStr() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

export default function ReserveModal({
  open,
  onClose,
  onOpenTracker,
  initialSelection = null,
  onReservationChanged,
}) {
  const today = getTodayStr();
  const { user, isAuthenticated } = useAuth();
  const { saveBookingCode } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [date, setDate] = useState(today);
  const [time, setTime] = useState('10:00');
  const [tables, setTables] = useState([]);
  const [tableNumber, setTableNumber] = useState('T1');
  const [guests, setGuests] = useState(2);
  const [contactInfo, setContactInfo] = useState('');
  const [guestLabel, setGuestLabel] = useState('');
  const [loadingTables, setLoadingTables] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  // Reset modal user-specific state whenever the authenticated user changes
  useEffect(() => {
    setConfirmed(null);
    setErrorMsg('');
    setContactInfo('');
    setGuestLabel('');
  }, [user?.id]);

  useEffect(() => {
    if (open && initialSelection) {
      if (initialSelection.date) setDate(initialSelection.date);
      if (initialSelection.time) setTime(initialSelection.time);
      if (initialSelection.tableNumber) setTableNumber(initialSelection.tableNumber);
    }
  }, [open, initialSelection]);

  const loadAvailability = async (selectedDate, selectedTime) => {
    setLoadingTables(true);
    try {
      const res = await api.getTableAvailability(selectedDate, selectedTime);
      setTables(res.tables || []);
    } catch {
      setTables([]);
    } finally {
      setLoadingTables(false);
    }
  };

  useEffect(() => {
    if (!open || !date || !time) return;
    loadAvailability(date, time);
  }, [open, date, time]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const selectedTableObj = tables.find((t) => t.tableNumber === tableNumber);
  const maxGuests = selectedTableObj ? selectedTableObj.capacity : 6;

  const handleSelectTable = (t) => {
    setTableNumber(t.tableNumber);
    setErrorMsg('');
    if (guests > t.capacity) {
      setGuests(t.capacity);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const { reservation } = await api.createReservation({
        tableNumber,
        date,
        time,
        guests: Number(guests),
        contactInfo: contactInfo.trim() || user?.email || '',
        guestLabel: guestLabel.trim() || user?.fullName || 'Guest',
      });
      saveBookingCode(reservation.bookingCode);
      setConfirmed(reservation);
      onReservationChanged?.();
      showToast(`Table ${reservation.tableNumber} requested! Code: ${reservation.bookingCode}`);
    } catch (err) {
      setErrorMsg(err.message);
      showToast(err.message, 'error');
      loadAvailability(date, time);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelConfirmedBooking = async () => {
    if (!confirmed) return;
    setCancelling(true);
    try {
      const { reservation } = await api.cancelReservation(confirmed.bookingCode);
      setConfirmed(reservation);
      onReservationChanged?.();
      showToast(`Table booking ${reservation.bookingCode} cancelled.`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  const handleClose = () => {
    setConfirmed(null);
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-coffee-950/80 backdrop-blur-sm overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6 sm:p-8 w-full max-w-lg relative shadow-2xl my-8"
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-200 transition"
          aria-label="Close Modal"
        >
          <X className="h-6 w-6" />
        </button>

        {!isAuthenticated ? (
          <div className="text-center space-y-4 py-4">
            <LogIn className="h-10 w-10 text-primary mx-auto" />
            <h3 className="font-playfair text-2xl font-bold text-stone-100">
              Login Required to Book a Table
            </h3>
            <p className="text-xs text-stone-400">
              Please sign in with your Roast &amp; Hearth account so you can manage and track your table bookings.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('/login');
                }}
                className="flex-1 py-3 rounded-xl bg-primary text-coffee-950 font-bold text-xs uppercase tracking-wider"
              >
                Go to Login
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('/register');
                }}
                className="flex-1 py-3 rounded-xl border border-primary/40 text-primary font-bold text-xs uppercase tracking-wider"
              >
                Register
              </button>
            </div>
          </div>
        ) : confirmed ? (
          <div className="text-center space-y-4 py-2">
            {confirmed.status === 'Cancelled' ? (
              <XCircle className="h-12 w-12 text-red-400 mx-auto" />
            ) : (
              <CalendarCheck className="h-12 w-12 text-primary mx-auto" />
            )}
            <h3 className="font-playfair text-2xl font-bold text-stone-100">
              {confirmed.status === 'Cancelled' ? 'Booking Cancelled' : 'Table Booking Submitted!'}
            </h3>
            <div className="bg-coffee-950 border border-coffee-800 rounded-xl p-4">
              <span className="text-[10px] uppercase tracking-widest text-stone-500 block">
                Booking Code
              </span>
              <span className="font-playfair text-3xl font-extrabold text-primary">
                {confirmed.bookingCode}
              </span>
            </div>
            <div className="text-xs text-stone-300 space-y-1.5 bg-coffee-950/60 p-4 rounded-xl text-left">
              <div className="flex justify-between">
                <span className="text-stone-400">Customer:</span>
                <span className="font-bold">{confirmed.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Table:</span>
                <span className="font-bold text-primary">
                  {confirmed.tableNumber} ({confirmed.zone})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Date &amp; Time:</span>
                <span className="font-bold">
                  {confirmed.date} at {confirmed.time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Guests:</span>
                <span className="font-bold">{confirmed.guests}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Status:</span>
                <span className="font-bold text-primary">{confirmed.status}</span>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  const code = confirmed.bookingCode;
                  handleClose();
                  onOpenTracker(code);
                }}
                className="flex-1 py-3 rounded-xl bg-primary text-coffee-950 font-bold text-xs uppercase tracking-wider hover:bg-primary-light transition"
              >
                Manage Booking
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-3 rounded-xl border border-coffee-700 text-stone-300 text-xs font-bold"
              >
                Done
              </button>
            </div>

            {(confirmed.status === 'Pending' || confirmed.status === 'Confirmed') && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelConfirmedBooking}
                className="w-full py-2.5 rounded-xl border border-red-500/40 text-red-300 hover:bg-red-950/40 font-bold text-xs uppercase tracking-wider transition disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Table Booking'}
              </button>
            )}
          </div>
        ) : (
          <>
            <h3 className="font-playfair text-2xl font-bold text-stone-100 mb-1">
              Reserve a Café Table
            </h3>
            <p className="text-xs text-stone-400 mb-5">
              Choose your date, 60-minute slot, and table. Double-bookings are automatically blocked.
            </p>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setErrorMsg('');
                    }}
                    required
                    className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                    Time Slot (1 hr)
                  </label>
                  <select
                    value={time}
                    onChange={(e) => {
                      setTime(e.target.value);
                      setErrorMsg('');
                    }}
                    className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                  >
                    {TIME_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs uppercase tracking-widest font-bold text-stone-400">
                    Select Table {loadingTables ? '(Checking...)' : ''}
                  </label>
                  <span className="text-[10px] text-stone-500">Green = Open, Red = Booked</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {tables.map((t) => (
                    <button
                      key={t.tableNumber}
                      type="button"
                      onClick={() => handleSelectTable(t)}
                      className={`p-2.5 rounded-xl text-left border transition text-xs ${
                        tableNumber === t.tableNumber
                          ? t.available
                            ? 'border-primary bg-primary/15 text-primary'
                            : 'border-red-400 bg-red-950/60 text-red-200'
                          : t.available
                          ? 'border-coffee-800 bg-coffee-950 text-stone-200 hover:border-primary/50'
                          : 'border-red-900/60 bg-red-950/30 text-red-300/80'
                      }`}
                    >
                      <div className="flex justify-between items-center font-bold">
                        <span>{t.tableNumber}</span>
                        <span
                          className={`text-[9px] uppercase px-1.5 py-0.5 rounded ${
                            t.available
                              ? 'bg-emerald-950 text-emerald-300'
                              : 'bg-red-950 text-red-300'
                          }`}
                        >
                          {t.available ? 'Open' : 'Booked'}
                        </span>
                      </div>
                      <div className="text-[10px] text-stone-400 mt-0.5 truncate">{t.zone}</div>
                      <div className="text-[10px] text-stone-500">Up to {t.capacity} guests</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                    Guests (Max {maxGuests})
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                  >
                    {Array.from({ length: maxGuests }, (_, idx) => idx + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                    Contact Note / Phone
                  </label>
                  <input
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    maxLength={40}
                    placeholder={user?.email || 'Phone or contact note'}
                    className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                  Booking Label (Optional)
                </label>
                <input
                  type="text"
                  value={guestLabel}
                  onChange={(e) => setGuestLabel(e.target.value)}
                  maxLength={40}
                  placeholder={user?.fullName || 'Guest name'}
                  className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-primary hover:bg-primary-light text-coffee-950 font-extrabold text-sm uppercase tracking-wider rounded-xl transition shadow-xl shadow-primary/20 disabled:opacity-50"
              >
                {submitting ? 'Checking Availability...' : `Confirm Booking (${tableNumber})`}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
