
export enum PlaybackState {
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  STOPPED = 'STOPPED'
}

export interface DeckState {
  id: 'A' | 'B';
  videoSrc: string | null;
  playbackState: PlaybackState;
  volume: number;
  speed: number;
  isLooping: boolean;
  currentTime: number;
  duration: number;
}

export interface QueueItem {
  id: string;
  title: string;
  duration: string;
  thumbnail: string;
}
