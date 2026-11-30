import { useEffect } from 'react';
import { useDownloadStore } from '@/stores/useDownloadStore';
import { downloadBridge } from '@/native/DownloadBridge';
import { useLibraryStore } from '@/stores/useLibraryStore';

export function useDownloads() {
  const { downloads, status, error, pauseDownload, resumeDownload, cancelDownload, addDownload, updateProgress, setError, loadFromStorage } = useDownloadStore();
  const { games } = useLibraryStore();

  useEffect(() => {
    loadFromStorage();

    const subProgress = downloadBridge.subscribe('download:progress', (event) => {
      updateProgress(event.downloadId, {
        progress: event.progress ?? 0,
        downloadSpeed: event.speed ?? 0,
        status: (event.status as any) || 'downloading',
      });
    });
    const subCompleted = downloadBridge.subscribe('download:completed', (event) => {
      updateProgress(event.downloadId, { status: 'completed', progress: 100 });
    });
    const subError = downloadBridge.subscribe('download:error', (event) => {
      setError(event.downloadId, event.error ?? 'Errore download');
    });

    return () => {
      subProgress();
      subCompleted();
      subError();
    };
  }, [loadFromStorage, updateProgress, setError]);

  const gameById = (id: string) => games.find((g) => g.id === id);

  return {
    downloads,
    status,
    error,
    pauseDownload,
    resumeDownload,
    cancelDownload,
    addDownload,
    gameById,
  };
}
