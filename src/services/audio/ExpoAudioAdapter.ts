import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioMetadata,
  type AudioPlayer,
  type AudioSource,
  type AudioStatus,
} from 'expo-audio';

export class ExpoAudioAdapter {
  private readonly player: AudioPlayer;

  constructor() {
    this.player = createAudioPlayer(null, { updateInterval: 500 });
  }

  async configure(): Promise<void> {
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' });
  }

  getStatus(): AudioStatus { return this.player.currentStatus; }
  subscribe(listener: (status: AudioStatus) => void) {
    return this.player.addListener('playbackStatusUpdate', listener);
  }
  async load(source: AudioSource, resumeAt = 0): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const finish = (error?: Error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        subscription.remove();
        if (error) reject(error); else resolve();
      };
      const subscription = this.player.addListener('playbackStatusUpdate', (status) => {
        if (status.error) finish(new Error(status.error));
        else if (status.isLoaded) finish();
      });
      const timeout = setTimeout(() => finish(new Error('Audio took too long to load. Try again.')), 30000);
      this.player.replace(source);
      const status = this.player.currentStatus;
      if (status.error) finish(new Error(status.error));
      else if (status.isLoaded) finish();
    });
    if (resumeAt > 0) await this.player.seekTo(resumeAt);
  }

  setLockScreen(metadata: AudioMetadata): void {
    this.player.setActiveForLockScreen(true, metadata, {
      showSeekBackward: true,
      showSeekForward: true,
      seekBackwardIntervalSeconds: 15,
      seekForwardIntervalSeconds: 15,
    });
  }
  clearLockScreen(): void { this.player.clearLockScreenControls(); }
  play(): void { this.player.play(); }
  pause(): void { this.player.pause(); }
  async seekTo(seconds: number): Promise<void> { await this.player.seekTo(seconds); }
  setLoop(value: boolean): void { this.player.loop = value; }
  setPlaybackRate(value: number): void { this.player.setPlaybackRate(value); }
  setVolume(value: number): void { this.player.volume = value; }
  release(): void { this.player.release(); }
}
