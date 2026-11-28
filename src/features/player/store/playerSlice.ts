import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PlayerStatus } from '../../../types/persistence';

type PlayerState = {
  activeContentId: string | null;
  activeContentType: 'meditation' | 'sleep' | null;
  ownerId: string | null;
  title: string | null;
  artist: string | null;
  artworkUri: string | null;
  audioUri: string | null;
  loops: boolean;
  status: PlayerStatus;
  positionSeconds: number;
  durationSeconds: number;
  repeatMode: 'off' | 'once' | 'forever';
  playbackRate: number;
  volume: number;
  error: string | null;
  notificationControlsAvailable: boolean | null;
};

const initialState: PlayerState = {
  activeContentId: null,
  activeContentType: null,
  ownerId: null,
  title: null,
  artist: null,
  artworkUri: null,
  audioUri: null,
  loops: false,
  status: 'idle',
  positionSeconds: 0,
  durationSeconds: 0,
  repeatMode: 'off',
  playbackRate: 1,
  volume: 1,
  error: null,
  notificationControlsAvailable: null,
};

const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    activate(state, action: PayloadAction<{ contentId: string; contentType: 'meditation' | 'sleep'; ownerId: string; title: string; artist: string | null; artworkUri: string; audioUri: string; durationSeconds: number; loops: boolean; playbackRate: number }>) {
      Object.assign(state, {
        ...action.payload,
        activeContentId: action.payload.contentId,
        activeContentType: action.payload.contentType,
        status: 'loading' as const,
        positionSeconds: 0,
        error: null,
        repeatMode: 'off',
        notificationControlsAvailable: null,
      });
    },
    clearPlayer() { return initialState; },
    setStatus(state, action: PayloadAction<PlayerStatus>) { state.status = action.payload; },
    setPosition(state, action: PayloadAction<{ positionSeconds: number; durationSeconds?: number }>) {
      state.positionSeconds = action.payload.positionSeconds;
      if (action.payload.durationSeconds !== undefined) state.durationSeconds = action.payload.durationSeconds;
    },
    setRepeatMode(state, action: PayloadAction<PlayerState['repeatMode']>) { state.repeatMode = action.payload; },
    setPlaybackRate(state, action: PayloadAction<number>) { state.playbackRate = action.payload; },
    setVolume(state, action: PayloadAction<number>) { state.volume = action.payload; },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      if (action.payload) state.status = 'error';
    },
    setNotificationControlsAvailable(state, action: PayloadAction<boolean>) { state.notificationControlsAvailable = action.payload; },
  },
});

export const { activate, clearPlayer, setStatus, setPosition, setRepeatMode, setPlaybackRate, setVolume, setError, setNotificationControlsAvailable } = playerSlice.actions;
export default playerSlice.reducer;
