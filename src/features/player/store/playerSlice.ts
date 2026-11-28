import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PlayerStatus } from '../../../types/persistence';

type PlayerState = {
  activeMeditationId: string | null;
  status: PlayerStatus;
  positionSeconds: number;
  durationSeconds: number;
  repeatMode: 'off' | 'once' | 'forever';
};

const initialState: PlayerState = {
  activeMeditationId: null,
  status: 'idle',
  positionSeconds: 0,
  durationSeconds: 0,
  repeatMode: 'off',
};

const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    activate(state, action: PayloadAction<{ meditationId: string; durationSeconds: number }>) {
      state.activeMeditationId = action.payload.meditationId;
      state.durationSeconds = action.payload.durationSeconds;
      state.status = 'loading';
    },
    setStatus(state, action: PayloadAction<PlayerStatus>) {
      state.status = action.payload;
    },
    setPosition(state, action: PayloadAction<{ positionSeconds: number; durationSeconds?: number }>) {
      state.positionSeconds = action.payload.positionSeconds;
      if (action.payload.durationSeconds !== undefined) {
        state.durationSeconds = action.payload.durationSeconds;
      }
    },
    setRepeatMode(state, action: PayloadAction<PlayerState['repeatMode']>) {
      state.repeatMode = action.payload;
    },
  },
});

export const { activate, setStatus, setPosition, setRepeatMode } = playerSlice.actions;
export default playerSlice.reducer;
