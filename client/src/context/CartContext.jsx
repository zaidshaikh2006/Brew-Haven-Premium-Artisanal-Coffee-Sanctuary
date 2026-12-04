import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

function cartKeyFor(userId) {
  return `rh_cart_${userId || 'guest'}`;
}

function codesKeyFor(userId) {
  return `rh_codes_${userId || 'guest'}`;
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id || 'guest';

  const [items, setItems] = useState([]);
  const [recentCodes, setRecentCodes] = useState({ orders: [], reservations: [] });
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [cartOpen, setCartOpen] = useState(false);

  // Whenever the active user changes (login / register / logout), load ONLY that user's tray & codes
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(cartKeyFor(userId));
      setItems(savedCart ? JSON.parse(savedCart) : []);
    } catch {
      setItems([]);
    }

    try {
      const savedCodes = localStorage.getItem(codesKeyFor(userId));
      setRecentCodes(
        savedCodes ? JSON.parse(savedCodes) : { orders: [], reservations: [] }
      );
    } catch {
      setRecentCodes({ orders: [], reservations: [] });
    }

    setPromoCodeInput('');
    setCartOpen(false);
  }, [userId]);

  useEffect(() => {
    try {
      localStorage.setItem(cartKeyFor(userId), JSON.stringify(items));
    } catch {
      // Ignore storage quota issues safely
    }
  }, [items, userId]);

  useEffect(() => {
    try {
      localStorage.setItem(codesKeyFor(userId), JSON.stringify(recentCodes));
    } catch {
      // Ignore storage quota issues safely
    }
  }, [recentCodes, userId]);

  const addMenuItem = (menuItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => !i.isCustomBrew && i.slug === menuItem.slug);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + 1) };
        return next;
      }
      return [
        ...prev,
        {
          id: menuItem.slug,
          slug: menuItem.slug,
          name: menuItem.name,
          unitPrice: menuItem.price,
          quantity: 1,
          isCustomBrew: false,
        },
      ];
    });
  };

  const addCustomBrew = (customSpec, unitPrice) => {
    const specKey = JSON.stringify(customSpec);
    const baseShort = customSpec.bean.split(' (')[0];
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.isCustomBrew && JSON.stringify(i.customSpec) === specKey);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + 1) };
        return next;
      }
      return [
        ...prev,
        {
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          slug: 'custom-brew',
          name: `Custom ${customSpec.size} ${baseShort}`,
          unitPrice,
          quantity: 1,
          isCustomBrew: true,
          customSpec,
        },
      ];
    });
  };

  const updateQuantity = (id, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setItems([]);
    setPromoCodeInput('');
  };

  const saveOrderCode = (code) => {
    setRecentCodes((prev) => ({
      ...prev,
      orders: [code, ...prev.orders.filter((c) => c !== code)].slice(0, 6),
    }));
  };

  const saveBookingCode = (code) => {
    setRecentCodes((prev) => ({
      ...prev,
      reservations: [code, ...prev.reservations.filter((c) => c !== code)].slice(0, 6),
    }));
  };

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => Number(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        promoCodeInput,
        setPromoCodeInput,
        cartOpen,
        setCartOpen,
        addMenuItem,
        addCustomBrew,
        updateQuantity,
        removeItem,
        clearCart,
        recentCodes,
        saveOrderCode,
        saveBookingCode,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
