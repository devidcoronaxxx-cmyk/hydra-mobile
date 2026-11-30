import axios, { AxiosInstance } from 'axios';
import * as Keychain from 'react-native-keychain';

const KEYCHAIN_SERVICE = 'hydra-mobile';
const KEYCHAIN_KEY = 'auth-token';

let baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.hydra.example.com';

export const setApiBaseUrl = (url: string) => {
  baseUrl = url;
};

export const getApiBaseUrl = () => baseUrl;

export const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: baseUrl,
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
  });

  client.interceptors.request.use(async (config) => {
    try {
      const credentials = await Keychain.getGenericPassword(KEYCHAIN_SERVICE);
      if (credentials?.password) {
        config.headers.Authorization = `Bearer ${credentials.password}`;
      }
    } catch {
      // no token yet
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          const { default: api } = await import('./apiRefresh');
          const refreshed = await api.refreshToken();
          if (refreshed) {
            return client(originalRequest);
          }
        } catch {
          // fall through
        }
        import('@/stores/useAuthStore').then(({ useAuthStore }) => {
          useAuthStore.getState().logout();
        });
        return Promise.reject(error);
      }
      if (error.response?.status === 500) {
        console.error('[API] Server error 500');
      }
      if (error.code === 'ECONNABORTED') {
        console.error('[API] Request timeout');
      }
      return Promise.reject(error);
    }
  );

  return client;
};

export const apiClient = createApiClient();
