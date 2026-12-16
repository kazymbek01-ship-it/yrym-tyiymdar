import { audioCoordinator } from "./audioCoordinator";

type Listener = (state: { isPlaying: boolean; volume: number }) => void;

const DOMBRA_AUDIO_URL = "/src/assets/audio/dombra_konil_tolkyny.mp3";

class EthnoMusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private isPlaying = false;
  private volume = 0.28;
  private listeners = new Set<Listener>();

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn({ isPlaying: this.isPlaying, volume: this.volume });
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify() {
    for (const fn of this.listeners) {
      fn({ isPlaying: this.isPlaying, volume: this.volume });
    }
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.audio) {
      const el = new Audio(DOMBRA_AUDIO_URL);
      el.loop = true;
      el.preload = "auto";
      el.volume = this.volume;
      el.addEventListener("ended", () => {
        if (!el.loop) {
          this.isPlaying = false;
          audioCoordinator.clearActive("music");
          this.notify();
        }
      });
      this.audio = el;
    }
    return this.audio;
  }

  async start(): Promise<void> {
    const el = this.ensureAudio();
    if (!el || this.isPlaying) return;

    audioCoordinator.requestPlay("music", () => {
      this.pause();
    });

    try {
      el.volume = this.volume;
      await el.play();
      this.isPlaying = true;
      this.notify();
    } catch {
      this.isPlaying = false;
      audioCoordinator.clearActive("music");
      this.notify();
    }
  }

  pause(): void {
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
    if (this.isPlaying) {
      this.isPlaying = false;
      this.notify();
    }
    audioCoordinator.clearActive("music");
  }

  async toggle(): Promise<void> {
    if (this.isPlaying) {
      this.pause();
    } else {
      await this.start();
    }
  }

  setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audio) {
      this.audio.volume = this.volume;
    }
    this.notify();
  }
}

export const ethnoMusicPlayer = new EthnoMusicPlayer();
