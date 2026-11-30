export type GameShop = 'steam' | 'epic' | 'custom' | 'launchbox';

export interface Game {
  id: string;
  title: string;
  coverUrl: string;
  backgroundUrl?: string;
  genre?: string;
  platform?: string;
  shop?: GameShop;
  installed: boolean;
  downloadType?: 'torrent' | 'http';
  magnetLink?: string;
  httpUrl?: string;
  systemRequirements?: string;
  description?: string;
  downloadId?: string;
}

export type DownloadType = 'torrent' | 'http';

export type DownloadStatus =
  | 'queued'
  | 'downloading'
  | 'paused'
  | 'completed'
  | 'error';

export interface DownloadItem {
  id: string;
  gameId: string;
  type: DownloadType;
  url: string;
  fileName: string;
  filePath?: string;
  status: DownloadStatus;
  progress: number; // 0-100
  downloadSpeed: number; // bytes/sec
  uploadSpeed: number; // bytes/sec
  timeRemaining: number; // seconds
  numPeers: number;
  numSeeds: number;
  errorMessage?: string;
  createdAt: number;
  updatedAt: number;
}

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'error';

export interface AuthState {
  status: AuthStatus;
  token?: string;
  email?: string;
  error?: string;
}

export type RuntimeStatus =
  | 'uninitialized'
  | 'initializing'
  | 'ready'
  | 'running'
  | 'stopped'
  | 'error';

export interface RuntimeState {
  status: RuntimeStatus;
  progress?: number; // 0-100 during initializing
  currentGameId?: string;
  error?: string;
}

export interface ApiGame {
  id: string;
  title: string;
  cover_url: string;
  background_url?: string;
  genre?: string;
  platform?: string;
  shop?: GameShop;
  download_type?: 'torrent' | 'http';
  magnet_link?: string;
  http_url?: string;
  system_requirements?: string;
  description?: string;
}

export interface ApiLoginResponse {
  token: string;
  expires_in?: number;
}

export interface LibraryResponse {
  games: ApiGame[];
}

export interface GameDetailResponse {
  game: ApiGame;
}

export interface RuntimeEvent {
  type:
    | 'runtime:progress'
    | 'runtime:ready'
    | 'runtime:running'
    | 'runtime:stopped'
    | 'runtime:error';
  status: RuntimeStatus;
  progress?: number;
  error?: string;
  gameId?: string;
}

export interface DownloadEvent {
  type:
    | 'download:progress'
    | 'download:completed'
    | 'download:error'
    | 'download:state-changed';
  downloadId: string;
  status?: DownloadStatus;
  progress?: number;
  speed?: number;
  error?: string;
}
