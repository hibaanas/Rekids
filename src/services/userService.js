const BASE_URL = '/api';

function getStoredToken() {
  const keys = ['token', 'accessToken', 'authToken', 'rekids_token'];
  for (const key of keys) {
    const val = localStorage.getItem(key) || sessionStorage.getItem(key);
    if (val) return val.replace(/^Bearer\s+/i, '');
  }
  return null;
}

async function requestApi(path, { method = 'GET', body } = {}) {
  const token = getStoredToken();

  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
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

// --- الحساب ---
export async function getCurrentUser() {
  const res = await requestApi('/users/me', { method: 'GET' });
  return res?.user || res?.data || res;
}

export async function updateUserProfile(payload) {
  const res = await requestApi('/users/me', {
    method: 'PATCH',
    body: payload,
  });
  return {
    message: res?.message || 'تم تحديث بيانات الحساب بنجاح',
    user: res?.user || res?.data || res,
  };
}

export async function changeUserPassword(payload) {
  const res = await requestApi('/users/me/password', {
    method: 'PATCH',
    body: payload,
  });
  return {
    message: res?.message || 'تم تغيير كلمة المرور بنجاح',
  };
}

// --- الأطفال ---
export async function getAllChildren() {
  const res = await requestApi('/children', { method: 'GET' });
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.children)) return res.children;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

export async function getChildById(childId) {
  const res = await requestApi(`/children/${childId}`, { method: 'GET' });
  return res?.child || res?.data || res;
}

export async function addChild(payload) {
  const res = await requestApi('/children', {
    method: 'POST',
    body: payload,
  });
  return {
    message: res?.message || 'تمت إضافة الطفل بنجاح',
    child: res?.child || res?.data || res,
  };
}

export async function updateChild({ childId, payload }) {
  const res = await requestApi(`/children/${childId}`, {
    method: 'PATCH',
    body: payload,
  });
  return {
    message: res?.message || 'تم تعديل بيانات الطفل بنجاح',
    child: res?.child || res?.data || res,
  };
}

export async function deleteChild(childId) {
  const res = await requestApi(`/children/${childId}`, { method: 'DELETE' });
  return {
    message: res?.message || 'تم حذف الطفل بنجاح',
  };
}