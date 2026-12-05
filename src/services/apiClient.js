
const BASE_URL =
  import.meta.env.VITE_API_URL || 'https://hurray-opal-unnamed.ngrok-free.dev';

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('rekids_token');

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(
      Array.isArray(data?.message)
        ? data.message.join('، ')
        : data?.message || 'حدث خطأ في الاتصال بالخادم'
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}