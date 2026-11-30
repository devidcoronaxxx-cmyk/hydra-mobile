import { useEffect } from 'react';
import { useRuntimeStore } from '@/stores/useRuntimeStore';
import { wineRuntime } from '@/native/WineRuntimeBridge';

export function useRuntime() {
  const { status, progress, currentGameId, error, setStatus, setProgress, setError, clearError, reset } = useRuntimeStore();

  useEffect(() => {
    const sub = wineRuntime.subscribe('runtime:ready', (event) => {
      setStatus('ready', { progress: 100 });
    });
    const subRun = wineRuntime.subscribe('runtime:running', (event) => {
      setStatus('running', { currentGameId: event.gameId });
    });
    const subStop = wineRuntime.subscribe('runtime:stopped', () => {
      setStatus('stopped');
    });
    const subErr = wineRuntime.subscribe('runtime:error', (event) => {
      setStatus('error', { error: event.error });
    });

    return () => {
      sub();
      subRun();
      subStop();
      subErr();
    };
  }, [setStatus, setError]);

  const initialize = async () => {
    setStatus('initializing', { progress: 0 });
    try {
      await wineRuntime.initialize((p) => setProgress(p));
      setStatus('ready', { progress: 100 });
    } catch (e: any) {
      setStatus('error', { error: e.message });
    }
  };

  const launch = (exePath: string) => {
    return wineRuntime.launch(exePath);
  };

  const stop = () => {
    return wineRuntime.stop();
  };

  return {
    status,
    progress,
    currentGameId,
    error,
    initialize,
    launch,
    stop,
    clearError,
    reset,
  };
}
