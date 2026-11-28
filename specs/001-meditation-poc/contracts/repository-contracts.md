# Internal Repository and Service Contracts

These are in-process contracts for the local React Native application, not HTTP endpoints or a public API. Screens consume hooks/repositories and do not import SQLite or native audio types.

```ts
type OwnerId = string; // `guest` is reserved for the persistent guest identity.

type PlayableKind =
  | 'meditation'
  | 'sleep_meditation'
  | 'sleep_music'
  | 'ambient_sound';

type ContentRef = {
  id: string;
  kind: PlayableKind;
};

type DiscoverFilters = {
  categoryId?: string;
  durationBucket?: 'up_to_10' | 'over_10_to_20' | 'over_20';
};

interface LocalSessionRepository {
  getActiveOwnerId(): Promise<OwnerId | null>;
  selectProfile(profileId: string): Promise<void>;
  continueAsGuest(): Promise<void>;
  logout(): Promise<void>;
}

interface ProfileRepository {
  getProfiles(): Promise<LocalProfile[]>;
  create(displayName: string): Promise<LocalProfile>;
  updateDisplayName(profileId: string, displayName: string): Promise<LocalProfile>;
}

interface PreferenceRepository {
  getGlobalPreferences(): Promise<{ onboardingCompleted: boolean }>;
  updateOnboardingCompleted(value: boolean): Promise<void>;
  getProfilePreferences(ownerId: OwnerId): Promise<ProfilePreference>;
  updateProfilePreferences(
    ownerId: OwnerId,
    patch: Partial<ProfilePreference>,
  ): Promise<ProfilePreference>;
}

interface DiscoverRepository {
  getMeditation(id: string): Promise<Meditation | null>;
  getCollection(id: string): Promise<Collection | null>;
  getSleepCategories(): Promise<SleepCategory[]>;
  getSleepContent(categoryId?: string): Promise<SleepContent[]>;
  search(query: string, filters: DiscoverFilters): Promise<DiscoverResults>;
  getRecentlyPlayed(ownerId: OwnerId): Promise<RecentPlay[]>;
  recordStarted(ownerId: OwnerId, content: ContentRef, startedAt: string): Promise<void>;
}

interface FavoriteRepository {
  getFavorites(
    ownerId: OwnerId,
    filter: 'all' | 'tracks' | 'packs',
  ): Promise<Favorite[]>;
  isFavorite(ownerId: OwnerId, contentId: string, contentType: 'meditation' | 'collection'):
    Promise<boolean>;
  setFavorite(ownerId: OwnerId, favorite: Favorite, saved: boolean): Promise<void>;
}

interface ProgressRepository {
  getPosition(ownerId: OwnerId, content: ContentRef): Promise<SessionProgress | null>;
  savePosition(
    ownerId: OwnerId,
    content: ContentRef,
    positionSeconds: number,
    durationSeconds: number,
  ): Promise<void>;
  complete(
    ownerId: OwnerId,
    playbackId: string,
    content: ContentRef,
    durationSeconds: number,
    completedAt: string,
    activityDate: string,
  ): Promise<HistoryEntry>;
  getHistory(ownerId: OwnerId, activityDate?: string): Promise<HistoryEntry[]>;
  getProgressSummary(ownerId: OwnerId, activityDate: string): Promise<ProgressSummary>;
}

interface CourseProgressRepository {
  getProgress(ownerId: OwnerId, courseId: string): Promise<CourseProgress>;
  setCompleted(ownerId: OwnerId, courseId: string, sessionId: string): Promise<void>;
}

interface AudioPlaybackContract {
  load(content: PlayableContent, positionSeconds?: number): Promise<void>;
  play(): Promise<void>;
  pause(): Promise<void>;
  seekTo(positionSeconds: number): Promise<void>;
  skipBy(deltaSeconds: number): Promise<void>;
  setVolume(volume: number): Promise<void>;
  setSpeed(speed: number): Promise<void>;
  setRepeat(enabled: boolean): Promise<void>;
  startSleepTimer(durationSeconds: number): Promise<void>;
  pauseSleepTimer(): Promise<void>;
  resumeSleepTimer(): Promise<void>;
  cancelSleepTimer(): Promise<void>;
  stop(): Promise<void>;
  getSnapshot(): PlayerSnapshot;
  subscribe(listener: (snapshot: PlayerSnapshot) => void): () => void;
}

interface BreathingEngine {
  start(pattern: BreathingPattern, durationSeconds: number, now: number): BreathingSnapshot;
  pause(now: number): BreathingSnapshot;
  resume(now: number): BreathingSnapshot;
  getSnapshot(now: number): BreathingSnapshot;
  stop(): void;
}
```

## Contract Invariants

- Every data operation that reads/writes personal state receives an explicit `ownerId`; no repository infers a profile from a module-global value.
- Profile IDs are local identifiers only. No contract accepts credentials or a backend token.
- `complete` is idempotent for `(ownerId, playbackId)` and only called for eligible meditation content at 100%.
- `recordStarted` runs on explicit play start, updates an existing recent row, and keeps only ten distinct items per owner.
- `getProgressSummary` derives totals/activity/streak from completed history; incomplete and timer-stopped content does not contribute.
- The audio service owns exactly one native player and emits normalized snapshots. `PlayerScreen` and Sleep screens cannot construct or retain a native player.
- A Sleep timer pauses with playback, resumes from remaining duration, fades for 30 seconds at expiry, then stops. Restored snapshots never start playback automatically.
- Breathing completions are stored separately and never passed to meditation `complete`.
- Local/mock repositories are the only data source for this MVP. No HTTP endpoint or TanStack Query cache contract is introduced.
