import { create } from 'zustand';
import type { RuntimeStatus } from '@/types';

export const useRuntimeStore = create<{
  status: RuntimeStatus;
  progress: number;
  currentGameId?: string;
  error?: string;
  setStatus: (status: RuntimeStatus, patch?: { progress?: number; error?: string; currentGameId?: string }) => void;
  setProgress: (progress: number) => void;
  setError: (message: string) => void;
  clearError: () => void;
  reset: () => void;
}>((set) => ({
  status: 'uninitialized',
  progress: 0,
  currentGameId: undefined,
  error: undefined,

  setStatus: (status, patch) => {
    set({
      status,
      progress: patch?.progress ?? 0,
      error: patch?.error,
      currentGameId: patch?.currentGameId,
    });
  },

  setProgress: (progress) => set({ progress }),

  setError: (message) => set({ status: 'error', error: message }),

  clearError: () => set({ error: undefined }),

  reset: () => set({ status: 'uninitialized', progress: 0, currentGameId: undefined, error: undefined }),
}));
