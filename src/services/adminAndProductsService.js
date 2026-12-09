const BASE_URL = '/api';
const ADMIN_TOKEN_KEY = 'rekids_admin_token';

function getParentToken() {
  const keys = [
    'token',
    'accessToken',
    'authToken',
    'rekids_token',
    'rekids_user_token',
    'userToken',
  ];
  for (const key of keys) {
    const val = localStorage.getItem(key) || sessionStorage.getItem(key);
    if (val) return val.replace(/^Bearer\s+/i, '');
  }
  return null;
}

export function getAdminToken() {
  const val = localStorage.getItem(ADMIN_TOKEN_KEY);
  return val ? val.replace(/^Bearer\s+/i, '') : null;
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token.replace(/^Bearer\s+/i, ''));
  } else {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

async function apiRequest(path, { method = 'GET', body, tokenType = 'none' } = {}) {
 const headers = {
    Accept: 'application/json',
    'ngrok-skip-browser-warning': 'true',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (tokenType === 'admin') {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  } else if (tokenType === 'parent') {
    const token = getParentToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      `فشل الطلب (${method} ${path}) برمز حالة (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

// --- 1. Admin Auth ---
export async function loginAdmin({ email, password }) {
  const res = await apiRequest('/admin/auth/login', {
    method: 'POST',
    body: { email, password },
    tokenType: 'none',
  });
  const token = res?.accessToken || res?.token || res?.data?.accessToken;
  if (token) {
    setAdminToken(token);
  }
  return res;
}

// --- 2. Admin Products ---
export async function getAdminAllProducts() {
  const res = await apiRequest('/admin/products', {
    method: 'GET',
    tokenType: 'admin',
  });
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.products)) return res.products;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

export async function getAdminPendingProducts() {
  const res = await apiRequest('/admin/products/pending', {
    method: 'GET',
    tokenType: 'admin',
  });
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.products)) return res.products;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

export async function createAdminProduct(payload) {
  return apiRequest('/admin/products', {
    method: 'POST',
    body: {
      name: payload.name,
      description: payload.description,
      size: payload.size,
      price: Number(payload.price),
      categoryId: Number(payload.categoryId || 1),
    },
    tokenType: 'admin',
  });
}

export async function updateAdminProduct(productId, payload) {
  return apiRequest(`/admin/products/${productId}`, {
    method: 'PATCH',
    body: payload,
    tokenType: 'admin',
  });
}

export async function reviewAdminProduct(productId, status) {
  return apiRequest(`/admin/products/${productId}/review`, {
    method: 'PATCH',
    body: { status }, // "Approved" | "Rejected"
    tokenType: 'admin',
  });
}

export async function deleteAdminProduct(productId) {
  return apiRequest(`/admin/products/${productId}`, {
    method: 'DELETE',
    tokenType: 'admin',
  });
}

// --- 3. Parent / Public Products ---
export async function createParentProduct(payload) {
  return apiRequest('/products', {
    method: 'POST',
    body: {
      name: payload.name,
      description: payload.description,
      size: payload.size,
      price: Number(payload.price),
      categoryId: Number(payload.categoryId || 1),
    },
    tokenType: 'parent',
  });
}

export async function getApprovedPublicProducts() {
  const res = await apiRequest('/products', {
    method: 'GET',
    tokenType: 'none',
  });
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.products)) return res.products;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}