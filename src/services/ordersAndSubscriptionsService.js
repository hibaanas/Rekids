const API_BASE = '/api';

const USER_TOKEN_KEYS = [
  'rekids_user_token',
  'rekids_token',
  'userToken',
  'accessToken',
  'token',
];

const ADMIN_TOKEN_KEYS = ['rekids_admin_token', 'adminToken'];

export function getUserToken() {
  for (const key of USER_TOKEN_KEYS) {
    const val = localStorage.getItem(key);
    if (val) return val;
  }
  return null;
}

export function getAdminToken() {
  for (const key of ADMIN_TOKEN_KEYS) {
    const val = localStorage.getItem(key);
    if (val) return val;
  }
  return null;
}

function buildHeaders(role = 'user', hasBody = false) {
  const token = role === 'admin' ? getAdminToken() : getUserToken();
  const headers = {
    'ngrok-skip-browser-warning': 'true',
  };

  if (hasBody) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function apiRequest(path, { method = 'GET', body, role = 'user' } = {}) {
  const hasBody = body !== undefined && body !== null;
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: buildHeaders(role, hasBody),
    body: hasBody ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => '');

  if (!response.ok) {
    const message =
      (typeof data === 'object' && data?.message) ||
      (typeof data === 'object' && data?.error) ||
      (typeof data === 'string' && data) ||
      `فشل الطلب (${response.status})`;

    const err = new Error(message);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

function normalizeList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
}

/* =========================================================
 * 1. Orders – طلبات المستخدم
 * ========================================================= */

export async function createOrder(payload) {
  return apiRequest('/orders', {
    method: 'POST',
    body: payload,
    role: 'user',
  });
}

export async function createPurchaseOrder({ childId, productId, quantity = 1, notes = '' }) {
  return createOrder({
    orderType: 'Purchase',
    notes,
    items: [
      {
        productId: Number(productId),
        childId: Number(childId),
        quantity: Number(quantity) || 1,
      },
    ],
  });
}

export async function createSellOrder({ childId, productId, quantity = 1, notes = '' }) {
  return createOrder({
    orderType: 'Sell',
    notes,
    items: [
      {
        productId: Number(productId),
        childId: Number(childId),
        quantity: Number(quantity) || 1,
      },
    ],
  });
}

export async function createRentalOrder({
  childId,
  productId,
  quantity = 1,
  startDate,
  endDate,
  notes = '',
}) {
  return createOrder({
    orderType: 'Rental',
    ...(notes ? { notes } : {}),
    items: [
      {
        productId: Number(productId),
        childId: Number(childId),
        quantity: Number(quantity) || 1,
        startDate,
        endDate,
      },
    ],
  });
}

export async function createExchangeOrder({
  childId,
  productId,
  oldProductId,
  quantity = 1,
  reason = '',
  notes = '',
}) {
  return createOrder({
    orderType: 'Exchange',
    ...(notes ? { notes } : {}),
    items: [
      {
        productId: Number(productId),
        childId: Number(childId),
        quantity: Number(quantity) || 1,
        oldProductId: Number(oldProductId),
        reason,
      },
    ],
  });
}

export async function getMyOrders() {
  const data = await apiRequest('/orders/my', { role: 'user' });
  return normalizeList(data);
}

export async function getOrderById(id) {
  return apiRequest(`/orders/${id}`, { role: 'user' });
}

/* =========================================================
 * 2. Admin Orders – إدارة الطلبات
 * ========================================================= */

export async function getAdminAllOrders() {
  const data = await apiRequest('/admin/orders', { role: 'admin' });
  return normalizeList(data);
}

export async function getAdminOrderById(id) {
  return apiRequest(`/admin/orders/${id}`, { role: 'admin' });
}

export async function approveAdminOrder(id) {
  return apiRequest(`/admin/orders/${id}/approve`, {
    method: 'PATCH',
    role: 'admin',
  });
}

export async function rejectAdminOrder(id, reason = 'Product is not available') {
  return apiRequest(`/admin/orders/${id}/reject`, {
    method: 'PATCH',
    body: { reason },
    role: 'admin',
  });
}

export async function updateAdminOrderStatus(id, status) {
  return apiRequest(`/admin/orders/${id}/status`, {
    method: 'PATCH',
    body: { status },
    role: 'admin',
  });
}

/* =========================================================
 * 3. Rentals & 4. Exchanges – القراءة اليدوية عند الحاجة فقط
 * (الإنشاء التلقائي يتم داخل POST /orders)
 * ========================================================= */

export async function getMyRentals() {
  const data = await apiRequest('/rentals', { role: 'user' });
  return normalizeList(data);
}

export async function getRentalById(id) {
  return apiRequest(`/rentals/${id}`, { role: 'user' });
}

export async function getMyExchanges() {
  const data = await apiRequest('/exchanges', { role: 'user' });
  return normalizeList(data);
}

export async function getExchangeById(id) {
  return apiRequest(`/exchanges/${id}`, { role: 'user' });
}

/* =========================================================
 * 5. Subscriptions – الاشتراكات
 * ========================================================= */

export async function createSubscription({ childId, subscriptionPlanId }) {
  return apiRequest('/subscriptions', {
    method: 'POST',
    body: {
      childId: Number(childId),
      subscriptionPlanId: Number(subscriptionPlanId),
    },
    role: 'user',
  });
}

export async function getMySubscriptions() {
  const data = await apiRequest('/subscriptions', { role: 'user' });
  return normalizeList(data);
}

export async function getSubscriptionById(id) {
  return apiRequest(`/subscriptions/${id}`, { role: 'user' });
}

export async function cancelSubscriptionRenewal(id) {
  return apiRequest(`/subscriptions/${id}/cancel-renewal`, {
    method: 'PATCH',
    role: 'user',
  });
}

/* =========================================================
 * 6. Subscription Plans – الخطط (عام + أدمن)
 * ========================================================= */

export async function getActiveSubscriptionPlans() {
  const data = await apiRequest('/subscription-plans', { role: 'user' });
  return normalizeList(data);
}

export async function getSubscriptionPlanById(id) {
  return apiRequest(`/subscription-plans/${id}`, { role: 'user' });
}

export async function createAdminSubscriptionPlan({
  name,
  description,
  monthlyPrice,
}) {
  return apiRequest('/admin/subscription-plans', {
    method: 'POST',
    body: {
      name,
      description,
      monthlyPrice: Number(monthlyPrice),
    },
    role: 'admin',
  });
}

export async function getAdminAllSubscriptionPlans() {
  const data = await apiRequest('/admin/subscription-plans', { role: 'admin' });
  return normalizeList(data);
}

export async function getAdminSubscriptionPlanById(id) {
  return apiRequest(`/admin/subscription-plans/${id}`, { role: 'admin' });
}

export async function updateAdminSubscriptionPlan(id, payload) {
  return apiRequest(`/admin/subscription-plans/${id}`, {
    method: 'PATCH',
    body: payload,
    role: 'admin',
  });
}

export async function deactivateAdminSubscriptionPlan(id) {
  return apiRequest(`/admin/subscription-plans/${id}/deactivate`, {
    method: 'PATCH',
    role: 'admin',
  });
}