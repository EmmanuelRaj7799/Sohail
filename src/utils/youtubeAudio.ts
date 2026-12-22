/**
 * Official YouTube IFrame Player API controller for the requested background wedding song.
 * Source: https://youtube.com/shorts/GkDhz4KGhNM?si=PM0g4A-llW41FYCJ
 */

export const YOUTUBE_SONG_ID = 'GkDhz4KGhNM';
export const YOUTUBE_SONG_URL = 'https://youtube.com/shorts/GkDhz4KGhNM?si=PM0g4A-llW41FYCJ';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  destroy: () => void;
}

interface YTGlobal {
  Player: new (
    elementId: string | HTMLElement,
    options: {
      height?: string | number;
      width?: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        onError?: (e: { data: number }) => void;
      };
    },
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTGlobal> | null = null;

function loadYouTubeApi(): Promise<YTGlobal> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window environment'));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTGlobal>((resolve, reject) => {
    const existingScript = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    const prevCallback = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') prevCallback();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error('YouTube API failed to initialize'));
    };

    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        apiPromise = null;
        reject(new Error('Failed to load YouTube IFrame API'));
      };
      document.head.appendChild(tag);
    }

    window.setTimeout(() => {
      if (!window.YT?.Player) {
        apiPromise = null;
        reject(new Error('YouTube API load timeout'));
      }
    }, 10000);
  });

  return apiPromise;
}

class YouTubeAudioController {
  private player: YTPlayerInstance | null = null;
  private ready = false;
  private pendingPlay = false;
  private muted = false;
  private volume = 0.55;
  private onStateCb: ((playing: boolean) => void) | null = null;
  private onErrorCb: ((hasError: boolean) => void) | null = null;
  private initPromise: Promise<void> | null = null;

  setCallbacks(onState: (playing: boolean) => void, onError: (hasError: boolean) => void) {
    this.onStateCb = onState;
    this.onErrorCb = onError;
  }

  async init(container: HTMLElement): Promise<boolean> {
    if (this.player && this.ready) return true;
    if (this.initPromise) {
      await this.initPromise;
      return this.ready;
    }

    this.initPromise = (async () => {
      try {
        const YT = await loadYouTubeApi();
        await new Promise<void>((resolve) => {
          this.player = new YT.Player(container, {
            width: '200',
            height: '200',
            videoId: YOUTUBE_SONG_ID,
            playerVars: {
              autoplay: 0,
              controls: 0,
              disablekb: 1,
              fs: 0,
              loop: 1,
              modestbranding: 1,
              playsinline: 1,
              playlist: YOUTUBE_SONG_ID,
              rel: 0,
              origin: window.location.origin,
            },
            events: {
              onReady: (e) => {
                this.ready = true;
                this.onErrorCb?.(false);
                e.target.setVolume(Math.round(this.volume * 100));
                if (this.muted) e.target.mute();
                else e.target.unMute();
                if (this.pendingPlay) {
                  this.pendingPlay = false;
                  e.target.playVideo();
                }
                resolve();
              },
              onStateChange: (e) => {
                if (e.data === YT.PlayerState.PLAYING) {
                  this.onStateCb?.(true);
                } else if (e.data === YT.PlayerState.PAUSED) {
                  this.onStateCb?.(false);
                } else if (e.data === YT.PlayerState.ENDED) {
                  e.target.playVideo();
                }
              },
              onError: () => {
                this.onErrorCb?.(true);
                this.onStateCb?.(false);
              },
            },
          });
        });
      } catch {
        this.onErrorCb?.(true);
        this.onStateCb?.(false);
      } finally {
        this.initPromise = null;
      }
    })();

    await this.initPromise;
    return this.ready;
  }

  async play(container: HTMLElement | null): Promise<boolean> {
    this.pendingPlay = true;
    if (this.player && this.ready) {
      try {
        this.player.setVolume(Math.round(this.volume * 100));
        if (this.muted) this.player.mute();
        else this.player.unMute();
        this.player.playVideo();
        this.pendingPlay = false;
        this.onStateCb?.(true);
        return true;
      } catch {
        this.onErrorCb?.(true);
        return false;
      }
    }
    if (container) {
      const ok = await this.init(container);
      return ok;
    }
    return false;
  }

  pause() {
    this.pendingPlay = false;
    if (this.player && this.ready) {
      try {
        this.player.pauseVideo();
      } catch {
        // Ignore transient player state error
      }
    }
    this.onStateCb?.(false);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.player && this.ready) {
      try {
        if (muted) this.player.mute();
        else this.player.unMute();
      } catch {
        // Ignore
      }
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.player && this.ready) {
      try {
        this.player.setVolume(Math.round(this.volume * 100));
      } catch {
        // Ignore
      }
    }
  }

  dispose() {
    this.pendingPlay = false;
    this.ready = false;
    if (this.player) {
      try {
        this.player.destroy();
      } catch {
        // Ignore
      }
      this.player = null;
    }
  }
}

export const youtubeAudio = new YouTubeAudioController();
