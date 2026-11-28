import { configureStore } from '@reduxjs/toolkit';
import playerReducer from '../features/player/store/playerSlice';
import sessionReducer from '../features/profile/store/sessionSlice';

export const store = configureStore({
  reducer: { player: playerReducer, session: sessionReducer },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
