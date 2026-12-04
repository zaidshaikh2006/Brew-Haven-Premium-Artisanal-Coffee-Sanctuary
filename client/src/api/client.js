async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? options.headers || {}
    : {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      };

  const res = await fetch(`/api${path}`, {
    credentials: 'include',
    headers,
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Request failed. Please try again.');
  }
  return data;
}

export const api = {
  getHealth: () => request('/health'),

  // Auth
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  // Public Menu & Promos & Reviews & Inquiries
  getMenu: () => request('/menu'),
  getPromos: () => request('/promos'),
  validatePromo: (code, subtotal) =>
    request('/promos/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    }),
  getReviews: () => request('/reviews'),
  createReview: (payload) =>
    request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  createInquiry: (payload) =>
    request('/inquiries', { method: 'POST', body: JSON.stringify(payload) }),

  // Customer Orders
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => request('/orders/mine'),
  getOrderByCode: (code) => request(`/orders/${encodeURIComponent(code)}`),
  cancelOrder: (code) =>
    request(`/orders/${encodeURIComponent(code)}`, { method: 'DELETE' }),

  // Table Availability & Customer Reservations
  getTableAvailability: (date, time) =>
    request(
      `/reservations/availability?date=${encodeURIComponent(date)}&time=${encodeURIComponent(time)}`
    ),
  getMyReservations: () => request('/reservations/mine'),
  createReservation: (payload) =>
    request('/reservations', { method: 'POST', body: JSON.stringify(payload) }),
  getReservationByCode: (code) =>
    request(`/reservations/${encodeURIComponent(code)}`),
  cancelReservation: (code) =>
    request(`/reservations/${encodeURIComponent(code)}`, { method: 'DELETE' }),

  // Admin APIs (role-protected on backend)
  adminGetStats: () => request('/admin/stats'),
  adminGetUsers: () => request('/admin/users'),
  adminGetBookings: (date, time) =>
    request(
      `/admin/bookings?date=${encodeURIComponent(date || '')}&time=${encodeURIComponent(time || '')}`
    ),
  adminUpdateBookingStatus: (code, status) =>
    request(`/admin/bookings/${encodeURIComponent(code)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminGetOrders: () => request('/admin/orders'),
  adminUpdateOrderStatus: (code, status) =>
    request(`/admin/orders/${encodeURIComponent(code)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminGetMenu: () => request('/admin/menu'),
  adminCreateMenuItem: (payload) =>
    request('/admin/menu', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateMenuItem: (slug, payload) =>
    request(`/admin/menu/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminToggleMenuAvailability: (slug) =>
    request(`/admin/menu/${encodeURIComponent(slug)}/availability`, { method: 'PATCH' }),
  adminDeleteMenuItem: (slug) =>
    request(`/admin/menu/${encodeURIComponent(slug)}`, { method: 'DELETE' }),
  adminUploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return request('/admin/upload', { method: 'POST', body: formData });
  },
};
