export type PlayerStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'buffering'
  | 'completed'
  | 'error'
  | 'interrupted';

export type SessionProgress = {
  meditationId: string;
  positionSeconds: number;
  durationSeconds: number;
  updatedAt: string;
  status: 'idle' | 'active' | 'paused' | 'completed';
};

export type HistoryEntry = {
  id: string;
  meditationId: string;
  completedAt: string;
  durationSeconds: number;
  sourceId?: string;
};

export type FavoriteContentType = 'meditation' | 'collection';

export type Favorite = {
  contentId: string;
  contentType: FavoriteContentType;
  savedAt: string;
};

export type ThemeMode = 'light' | 'dark' | 'system';

export type OwnerId = string;

export type LocalProfile = {
  profileId: string;
  displayName: string;
  createdAt: string;
  updatedAt: string;
};

export type ProfilePreference = {
  themeMode: ThemeMode;
  audioSpeed: number;
  selectedBreathingPattern?: string;
  breathingDurationMinutes?: number;
};

export type Preference = ProfilePreference & {
  onboardingCompleted: boolean;
  reminderEnabled: boolean;
  reminderTime?: string;
};

export type DailyProgressSummary = {
  day: string;
  totalSeconds: number;
  completedSessions: number;
};
