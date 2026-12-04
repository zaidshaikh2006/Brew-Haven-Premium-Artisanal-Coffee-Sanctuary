import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, LogIn, Minus, Plus, ShoppingBag, Tag, Trash2, X, XCircle } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function CartDrawer({ onOpenTracker }) {
  const {
    items,
    subtotal,
    promoCodeInput,
    setPromoCodeInput,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeItem,
    clearCart,
    saveOrderCode,
  } = useCart();

  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [pickupAlias, setPickupAlias] = useState('');
  const [prepTime, setPrepTime] = useState('10 Minutes');
  const [notes, setNotes] = useState('');
  const [promoState, setPromoState] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    setConfirmedOrder(null);
    setPickupAlias(user?.fullName || '');
    setNotes('');
    setPromoState(null);
    setPromoError('');
  }, [user?.id, user?.fullName]);

  useEffect(() => {
    setPromoState(null);
    setPromoError('');
  }, [subtotal, promoCodeInput]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && cartOpen) setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const handleApplyPromo = async () => {
    if (!promoCodeInput.trim()) return;
    setPromoError('');
    try {
      const res = await api.validatePromo(promoCodeInput.trim(), subtotal);
      setPromoState(res);
      showToast(res.message);
    } catch (err) {
      setPromoState(null);
      setPromoError(err.message);
    }
  };

  const discountAmount = promoState?.valid ? promoState.discount || 0 : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!isAuthenticated) {
      showToast('Please log in to place your order.', 'error');
      setCartOpen(false);
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        pickupAlias: pickupAlias.trim() || user.fullName,
        prepTime,
        notes: notes.trim(),
        promoCode: promoState?.valid ? promoState.code : promoCodeInput.trim(),
        items: items.map((item) =>
          item.isCustomBrew
            ? { isCustomBrew: true, quantity: item.quantity, customSpec: item.customSpec }
            : { slug: item.slug, quantity: item.quantity, isCustomBrew: false }
        ),
      };

      const { order } = await api.createOrder(payload);
      saveOrderCode(order.orderCode);
      setConfirmedOrder(order);
      clearCart();
      setNotes('');
      setPromoState(null);
      showToast(`Order ${order.orderCode} placed successfully!`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelConfirmedOrder = async () => {
    if (!confirmedOrder) return;
    setCancelling(true);
    try {
      const { order } = await api.cancelOrder(confirmedOrder.orderCode);
      setConfirmedOrder(order);
      showToast(`Order ${order.orderCode} has been cancelled.`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div
      onClick={() => setCartOpen(false)}
      className="fixed inset-0 z-50 bg-coffee-950/80 backdrop-blur-sm flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-coffee-900 border-l border-coffee-800 h-full flex flex-col shadow-2xl"
      >
        <div className="p-5 border-b border-coffee-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <h3 className="font-playfair text-xl font-bold text-stone-100">
              Pickup Tray
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              setCartOpen(false);
            }}
            className="text-stone-400 hover:text-stone-200 p-1"
            aria-label="Close Tray"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {confirmedOrder ? (
            <div className="bg-coffee-950 border border-primary/40 rounded-2xl p-6 text-center space-y-4">
              {confirmedOrder.status === 'Cancelled' ? (
                <XCircle className="h-12 w-12 text-red-400 mx-auto" />
              ) : (
                <CheckCircle2 className="h-12 w-12 text-primary mx-auto" />
              )}
              <h4 className="font-playfair text-2xl font-bold text-stone-100">
                {confirmedOrder.status === 'Cancelled' ? 'Order Cancelled' : 'Order Placed!'}
              </h4>
              <p className="text-xs text-stone-400">
                {confirmedOrder.status === 'Cancelled'
                  ? 'This order has been cancelled.'
                  : 'Your order is saved to your account • Pay at Counter'}
              </p>

              <div className="bg-coffee-900 border border-coffee-800 rounded-xl py-3 px-4">
                <span className="text-[10px] uppercase tracking-widest text-stone-500 block">
                  Order ID
                </span>
                <span className="font-playfair text-3xl font-extrabold text-primary tracking-wider">
                  {confirmedOrder.orderCode}
                </span>
              </div>

              <div className="text-left text-xs space-y-1.5 text-stone-300 bg-coffee-900/60 p-4 rounded-xl">
                <div className="flex justify-between">
                  <span className="text-stone-400">Customer:</span>
                  <span className="font-bold">{confirmedOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Status:</span>
                  <span className="font-bold text-primary">{confirmedOrder.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Pickup In:</span>
                  <span className="font-bold">{confirmedOrder.prepTime}</span>
                </div>
                {confirmedOrder.bonusItem && (
                  <div className="flex justify-between text-primary">
                    <span>Complimentary Bonus:</span>
                    <span className="font-bold">{confirmedOrder.bonusItem}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-coffee-800 text-sm">
                  <span className="font-bold">Total:</span>
                  <span className="font-bold text-primary">
                    ${confirmedOrder.total.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const code = confirmedOrder.orderCode;
                    setConfirmedOrder(null);
                    setCartOpen(false);
                    onOpenTracker(code);
                  }}
                  className="flex-1 py-3 rounded-xl bg-primary text-coffee-950 font-bold text-xs uppercase tracking-wider hover:bg-primary-light transition"
                >
                  Track Live Status
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmedOrder(null)}
                  className="px-4 py-3 rounded-xl border border-coffee-700 text-stone-300 text-xs font-bold hover:border-primary transition"
                >
                  New Order
                </button>
              </div>

              {confirmedOrder.status !== 'Cancelled' && (
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={handleCancelConfirmedOrder}
                  className="w-full py-2.5 rounded-xl border border-red-500/40 text-red-300 hover:bg-red-950/40 font-bold text-xs uppercase tracking-wider transition disabled:opacity-50"
                >
                  {cancelling ? 'Cancelling...' : 'Cancel Order'}
                </button>
              )}
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <ShoppingBag className="h-12 w-12 text-stone-600 mx-auto" />
              <p className="font-playfair text-xl text-stone-300">Your tray is empty</p>
              <p className="text-xs text-stone-500 max-w-xs mx-auto">
                Add items from the Menu, Popular Picks, or Custom Drink Builder.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-coffee-950 border border-coffee-800 rounded-xl p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm text-stone-100 truncate">
                        {item.name}
                      </h4>
                      {item.isCustomBrew && item.customSpec && (
                        <p className="text-[11px] text-stone-400 mt-0.5 leading-snug">
                          {item.customSpec.bean.split(' (')[0]} &bull; {item.customSpec.milk} &bull;{' '}
                          {item.customSpec.sweetener}
                        </p>
                      )}
                      <p className="text-xs text-primary font-bold mt-1">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1.5 rounded-lg bg-coffee-900 border border-coffee-800 hover:border-primary text-stone-300"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1.5 rounded-lg bg-coffee-900 border border-coffee-800 hover:border-primary text-stone-300"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-red-400 ml-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-coffee-950 border border-coffee-800 rounded-xl p-3.5 space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400 flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-primary" /> Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                    placeholder="MORNING15 or FREEPASTRY"
                    className="flex-1 bg-coffee-900 border border-coffee-800 rounded-lg px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-3 py-2 bg-coffee-800 hover:bg-primary hover:text-coffee-950 text-stone-200 rounded-lg text-xs font-bold transition"
                  >
                    Apply
                  </button>
                </div>
                {promoError && <p className="text-[11px] text-red-400">{promoError}</p>}
                {promoState?.valid && (
                  <p className="text-[11px] text-primary font-semibold">{promoState.message}</p>
                )}
              </div>

              {isAuthenticated ? (
                <form id="checkout-form" onSubmit={handleCheckout} className="space-y-3">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                      Pickup Name
                    </label>
                    <input
                      type="text"
                      value={pickupAlias}
                      onChange={(e) => setPickupAlias(e.target.value)}
                      maxLength={40}
                      placeholder="Your name"
                      className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                      Pickup Timeframe
                    </label>
                    <select
                      value={prepTime}
                      onChange={(e) => setPrepTime(e.target.value)}
                      className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                    >
                      <option value="10 Minutes">Pickup in 10 Minutes</option>
                      <option value="20 Minutes">Pickup in 20 Minutes</option>
                      <option value="30 Minutes">Pickup in 30 Minutes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-bold text-stone-400 mb-1.5">
                      Kitchen Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      maxLength={200}
                      placeholder="Extra hot, less sugar, etc."
                      className="w-full bg-coffee-950 border border-coffee-800 rounded-xl px-3.5 py-2.5 text-sm text-stone-200 focus:outline-none focus:border-primary"
                    />
                  </div>
                </form>
              ) : (
                <div className="bg-coffee-950 border border-primary/30 rounded-xl p-4 text-center space-y-3">
                  <p className="text-xs text-stone-300">
                    Please log in to place your food order and track its status.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        navigate('/login');
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-primary text-coffee-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
                    >
                      <LogIn className="h-4 w-4" /> Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        navigate('/register');
                      }}
                      className="flex-1 py-2.5 rounded-xl border border-primary/50 text-primary font-bold text-xs uppercase tracking-wider"
                    >
                      Register
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {items.length > 0 && !confirmedOrder && isAuthenticated && (
          <div className="p-5 border-t border-coffee-800 bg-coffee-950 space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-stone-400">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-primary">
                  <span>Promo Discount</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              {promoState?.bonusItem && (
                <div className="flex justify-between text-primary">
                  <span>Bonus Item</span>
                  <span>{promoState.bonusItem} (FREE)</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-stone-100 pt-2 border-t border-coffee-800">
                <span>Pay at Counter</span>
                <span className="text-primary">${finalTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full py-3.5 bg-primary hover:bg-primary-light text-coffee-950 font-extrabold text-sm uppercase tracking-wider rounded-xl transition shadow-xl shadow-primary/20 disabled:opacity-50"
            >
              {submitting ? 'Sending Order...' : 'Place Pickup Order'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
