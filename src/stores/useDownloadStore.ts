import { create } from 'zustand';
import type { DownloadItem, DownloadStatus, DownloadType } from '@/types';

const STORAGE_KEY = 'hydra-downloads';
const MAX_CONCURRENT = 2;

const emptyDownload: DownloadItem = {
  id: '',
  gameId: '',
  type: 'http',
  url: '',
  fileName: '',
  status: 'queued',
  progress: 0,
  downloadSpeed: 0,
  uploadSpeed: 0,
  timeRemaining: 0,
  numPeers: 0,
  numSeeds: 0,
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export const useDownloadStore = create<{
  downloads: DownloadItem[];
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string;
  addDownload: (item: Omit<DownloadItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  pauseDownload: (id: string) => void;
  resumeDownload: (id: string) => void;
  cancelDownload: (id: string) => void;
  updateProgress: (id: string, patch: Partial<DownloadItem>) => void;
  setError: (id: string, message: string) => void;
  loadFromStorage: () => void;
  saveToStorage: () => void;
  getDownloadById: (id: string) => DownloadItem | undefined;
  getDownloadByGameId: (gameId: string) => DownloadItem | undefined;
  isGameDownloading: (gameId: string) => boolean;
  activeDownloads: () => DownloadItem[];
}>((set, get) => ({
  downloads: [],
  status: 'idle',
  error: undefined,

  addDownload: (item) => {
    const download: DownloadItem = {
      ...emptyDownload,
      ...item,
      id: `dl_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    set((state) => {
      const next = [...state.downloads, download];
      return { downloads: next };
    });
    get().saveToStorage();
  },

  pauseDownload: (id) => {
    set((state) => ({
      downloads: state.downloads.map((d) =>
        d.id === id ? { ...d, status: 'paused', updatedAt: Date.now() } : d
      ),
    }));
    get().saveToStorage();
  },

  resumeDownload: (id) => {
    set((state) => ({
      downloads: state.downloads.map((d) =>
        d.id === id ? { ...d, status: 'downloading', updatedAt: Date.now() } : d
      ),
    }));
    get().saveToStorage();
  },

  cancelDownload: (id) => {
    set((state) => ({
      downloads: state.downloads.filter((d) => d.id !== id),
    }));
    get().saveToStorage();
  },

  updateProgress: (id, patch) => {
    set((state) => ({
      downloads: state.downloads.map((d) =>
        d.id === id ? { ...d, ...patch, updatedAt: Date.now() } : d
      ),
    }));
  },

  setError: (id, message) => {
    set((state) => ({
      downloads: state.downloads.map((d) =>
        d.id === id ? { ...d, status: 'error', errorMessage: message, updatedAt: Date.now() } : d
      ),
    }));
    get().saveToStorage();
  },

  loadFromStorage: () => {
    try {
      const raw = typeof globalThis !== 'undefined' && (globalThis as any).localStorage
        ? (globalThis as any).localStorage.getItem(STORAGE_KEY)
        : null;
      if (raw) {
        const parsed = JSON.parse(raw) as DownloadItem[];
        set({ downloads: parsed, status: 'success' });
      }
    } catch {
      set({ status: 'idle' });
    }
  },

  saveToStorage: () => {
    try {
      const raw = JSON.stringify(get().downloads);
      if (typeof globalThis !== 'undefined' && (globalThis as any).localStorage) {
        (globalThis as any).localStorage.setItem(STORAGE_KEY, raw);
      }
    } catch {
      // ignore
    }
  },

  getDownloadById: (id) => get().downloads.find((d) => d.id === id),

  getDownloadByGameId: (gameId) => get().downloads.find((d) => d.gameId === gameId),

  isGameDownloading: (gameId) => {
    const d = get().downloads.find((x) => x.gameId === gameId);
    return d ? d.status === 'downloading' || d.status === 'queued' : false;
  },

  activeDownloads: () => get().downloads.filter((d) => d.status === 'downloading'),
}));

export { MAX_CONCURRENT };
