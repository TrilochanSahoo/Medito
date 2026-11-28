import { AppState, Platform } from 'react-native';
import { requestNotificationPermissionsAsync, type AudioStatus } from 'expo-audio';
import { LocalPreferenceRepository } from '../../repositories/local/LocalPreferenceRepository';
import { LocalProgressRepository } from '../../repositories/local/LocalProgressRepository';
import { store } from '../../store/store';
import { localAudio } from '../../utils/assets';
import { clampSeconds } from '../../utils/player';
import { activate, clearPlayer, setError, setNotificationControlsAvailable, setPlaybackRate, setPosition, setRepeatMode, setStatus, setVolume } from '../../features/player/store/playerSlice';
import type { OwnerId } from '../../types/persistence';
import { ExpoAudioAdapter } from './ExpoAudioAdapter';
import type { AudioTrack } from './types';

const preferences = new LocalPreferenceRepository();
const progress = new LocalProgressRepository();

class AudioPlaybackService {
  private adapter: ExpoAudioAdapter | null = null;
  private statusSubscription: { remove(): void } | null = null;
  private appStateSubscription: { remove(): void } | null = null;
  private currentTrack: AudioTrack | null = null;
  private ownerId: OwnerId | null = null;
  private configured = false;
  private configuring: Promise<void> | null = null;
  private intendedPlaying = false;
  private lastPositionWriteAt = 0;
  private playbackId: string | null = null;
  private repeatOncePending = false;
  private handlingFinished = false;
  private prepareGeneration = 0;

  async prepare(track: AudioTrack, ownerId: OwnerId, resumePosition?: number): Promise<boolean> {
    const generation = ++this.prepareGeneration;
    const source = localAudio[track.audioUri];
    if (source === undefined) throw new Error('The selected audio file is not available in this build.');
    const activeState = store.getState().player;
    if (this.currentTrack?.id === track.id && this.ownerId === ownerId && this.adapter && activeState.activeContentId === track.id && activeState.ownerId === ownerId) {
      const currentState = activeState;
      if (currentState.status === 'completed') {
        await this.adapter.seekTo(0);
        if (generation !== this.prepareGeneration) return false;
        this.playbackId = `${track.id}-${Date.now()}`;
        this.handlingFinished = false;
        store.dispatch(setPosition({ positionSeconds: 0 }));
        store.dispatch(setStatus('ready'));
      } else if (currentState.status === 'error' || currentState.status === 'loading') {
        store.dispatch(setError(null));
        store.dispatch(setStatus('loading'));
        await this.adapter.load(source, currentState.positionSeconds);
        if (generation !== this.prepareGeneration) return false;
        this.publishStatus(this.adapter.getStatus());
      }
      return true;
    }

    await this.flushPosition();
    if (generation !== this.prepareGeneration) return false;
    await this.ensureAdapter();
    if (generation !== this.prepareGeneration) return false;
    const adapter = this.adapter;
    if (!adapter) throw new Error('The audio player could not be initialized.');

    let position = resumePosition ?? 0;
    let rate = 1;
    if (track.contentType === 'meditation' && resumePosition === undefined) {
      const [saved, ownerPreferences] = await Promise.all([
        progress.getPosition(ownerId, track.id),
        preferences.getProfilePreferences(ownerId),
      ]);
      position = saved?.positionSeconds ?? 0;
      rate = ownerPreferences.audioSpeed;
    } else {
      rate = (await preferences.getProfilePreferences(ownerId)).audioSpeed;
    }
    if (generation !== this.prepareGeneration) return false;

    adapter.pause();
    adapter.clearLockScreen();
    this.intendedPlaying = false;
    this.currentTrack = track;
    this.ownerId = ownerId;
    this.playbackId = `${track.id}-${Date.now()}`;
    this.repeatOncePending = false;
    this.handlingFinished = false;
    store.dispatch(activate({
      contentId: track.id,
      contentType: track.contentType,
      ownerId,
      title: track.title,
      artist: track.artist,
      artworkUri: track.artworkUri,
      audioUri: track.audioUri,
      durationSeconds: track.durationSeconds,
      loops: track.loops,
      playbackRate: rate,
    }));
    adapter.setPlaybackRate(rate);
    adapter.setLoop(track.loops);
    try {
      await adapter.load(source, clampSeconds(position, track.durationSeconds));
    } catch (error) {
      if (generation !== this.prepareGeneration) return false;
      this.fail(error);
      throw error;
    }
    if (generation !== this.prepareGeneration) return false;
    const status = adapter.getStatus();
    this.publishStatus(status);
    if (status.isLoaded && !status.error) store.dispatch(setStatus('ready'));
    return true;
  }

  async play(): Promise<void> {
    const adapter = this.adapter;
    if (!adapter || !this.currentTrack) return;
    try {
      await this.enableLockScreenControls();
      this.intendedPlaying = true;
      this.handlingFinished = false;
      this.playbackId = `${this.currentTrack.id}-${Date.now()}`;
      adapter.play();
    } catch (error) {
      this.fail(error);
    }
  }

  async pause(): Promise<void> {
    this.intendedPlaying = false;
    this.adapter?.pause();
    store.dispatch(setStatus('paused'));
    try { await this.flushPosition(); } catch (error) { this.fail(error); }
  }

  async togglePlayback(): Promise<void> {
    if (!this.adapter || !this.currentTrack) return;
    if (this.adapter.getStatus().playing) await this.pause(); else await this.play();
  }

  async seekTo(seconds: number): Promise<void> {
    if (!this.adapter || !this.currentTrack) return;
    const target = clampSeconds(seconds, this.adapter.getStatus().duration || this.currentTrack.durationSeconds);
    try {
      await this.adapter.seekTo(target);
      store.dispatch(setPosition({ positionSeconds: target }));
      this.lastPositionWriteAt = 0;
    } catch (error) { this.fail(error); }
  }

  setRepeatMode(mode: 'off' | 'once' | 'forever'): void {
    if (!this.adapter) return;
    this.repeatOncePending = false;
    store.dispatch(setRepeatMode(mode));
    this.adapter.setLoop(mode === 'forever' || Boolean(this.currentTrack?.loops));
  }

  setPlaybackRate(rate: number): void {
    if (!this.adapter) return;
    this.adapter.setPlaybackRate(rate);
    store.dispatch(setPlaybackRate(rate));
    if (this.ownerId) void preferences.updateProfilePreferences(this.ownerId, { audioSpeed: rate }).catch(() => undefined);
  }

  setVolume(volume: number): void {
    const bounded = Math.min(1, Math.max(0, volume));
    this.adapter?.setVolume(bounded);
    store.dispatch(setVolume(bounded));
  }

  async stopForOwnerChange(expectedOwnerId?: OwnerId | null): Promise<void> {
    this.prepareGeneration += 1;
    if (!this.currentTrack && !this.adapter) return;
    if (expectedOwnerId !== undefined && this.ownerId !== expectedOwnerId) {
      throw new Error('Audio owner changed while playback was active. Reopen profile selection and try again.');
    }
    this.intendedPlaying = false;
    this.adapter?.pause();
    await this.flushPosition();
    this.adapter?.clearLockScreen();
    this.statusSubscription?.remove();
    this.statusSubscription = null;
    this.appStateSubscription?.remove();
    this.appStateSubscription = null;
    this.adapter?.release();
    this.adapter = null;
    this.currentTrack = null;
    this.ownerId = null;
    this.configured = false;
    this.configuring = null;
    store.dispatch(clearPlayer());
  }

  private async ensureAdapter(): Promise<void> {
    if (!this.adapter) {
      this.adapter = new ExpoAudioAdapter();
      this.statusSubscription = this.adapter.subscribe((status) => this.publishStatus(status));
      this.appStateSubscription = AppState.addEventListener('change', (nextState) => {
        if (nextState === 'background' || nextState === 'inactive') void this.flushPosition().catch((error) => this.fail(error));
        if (nextState === 'active') this.reconcileAfterForeground();
      });
    }
    if (!this.configured) {
      this.configuring ??= this.adapter.configure().then(() => { this.configured = true; }).finally(() => { this.configuring = null; });
      await this.configuring;
    }
  }

  private async enableLockScreenControls(): Promise<void> {
    if (!this.adapter || !this.currentTrack) return;
    let notificationControlsAvailable = Platform.OS !== 'android';
    if (Platform.OS === 'android') {
      try { notificationControlsAvailable = (await requestNotificationPermissionsAsync()).granted; }
      catch { notificationControlsAvailable = false; }
    }
    store.dispatch(setNotificationControlsAvailable(notificationControlsAvailable));
    this.adapter.setLockScreen({
      title: this.currentTrack.title,
      artist: this.currentTrack.artist ?? (this.currentTrack.contentType === 'sleep' ? 'Sleep audio' : 'Meditation'),
    });
  }

  private publishStatus(status: AudioStatus): void {
    const state = store.getState().player;
    if (!this.currentTrack || state.activeContentId !== this.currentTrack.id) return;
    if (status.error) {
      this.fail(new Error(status.error));
      return;
    }
    if (status.mediaServicesDidReset) {
      this.intendedPlaying = false;
      store.dispatch(setStatus('interrupted'));
      return;
    }
    if (status.didJustFinish) {
      void this.handleFinished();
      return;
    }
    if (status.playing) {
      this.intendedPlaying = true;
      store.dispatch(setStatus('playing'));
    }
    else if (status.isBuffering) store.dispatch(setStatus('buffering'));
    else if (status.isLoaded && state.status === 'loading') store.dispatch(setStatus('ready'));
    else if (status.isLoaded && state.status === 'playing' && this.intendedPlaying) {
      this.intendedPlaying = false;
      store.dispatch(setStatus('interrupted'));
    } else if (status.isLoaded && state.status !== 'completed') store.dispatch(setStatus('paused'));
    store.dispatch(setPosition({ positionSeconds: Math.max(0, status.currentTime), durationSeconds: status.duration || this.currentTrack.durationSeconds }));
    if (Date.now() - this.lastPositionWriteAt >= 15000) {
      this.lastPositionWriteAt = Date.now();
      void this.flushPosition().catch((error) => this.fail(error));
    }
  }

  private async handleFinished(): Promise<void> {
    if (!this.currentTrack || !this.adapter || this.handlingFinished) return;
    this.handlingFinished = true;
    const state = store.getState().player;
    if (state.repeatMode === 'once' && !this.currentTrack.loops && !this.repeatOncePending) {
      this.repeatOncePending = true;
      store.dispatch(setRepeatMode('off'));
      this.adapter.setLoop(false);
      await this.adapter.seekTo(0);
      this.repeatOncePending = false;
      this.handlingFinished = false;
      this.adapter.play();
      return;
    }
    this.intendedPlaying = false;
    this.adapter.clearLockScreen();
    const track = this.currentTrack;
    if (track.contentType === 'meditation' && this.ownerId && this.playbackId) {
      try { await progress.complete(this.ownerId, this.playbackId, track.id, this.adapter.getStatus().duration || track.durationSeconds); }
      catch { store.dispatch(setError('Playback finished, but your progress could not be saved.')); return; }
    }
    store.dispatch(setStatus('completed'));
  }

  private async flushPosition(): Promise<void> {
    const track = this.currentTrack;
    const ownerId = this.ownerId;
    const adapter = this.adapter;
    if (!track || !ownerId || !adapter || track.contentType !== 'meditation' || store.getState().player.status === 'completed') return;
    const status = adapter.getStatus();
    if (!status.isLoaded || status.error) return;
    await progress.savePosition(ownerId, track.id, Math.max(0, Math.floor(status.currentTime)), Math.max(1, Math.floor(status.duration || track.durationSeconds)));
    this.lastPositionWriteAt = Date.now();
  }

  private reconcileAfterForeground(): void {
    if (!this.adapter || !this.currentTrack) return;
    this.publishStatus(this.adapter.getStatus());
  }

  private fail(error: unknown): void {
    const message = error instanceof Error ? error.message : 'Audio playback could not continue.';
    this.intendedPlaying = false;
    store.dispatch(setError(message));
  }
}

export const audioPlaybackService = new AudioPlaybackService();
