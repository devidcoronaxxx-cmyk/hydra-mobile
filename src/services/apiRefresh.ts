import * as Keychain from 'react-native-keychain';

const KEYCHAIN_SERVICE = 'hydra-mobile';
const KEYCHAIN_KEY = 'auth-token';

export const refreshToken = async (): Promise<boolean> => {
  try {
    const credentials = await Keychain.getGenericPassword(KEYCHAIN_SERVICE);
    if (!credentials?.password) return false;
    const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.hydra.example.com';
    const { default: axios } = await import('axios');
    const response = await axios.post(`${baseUrl}/auth/refresh`, {}, {
      headers: { Authorization: `Bearer ${credentials.password}` },
      timeout: 10000,
    });
    const token = (response.data as { token?: string }).token;
    if (token) {
      await Keychain.setGenericPassword(KEYCHAIN_SERVICE, KEYCHAIN_KEY, token);
      return true;
    }
    return false;
  } catch {
    return false;
  }
};
