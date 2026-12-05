import { apiFetch } from './apiClient';

export function loginRequest(credentials) {
  return apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function registerRequest(userData) {
  return apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
}

export function fetchCurrentUser() {
  return apiFetch('/auth/profile', {
    method: 'GET',
  });
}