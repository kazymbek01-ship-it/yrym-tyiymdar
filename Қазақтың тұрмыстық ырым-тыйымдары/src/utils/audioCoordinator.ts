export type AudioSourceId = "music" | "ata" | "yrym" | "video";

class AudioCoordinator {
  private activeSource: AudioSourceId | null = null;
  private activeStopHandler: (() => void) | null = null;

  getActiveSource(): AudioSourceId | null {
    return this.activeSource;
  }

  requestPlay(source: AudioSourceId, stopHandler: () => void): void {
    if (this.activeSource && this.activeSource !== source && this.activeStopHandler) {
      const prevStop = this.activeStopHandler;
      this.activeSource = null;
      this.activeStopHandler = null;
      prevStop();
    }
    this.activeSource = source;
    this.activeStopHandler = stopHandler;
  }

  clearActive(source: AudioSourceId): void {
    if (this.activeSource === source) {
      this.activeSource = null;
      this.activeStopHandler = null;
    }
  }
}

export const audioCoordinator = new AudioCoordinator();
