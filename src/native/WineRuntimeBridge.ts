import { NativeModules, EventEmitter, EmitterSubscription } from 'react-native';

const { WineRuntime } = NativeModules;

export type RuntimeEventType =
  | 'runtime:progress'
  | 'runtime:ready'
  | 'runtime:running'
  | 'runtime:stopped'
  | 'runtime:error';

export interface RuntimeEvent {
  type: RuntimeEventType;
  status: string;
  progress?: number;
  error?: string;
  gameId?: string;
}

class WineRuntimeBridge {
  private listeners = new Map<RuntimeEventType, (event: RuntimeEvent) => void>();
  private subscription?: EmitterSubscription;

  initialize(onProgress?: (percent: number) => void): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!WineRuntime) {
        reject(new Error('WineRuntime native module non disponibile'));
        return;
      }
      WineRuntime.initialize()
        .then(() => resolve())
        .catch((err: any) => reject(err));
    });
  }

  launch(exePath: string): Promise<void> {
    if (!WineRuntime) {
      return Promise.reject(new Error('WineRuntime native module non disponibile'));
    }
    return WineRuntime.launch(exePath);
  }

  stop(): Promise<void> {
    if (!WineRuntime) {
      return Promise.reject(new Error('WineRuntime native module non disponibile'));
    }
    return WineRuntime.stop();
  }

  subscribe(type: RuntimeEventType, callback: (event: RuntimeEvent) => void): () => void {
    this.listeners.set(type, callback);
    if (!this.subscription) {
      this.subscription = new EventEmitter(WineRuntime).addListener(
        'runtimeEvent',
        (event: RuntimeEvent) => {
          const cb = this.listeners.get(event.type as RuntimeEventType);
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

export const wineRuntime = new WineRuntimeBridge();
