import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Check,
  Coffee,
  DollarSign,
  Edit3,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { VERIFIED_IMAGE_PRESETS } from '../data/constants';

const ORDER_STATUSES = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
const TIME_SLOTS = [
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

const emptyFoodForm = {
  name: '',
  desc: '',
  price: '4.50',
  category: 'hot-drinks',
  image: '/images/food/cappuccino.jpg',
  available: true,
  dietary: [],
};

export default function AdminDashboardPage({ onMenuChanged }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    todayBookings: 0,
    pendingBookings: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
  });
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [tables, setTables] = useState([]);
  const [filterDate, setFilterDate] = useState(getTodayStr());
  const [filterTime, setFilterTime] = useState('10:00');

  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);

  // Food Add/Edit State
  const [editingSlug, setEditingSlug] = useState(null);
  const [foodForm, setFoodForm] = useState(emptyFoodForm);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingFood, setSavingFood] = useState(false);

  const loadAll = async (dateVal = filterDate, timeVal = filterTime) => {
    setLoading(true);
    try {
      const [statsRes, usersRes, bookingsRes, ordersRes, menuRes] = await Promise.all([
        api.adminGetStats(),
        api.adminGetUsers(),
        api.adminGetBookings(dateVal, timeVal),
        api.adminGetOrders(),
        api.adminGetMenu(),
      ]);
      setStats(statsRes.stats || {});
      setUsers(usersRes.users || []);
      setBookings(bookingsRes.bookings || []);
      setTables(bookingsRes.tables || []);
      setOrders(ordersRes.orders || []);
      setMenuItems(menuRes.items || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleBookingSlotFilterChange = async (nextDate, nextTime) => {
    setFilterDate(nextDate);
    setFilterTime(nextTime);
    try {
      const res = await api.adminGetBookings(nextDate, nextTime);
      setBookings(res.bookings || []);
      setTables(res.tables || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBookingStatus = async (code, status) => {
    try {
      await api.adminUpdateBookingStatus(code, status);
      showToast(`Booking ${code} updated to ${status}.`);
      await loadAll(filterDate, filterTime);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleOrderStatus = async (code, status) => {
    try {
      await api.adminUpdateOrderStatus(code, status);
      showToast(`Order ${code} updated to ${status}.`);
      await loadAll(filterDate, filterTime);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUploadFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await api.adminUploadImage(file);
      setFoodForm((prev) => ({ ...prev, image: res.imageUrl }));
      showToast('Image uploaded successfully!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveFood = async (e) => {
    e.preventDefault();
    setSavingFood(true);
    try {
      const payload = {
        ...foodForm,
        price: Number(foodForm.price),
      };
      if (editingSlug) {
        await api.adminUpdateMenuItem(editingSlug, payload);
        showToast(`Updated "${foodForm.name}" successfully.`);
      } else {
        await api.adminCreateMenuItem(payload);
        showToast(`Added "${foodForm.name}" to the menu!`);
      }
      setEditingSlug(null);
      setFoodForm(emptyFoodForm);
      await loadAll(filterDate, filterTime);
      onMenuChanged?.();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingFood(false);
    }
  };

  const handleEditFood = (item) => {
    setEditingSlug(item.slug);
    setFoodForm({
      name: item.name,
      desc: item.desc,
      price: String(item.price),
      category: item.category,
      image: item.image,
      available: Boolean(item.available),
      dietary: item.dietary || [],
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFoodAvailability = async (slug) => {
    try {
      const { item } = await api.adminToggleMenuAvailability(slug);
      setMenuItems((prev) => prev.map((m) => (m.slug === slug ? item : m)));
      onMenuChanged?.();
      showToast(`${item.name} is now ${item.available ? 'Enabled' : 'Disabled'}.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteFood = async (item) => {
    if (!window.confirm(`Delete "${item.name}" from the menu?`)) return;
    try {
      await api.adminDeleteMenuItem(item.slug);
      setMenuItems((prev) => prev.filter((m) => m.slug !== item.slug));
      onMenuChanged?.();
      showToast(`Deleted "${item.name}".`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Logged out from Admin Dashboard.');
    navigate('/');
  };

  const toggleDietary = (tag) => {
    setFoodForm((prev) => ({
      ...prev,
      dietary: prev.dietary.includes(tag)
        ? prev.dietary.filter((t) => t !== tag)
        : [...prev.dietary, tag],
    }));
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Table Bookings', icon: Calendar },
    { id: 'orders', label: 'Food Orders', icon: ShoppingBag },
    { id: 'food', label: 'Food Management', icon: UtensilsCrossed },
    { id: 'users', label: 'Registered Users', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-coffee-950 text-stone-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-coffee-900 border-b lg:border-b-0 lg:border-r border-coffee-800 p-5 flex flex-col justify-between shrink-0">
        <div>
          <Link to="/" className="flex items-center gap-2.5 mb-8">
            <span className="p-2 bg-primary/15 rounded-xl text-primary">
              <Coffee className="h-5 w-5" />
            </span>
            <div>
              <span className="font-playfair text-lg font-bold text-stone-50">
                ROAST &amp; HEARTH
              </span>
              <p className="text-[9px] tracking-[0.25em] text-primary uppercase font-bold">
                ADMIN PORTAL
              </p>
            </div>
          </Link>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                    activeTab === item.id
                      ? 'bg-primary text-coffee-950'
                      : 'text-stone-300 hover:bg-coffee-800 hover:text-primary'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-6 border-t border-coffee-800 space-y-2">
          <p className="text-[11px] text-stone-400">
            Signed in as <span className="text-primary font-bold">@{user?.username}</span>
          </p>
          <Link
            to="/"
            className="block w-full text-center py-2 rounded-xl border border-coffee-700 hover:border-primary text-xs font-semibold text-stone-300"
          >
            View Customer Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2 rounded-xl border border-red-500/40 text-red-300 hover:bg-red-950/40 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-coffee-800">
          <div>
            <h1 className="font-playfair text-2xl sm:text-3xl font-bold text-stone-50">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-stone-400 mt-0.5">
              Live database data &bull; Roast &amp; Hearth Management
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadAll(filterDate, filterTime)}
              className="px-3.5 py-2 rounded-xl bg-coffee-900 border border-coffee-800 hover:border-primary text-primary text-xs font-bold flex items-center gap-1.5"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden px-3.5 py-2 rounded-xl border border-red-500/40 text-red-300 text-xs font-bold"
            >
              Logout
            </button>
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Registered Users', value: stats.totalUsers, icon: Users },
                { label: 'Total Table Bookings', value: stats.totalBookings, icon: Calendar },
                { label: "Today's Bookings", value: stats.todayBookings, icon: Calendar },
                { label: 'Pending Bookings', value: stats.pendingBookings, icon: Calendar },
                { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag },
                { label: 'Pending Orders', value: stats.pendingOrders, icon: ShoppingBag },
                {
                  label: 'Completed Revenue',
                  value: `$${Number(stats.totalRevenue || 0).toFixed(2)}`,
                  icon: DollarSign,
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="bg-coffee-900 border border-coffee-800 rounded-2xl p-5 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-stone-400 font-bold">
                        {card.label}
                      </p>
                      <p className="font-playfair text-3xl font-extrabold text-primary mt-1">
                        {card.value}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6">
                <h2 className="font-playfair text-xl font-bold mb-4">Recent Bookings</h2>
                {bookings.slice(0, 5).length === 0 ? (
                  <p className="text-xs text-stone-500">No bookings yet.</p>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    {bookings.slice(0, 5).map((b) => (
                      <div
                        key={b.bookingCode}
                        className="flex justify-between items-center bg-coffee-950 p-3 rounded-xl border border-coffee-800"
                      >
                        <div>
                          <span className="font-bold text-primary mr-2">{b.bookingCode}</span>
                          <span className="font-semibold">{b.customerName}</span>
                          <p className="text-stone-400">
                            Table {b.tableNumber} &bull; {b.date} at {b.time}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-coffee-800 font-bold">
                          {b.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6">
                <h2 className="font-playfair text-xl font-bold mb-4">Recent Orders</h2>
                {orders.slice(0, 5).length === 0 ? (
                  <p className="text-xs text-stone-500">No orders yet.</p>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    {orders.slice(0, 5).map((o) => (
                      <div
                        key={o.orderCode}
                        className="flex justify-between items-center bg-coffee-950 p-3 rounded-xl border border-coffee-800"
                      >
                        <div>
                          <span className="font-bold text-primary mr-2">{o.orderCode}</span>
                          <span className="font-semibold">{o.customerName}</span>
                          <p className="text-stone-400">
                            {o.items.length} item(s) &bull; ${Number(o.total).toFixed(2)}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-coffee-800 font-bold">
                          {o.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TABLE BOOKINGS */}
        {activeTab === 'bookings' && (
          <div className="space-y-8">
            {/* Live Table Availability / Occupancy */}
            <div className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="font-playfair text-xl font-bold">
                    Live Table Occupancy (Occupied vs Available)
                  </h2>
                  <p className="text-xs text-stone-400">
                    Inspect table availability for any date &amp; 1-hour slot.
                  </p>
                </div>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => handleBookingSlotFilterChange(e.target.value, filterTime)}
                    className="bg-coffee-950 border border-coffee-800 rounded-xl px-3 py-2 text-xs text-stone-200"
                  />
                  <select
                    value={filterTime}
                    onChange={(e) => handleBookingSlotFilterChange(filterDate, e.target.value)}
                    className="bg-coffee-950 border border-coffee-800 rounded-xl px-3 py-2 text-xs text-stone-200"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {tables.map((t) => (
                  <div
                    key={t.tableNumber}
                    className={`p-3.5 rounded-xl border text-xs ${
                      t.occupied
                        ? 'bg-red-950/35 border-red-500/40'
                        : 'bg-emerald-950/30 border-emerald-500/40'
                    }`}
                  >
                    <div className="flex justify-between items-center font-bold mb-1">
                      <span>{t.tableNumber}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] uppercase ${
                          t.occupied
                            ? 'bg-red-950 text-red-300'
                            : 'bg-emerald-950 text-emerald-300'
                        }`}
                      >
                        {t.occupied ? 'Occupied' : 'Available'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-300 truncate">{t.zone}</p>
                    <p className="text-[10px] text-stone-400 mt-1">
                      {t.occupied
                        ? `${t.occupiedBy} (${t.bookingCode})`
                        : `Seats up to ${t.capacity}`}
                    </p>
                    {t.bookedTimes && t.bookedTimes.length > 0 && (
                      <p className="text-[10px] text-amber-300 mt-1">
                        Booked: {t.bookedTimes.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Bookings List */}
            <div className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6 overflow-x-auto">
              <h2 className="font-playfair text-xl font-bold mb-4">
                All Table Bookings ({bookings.length})
              </h2>
              {bookings.length === 0 ? (
                <p className="text-xs text-stone-400 py-8 text-center">No bookings recorded yet.</p>
              ) : (
                <table className="w-full text-left text-xs min-w-[760px]">
                  <thead className="border-b border-coffee-800 text-stone-400 uppercase">
                    <tr>
                      <th className="py-3 pr-3">Code</th>
                      <th className="py-3 pr-3">Customer &amp; Contact</th>
                      <th className="py-3 pr-3">Table</th>
                      <th className="py-3 pr-3">Date &amp; Time</th>
                      <th className="py-3 pr-3">Guests</th>
                      <th className="py-3 pr-3">Status</th>
                      <th className="py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-coffee-850">
                    {bookings.map((b) => (
                      <tr key={b.bookingCode}>
                        <td className="py-3 pr-3 font-bold text-primary">{b.bookingCode}</td>
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-stone-100">{b.customerName}</div>
                          <div className="text-stone-400">
                            {b.contactInfo || b.customerEmail}
                          </div>
                        </td>
                        <td className="py-3 pr-3 font-semibold">
                          {b.tableNumber} ({b.zone})
                        </td>
                        <td className="py-3 pr-3">
                          {b.date} at {b.time}
                        </td>
                        <td className="py-3 pr-3">{b.guests}</td>
                        <td className="py-3 pr-3 font-bold">{b.status}</td>
                        <td className="py-3">
                          <div className="flex gap-1.5">
                            {b.status === 'Pending' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleBookingStatus(b.bookingCode, 'Confirmed')}
                                  className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold flex items-center gap-1"
                                >
                                  <Check className="h-3 w-3" /> Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleBookingStatus(b.bookingCode, 'Rejected')}
                                  className="px-2.5 py-1 rounded bg-red-950 text-red-300 border border-red-500/40 font-bold flex items-center gap-1"
                                >
                                  <X className="h-3 w-3" /> Reject
                                </button>
                              </>
                            )}
                            {(b.status === 'Pending' || b.status === 'Confirmed') && (
                              <button
                                type="button"
                                onClick={() => handleBookingStatus(b.bookingCode, 'Cancelled')}
                                className="px-2.5 py-1 rounded border border-red-500/40 text-red-300 hover:bg-red-950/40 font-bold"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: FOOD ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-playfair text-xl font-bold">
              All Customer Food Orders ({orders.length})
            </h2>
            {orders.length === 0 ? (
              <p className="text-xs text-stone-400 py-8 text-center">No orders placed yet.</p>
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.orderCode}
                    className="bg-coffee-950 border border-coffee-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-primary text-sm">{o.orderCode}</span>
                        <span className="font-semibold text-stone-100">{o.customerName}</span>
                        <span className="text-stone-400">(@{o.customerUsername})</span>
                        <span className="text-stone-500">
                          &bull; {o.createdAt ? new Date(o.createdAt).toLocaleString() : o.prepTime}
                        </span>
                      </div>
                      <p className="text-stone-300">
                        {o.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                        {o.bonusItem ? ` + Free ${o.bonusItem}` : ''}
                      </p>
                      <p className="font-bold text-primary">
                        Total: ${Number(o.total).toFixed(2)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {ORDER_STATUSES.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleOrderStatus(o.orderCode, st)}
                          className={`px-2.5 py-1.5 rounded-lg font-bold border transition ${
                            o.status === st
                              ? st === 'Cancelled'
                                ? 'bg-red-950 text-red-200 border-red-500'
                                : 'bg-primary text-coffee-950 border-primary'
                              : 'bg-coffee-900 text-stone-400 border-coffee-800 hover:border-primary/50'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: FOOD MANAGEMENT */}
        {activeTab === 'food' && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveFood}
              className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-playfair text-xl font-bold flex items-center gap-2">
                  {editingSlug ? <Edit3 className="h-5 w-5 text-primary" /> : <Plus className="h-5 w-5 text-primary" />}
                  <span>{editingSlug ? `Edit Food Item` : 'Add New Food Item'}</span>
                </h2>
                {editingSlug && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSlug(null);
                      setFoodForm(emptyFoodForm);
                    }}
                    className="text-xs text-stone-400 hover:text-primary"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-stone-400 mb-1">
                    Food Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={foodForm.name}
                    onChange={(e) => setFoodForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g., Classic Cappuccino"
                    className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase font-bold text-stone-400 mb-1">
                    Price ($) *
                  </label>
                  <input
                    type="number"
                    step="0.10"
                    min="0.50"
                    required
                    value={foodForm.price}
                    onChange={(e) => setFoodForm((f) => ({ ...f, price: e.target.value }))}
                    className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase font-bold text-stone-400 mb-1">
                    Category *
                  </label>
                  <select
                    value={foodForm.category}
                    onChange={(e) => setFoodForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200"
                  >
                    <option value="hot-drinks">Hot Drinks</option>
                    <option value="cold-drinks">Cold Drinks</option>
                    <option value="savory">Pizza &amp; Savory</option>
                    <option value="bakery">Pastries &amp; Desserts</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase font-bold text-stone-400 mb-1">
                  Description *
                </label>
                <input
                  type="text"
                  required
                  value={foodForm.desc}
                  onChange={(e) => setFoodForm((f) => ({ ...f, desc: e.target.value }))}
                  placeholder="Short appetizing description..."
                  className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-stone-400 mb-1">
                    Select Verified Dish Image
                  </label>
                  <select
                    value={
                      VERIFIED_IMAGE_PRESETS.some((p) => p.path === foodForm.image)
                        ? foodForm.image
                        : ''
                    }
                    onChange={(e) =>
                      e.target.value && setFoodForm((f) => ({ ...f, image: e.target.value }))
                    }
                    className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200"
                  >
                    <option value="">-- Custom / Uploaded Image --</option>
                    {VERIFIED_IMAGE_PRESETS.map((p) => (
                      <option key={p.path} value={p.path}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-bold text-stone-400 mb-1">
                    Or Upload Food Photo (JPG/PNG/WebP)
                  </label>
                  <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-coffee-950 border border-dashed border-primary/50 hover:border-primary rounded-xl text-xs font-bold text-primary cursor-pointer">
                    <Upload className="h-4 w-4" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Image File'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadFile}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <img
                  src={foodForm.image}
                  alt="Preview"
                  className="w-16 h-16 rounded-xl object-cover border border-coffee-700"
                />
                <div className="flex flex-wrap gap-2">
                  {['vegan', 'dairy-free', 'gluten-free', 'caffeine-free'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleDietary(tag)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                        foodForm.dietary.includes(tag)
                          ? 'border-primary bg-primary/15 text-primary'
                          : 'border-coffee-800 bg-coffee-950 text-stone-400'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs text-stone-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={foodForm.available}
                    onChange={(e) => setFoodForm((f) => ({ ...f, available: e.target.checked }))}
                    className="accent-primary"
                  />
                  <span>Available on Menu</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={savingFood}
                className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-light text-coffee-950 font-extrabold text-xs uppercase tracking-wider transition"
              >
                {savingFood ? 'Saving...' : editingSlug ? 'Save Changes' : 'Add Food Item'}
              </button>
            </form>

            {/* Food Items Grid with Matched Images */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {menuItems.map((item) => (
                <div
                  key={item.slug}
                  className="bg-coffee-900 border border-coffee-800 rounded-2xl p-4 flex items-start gap-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 rounded-xl object-cover border border-coffee-700 shrink-0 bg-coffee-850"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-playfair text-lg font-bold text-stone-100 truncate">
                        {item.name}
                      </h3>
                      <span className="text-primary font-bold text-sm shrink-0">
                        ${Number(item.price).toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-stone-400 mt-1 line-clamp-2">{item.desc}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => handleToggleFoodAvailability(item.slug)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                          item.available
                            ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                            : 'bg-red-950/60 border-red-500/40 text-red-300'
                        }`}
                      >
                        {item.available ? 'Available' : 'Disabled'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditFood(item)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-coffee-700 hover:border-primary text-stone-200 flex items-center gap-1"
                      >
                        <Edit3 className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFood(item)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-red-500/40 text-red-300 hover:bg-red-950/40 flex items-center gap-1"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: REGISTERED USERS */}
        {activeTab === 'users' && (
          <div className="bg-coffee-900 border border-coffee-800 rounded-2xl p-6 overflow-x-auto">
            <h2 className="font-playfair text-xl font-bold mb-4">
              Registered Users ({users.length})
            </h2>
            {users.length === 0 ? (
              <p className="text-xs text-stone-400 py-8 text-center">No customers registered yet.</p>
            ) : (
              <table className="w-full text-left text-xs min-w-[540px]">
                <thead className="border-b border-coffee-800 text-stone-400 uppercase">
                  <tr>
                    <th className="py-3 pr-3">Full Name</th>
                    <th className="py-3 pr-3">Generated Username</th>
                    <th className="py-3 pr-3">Email Address</th>
                    <th className="py-3">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-coffee-850">
                  {users.map((u) => (
                    <tr key={u._id || u.username}>
                      <td className="py-3 pr-3 font-semibold text-stone-100">{u.fullName}</td>
                      <td className="py-3 pr-3 font-bold text-primary">@{u.username}</td>
                      <td className="py-3 pr-3 text-stone-300">{u.email}</td>
                      <td className="py-3 text-stone-400">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
