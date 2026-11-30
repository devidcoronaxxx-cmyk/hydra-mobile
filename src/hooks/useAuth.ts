import { useAuthStore } from '@/stores/useAuthStore';

export function useAuth() {
  const store = useAuthStore();
  return {
    status: store.status,
    token: store.token,
    email: store.email,
    error: store.error,
    login: store.login,
    logout: store.logout,
    restoreSession: store.restoreSession,
    isAuthenticated: store.status === 'authenticated',
  };
}
