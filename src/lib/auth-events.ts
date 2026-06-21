const AUTH_CHANGE_EVENT = 'mascotas:auth-change';

/**
 * Navbar reads auth state from localStorage but persists across client-side
 * navigations (it lives in the root layout), so it never re-runs its mount
 * effect when LoginForm/RegisterForm/logout write to localStorage elsewhere.
 * This event is how those writers tell it to re-check.
 */
export function notifyAuthChange() {
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function onAuthChange(handler: () => void) {
  window.addEventListener(AUTH_CHANGE_EVENT, handler);
  return () => window.removeEventListener(AUTH_CHANGE_EVENT, handler);
}

/** Single source of truth for logging out client-side, so every "Cerrar sesión" button clears the same keys and notifies the Navbar. */
export function clearAuth() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('userId');
  localStorage.removeItem('userName');
  notifyAuthChange();
}
