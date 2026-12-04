import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Users } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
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

export default function TableBookingSection({ onSelectTable, refreshKey = 0 }) {
  const today = getTodayStr();
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('10:00');
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getTableAvailability(date, time)
      .then((res) => {
        if (active) setTables(res.tables || []);
      })
      .catch(() => {
        if (active) setTables([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [date, time, refreshKey]);

  const handleBookClick = (tableNumber) => {
    if (!isAuthenticated) {
      showToast('Please log in to book a table.', 'error');
      navigate('/login');
      return;
    }
    onSelectTable({ tableNumber, date, time });
  };

  return (
    <section id="tables" className="py-24 bg-coffee-900 border-t border-coffee-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs uppercase tracking-[0.3em] text-primary font-bold">
              Live Table Availability
            </span>
            <h2 className="font-playfair text-3xl sm:text-5xl font-bold tracking-tight text-stone-50 mt-3">
              Café Tables &amp; Reservations
            </h2>
            <p className="text-stone-400 mt-3 max-w-2xl">
              Check all 6 café tables live on load. Duplicate and overlapping bookings are automatically prevented.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 items-center bg-coffee-950 p-3 rounded-2xl border border-coffee-800">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-1">
                Date
              </label>
              <input
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-coffee-900 border border-coffee-800 rounded-xl px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-1">
                Time Slot (1 hr)
              </label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="bg-coffee-900 border border-coffee-800 rounded-xl px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-primary"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-sm text-stone-400 py-10">Loading table availability...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tables.map((t) => (
              <div
                key={t.tableNumber}
                className={`rounded-2xl p-6 border transition flex flex-col justify-between gap-4 ${
                  t.available
                    ? 'bg-coffee-950 border-coffee-800 hover:border-primary/50'
                    : 'bg-red-950/20 border-red-900/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-playfair text-2xl font-bold text-stone-100">
                      Table {t.tableNumber}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                        t.available
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                          : 'bg-red-950 text-red-300 border border-red-500/30'
                      }`}
                    >
                      {t.available ? 'Available' : 'Booked'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-primary">{t.zone}</p>
                  <p className="text-xs text-stone-400 mt-1 flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" /> Seats up to {t.capacity} guest(s)
                  </p>
                  {t.bookedTimes && t.bookedTimes.length > 0 && (
                    <p className="text-[11px] text-amber-300/90 mt-2">
                      Booked slots on {date}: {t.bookedTimes.join(', ')}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!t.available}
                  onClick={() => handleBookClick(t.tableNumber)}
                  className="w-full py-3 rounded-xl bg-primary hover:bg-primary-light disabled:bg-coffee-800 disabled:text-stone-500 disabled:cursor-not-allowed text-coffee-950 font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2"
                >
                  <Calendar className="h-4 w-4" />
                  <span>{t.available ? `Book ${t.tableNumber} at ${time}` : 'Already Booked'}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
