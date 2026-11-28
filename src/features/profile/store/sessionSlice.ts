import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { OwnerId } from '../../../types/persistence';

type SessionState = {
  status: 'loading' | 'ready' | 'error';
  ownerId: OwnerId | null;
  onboardingCompleted: boolean;
  error: string | null;
};

const initialState: SessionState = {
  status: 'loading',
  ownerId: null,
  onboardingCompleted: false,
  error: null,
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    bootstrapped(state, action: PayloadAction<{ ownerId: OwnerId | null; onboardingCompleted: boolean }>) {
      state.status = 'ready';
      state.ownerId = action.payload.ownerId;
      state.onboardingCompleted = action.payload.onboardingCompleted;
      state.error = null;
    },
    bootstrapFailed(state, action: PayloadAction<string>) {
      state.status = 'error';
      state.error = action.payload;
    },
    setActiveOwner(state, action: PayloadAction<OwnerId | null>) {
      state.ownerId = action.payload;
      state.error = null;
    },
    setOnboardingCompleted(state, action: PayloadAction<boolean>) {
      state.onboardingCompleted = action.payload;
    },
    retryBootstrap(state) {
      state.status = 'loading';
      state.error = null;
    },
  },
});

export const { bootstrapped, bootstrapFailed, setActiveOwner, setOnboardingCompleted, retryBootstrap } = sessionSlice.actions;
export default sessionSlice.reducer;
