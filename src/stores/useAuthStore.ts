import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as Keychain from 'react-native-keychain';
import type { AuthState, AuthStatus } from '@/types';

const KEYCHAIN_SERVICE = 'hydra-mobile';
const KEYCHAIN_KEY = 'auth-token';

export const useAuthStore = create<AuthState & {
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  setToken: (token: string) => void;
  clearToken: () => void;
}>()(
  persist(
    (set) => ({
      status: 'idle',
      token: undefined,
      email: undefined,
      error: undefined,

      setToken: (token) => {
        Keychain.setGenericPassword(KEYCHAIN_SERVICE, KEYCHAIN_KEY, token);
        set({ token, status: 'authenticated', error: undefined });
      },

      clearToken: async () => {
        await Keychain.resetGenericPassword(KEYCHAIN_SERVICE);
        set({ token: undefined, status: 'idle', email: undefined, error: undefined });
      },

      login: async (email, password) => {
        set({ status: 'loading', error: undefined });
        try {
          const { default: axios } = await import('axios');
          const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.hydra.example.com';
          const response = await axios.post(`${baseUrl}/auth/login`, { email, password }, {
            timeout: 15000,
            headers: { 'Content-Type': 'application/json' },
          });
          const token = (response.data as { token: string }).token;
          await Keychain.setGenericPassword(KEYCHAIN_SERVICE, KEYCHAIN_KEY, token);
          set({ status: 'authenticated', token, email, error: undefined });
        } catch (err: any) {
          set({
            status: 'error',
            error: err.response?.status === 401
              ? 'Credenziali non valide'
              : err.response?.status === 500
                ? 'Errore del server, riprova più tardi'
                : 'Errore di connessione',
          });
        }
      },

      logout: async () => {
        await Keychain.resetGenericPassword(KEYCHAIN_SERVICE);
        set({ status: 'idle', token: undefined, email: undefined, error: undefined });
      },

      restoreSession: async () => {
        try {
          const credentials = await Keychain.getGenericPassword(KEYCHAIN_SERVICE);
          if (credentials) {
            set({ status: 'authenticated', token: credentials.password });
          } else {
            set({ status: 'idle' });
          }
        } catch {
          set({ status: 'idle' });
        }
      },
    }),
    {
      name: 'hydra-auth-storage',
      storage: createJSONStorage(() => ({
        getItem: async (key: string) => {
          const creds = await Keychain.getGenericPassword(KEYCHAIN_SERVICE);
          return creds ? JSON.stringify({ token: creds.password }) : null;
        },
        setItem: async (key: string, value: string) => {
          const parsed = JSON.parse(value);
          if (parsed.token) {
            await Keychain.setGenericPassword(KEYCHAIN_SERVICE, KEYCHAIN_KEY, parsed.token);
          }
        },
        removeItem: async (key: string) => {
          await Keychain.resetGenericPassword(KEYCHAIN_SERVICE);
        },
      })),
      partialize: () => ([]),
    }
  )
);
