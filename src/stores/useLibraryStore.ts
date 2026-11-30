import { create } from 'zustand';
import type { Game, ApiGame } from '@/types';
import { useAuthStore } from './useAuthStore';

const mapApiGame = (g: ApiGame): Game => ({
  id: g.id,
  title: g.title,
  coverUrl: g.cover_url,
  backgroundUrl: g.background_url,
  genre: g.genre,
  platform: g.platform,
  shop: g.shop,
  installed: !!g.download_type && g.download_type !== 'http',
  downloadType: g.download_type,
  magnetLink: g.magnet_link,
  httpUrl: g.http_url,
  systemRequirements: g.system_requirements,
  description: g.description,
});

export const useLibraryStore = create<{
  games: Game[];
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string;
  filters: {
    genre?: string;
    platform?: string;
    installed?: boolean;
  };
  searchQuery: string;
  setFilters: (filters: Partial<{ genre?: string; platform?: string; installed?: boolean }>) => void;
  setSearchQuery: (query: string) => void;
  fetchLibrary: () => Promise<void>;
  getGameById: (id: string) => Game | undefined;
  filteredGames: () => Game[];
}>((set, get) => ({
  games: [],
  status: 'idle',
  error: undefined,
  filters: {},
  searchQuery: '',

  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  setSearchQuery: (query) => set({ searchQuery: query }),

  filteredGames: () => {
    const { games, filters, searchQuery } = get();
    const q = searchQuery.toLowerCase();
    return games.filter((g) => {
      const matchQuery = q ? g.title.toLowerCase().includes(q) : true;
      const matchGenre = filters.genre ? g.genre === filters.genre : true;
      const matchPlatform = filters.platform ? g.platform === filters.platform : true;
      const matchInstalled = filters.installed !== undefined ? g.installed === filters.installed : true;
      return matchQuery && matchGenre && matchPlatform && matchInstalled;
    });
  },

  fetchLibrary: async () => {
    set({ status: 'loading', error: undefined });
    try {
      const { default: axios } = await import('axios');
      const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.hydra.example.com';
      const token = useAuthStore.getState().token;
      const response = await axios.get<LibraryResponse>(`${baseUrl}/library`, {
        timeout: 15000,
        headers: { Authorization: `Bearer ${token}` },
      });
      const games = response.data.games.map(mapApiGame);
      set({ games, status: 'success', error: undefined });
    } catch (err: any) {
      set({
        status: 'error',
        error: err.response?.status === 401
          ? 'Sessione scaduta, effettua di nuovo il login'
          : err.response?.status === 500
            ? 'Errore del server, riprova più tardi'
            : 'Errore di connessione',
      });
    }
  },

  getGameById: (id) => {
    return get().games.find((g) => g.id === id);
  },
}));
