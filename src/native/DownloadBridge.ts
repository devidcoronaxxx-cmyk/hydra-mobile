import { NativeModules, EventEmitter, EmitterSubscription } from 'react-native';

const { DownloadManager } = NativeModules;

export type DownloadEventType =
  | 'download:progress'
  | 'download:completed'
  | 'download:error'
  | 'download:state-changed';

export interface DownloadEvent {
  type: DownloadEventType;
  downloadId: string;
  status?: string;
  progress?: number;
  speed?: number;
  error?: string;
}

class DownloadBridge {
  private listeners = new Map<DownloadEventType, (event: DownloadEvent) => void>();
  private subscription?: EmitterSubscription;

  startTorrent(magnetLink: string, fileName: string, gameId: string): Promise<string> {
    if (!DownloadManager) {
      return Promise.reject(new Error('DownloadManager native module non disponibile'));
    }
    return DownloadManager.startTorrent(magnetLink, fileName, gameId);
  }

  startHttp(url: string, fileName: string, gameId: string): Promise<string> {
    if (!DownloadManager) {
      return Promise.reject(new Error('DownloadManager native module non disponibile'));
    }
    return DownloadManager.startHttp(url, fileName, gameId);
  }

  pause(downloadId: string): Promise<void> {
    if (!DownloadManager) return Promise.reject(new Error('DownloadManager non disponibile'));
    return DownloadManager.pause(downloadId);
  }

  resume(downloadId: string): Promise<void> {
    if (!DownloadManager) return Promise.reject(new Error('DownloadManager non disponibile'));
    return DownloadManager.resume(downloadId);
  }

  cancel(downloadId: string): Promise<void> {
    if (!DownloadManager) return Promise.reject(new Error('DownloadManager non disponibile'));
    return DownloadManager.cancel(downloadId);
  }

  subscribe(type: DownloadEventType, callback: (event: DownloadEvent) => void): () => void {
    this.listeners.set(type, callback);
    if (!this.subscription) {
      this.subscription = new EventEmitter(DownloadManager).addListener(
        'downloadEvent',
        (event: DownloadEvent) => {
          const cb = this.listeners.get(event.type as DownloadEventType);
          if (cb) cb(event);
        }
      );
    }
    return () => {
      this.listeners.delete(type);
      if (this.listeners.size === 0 && this.subscription) {
        this.subscription.remove();
        this.subscription = undefined;
      }
    };
  }
}

export const downloadBridge = new DownloadBridge();
