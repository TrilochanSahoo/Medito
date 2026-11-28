import type { Collection, Course, Meditation, SleepCategory, SleepCategoryId, SleepContent, SleepContentLookup } from '../../types/content';
import type {
  DailyProgressSummary,
  Favorite,
  FavoriteContentType,
  HistoryEntry,
  LocalProfile,
  OwnerId,
  ProfilePreference,
  SessionProgress,
} from '../../types/persistence';

export interface MeditationRepository {
  getMeditations(): Promise<Meditation[]>;
  getMeditation(id: string): Promise<Meditation | null>;
  getCollections(): Promise<Collection[]>;
  getCollection(id: string): Promise<Collection | null>;
  searchMeditations(query: string): Promise<{ packs: Collection[]; tracks: Meditation[] }>;
}

export interface FavoriteRepository {
  getFavorites(ownerId: OwnerId): Promise<Favorite[]>;
  isFavorite(ownerId: OwnerId, contentId: string, contentType: FavoriteContentType): Promise<boolean>;
  setFavorite(ownerId: OwnerId, favorite: Favorite, saved: boolean): Promise<void>;
}

export interface ProgressRepository {
  getPosition(ownerId: OwnerId, meditationId: string): Promise<SessionProgress | null>;
  savePosition(ownerId: OwnerId, meditationId: string, positionSeconds: number, durationSeconds: number): Promise<void>;
  complete(ownerId: OwnerId, playbackId: string, meditationId: string, durationSeconds: number): Promise<HistoryEntry>;
  getHistory(ownerId: OwnerId): Promise<HistoryEntry[]>;
  getDailySummary(ownerId: OwnerId, day: string): Promise<DailyProgressSummary>;
}

export interface PreferenceRepository {
  getOnboardingCompleted(): Promise<boolean>;
  updateOnboardingCompleted(value: boolean): Promise<void>;
  getProfilePreferences(ownerId: OwnerId): Promise<ProfilePreference>;
  updateProfilePreferences(ownerId: OwnerId, patch: Partial<ProfilePreference>): Promise<ProfilePreference>;
  importLegacyPreferences(): Promise<void>;
}

export interface LocalSessionRepository {
  getActiveOwnerId(): Promise<OwnerId | null>;
  selectProfile(profileId: string): Promise<void>;
  continueAsGuest(): Promise<void>;
  logout(): Promise<void>;
}

export interface ProfileRepository {
  getProfiles(): Promise<LocalProfile[]>;
  create(displayName: string): Promise<LocalProfile>;
  updateDisplayName(profileId: string, displayName: string): Promise<LocalProfile>;
}

export interface CourseRepository {
  getCourses(): Promise<Course[]>;
  getCourse(id: string): Promise<Course | null>;
  getCourseProgress(courseId: string): Promise<{ courseId: string; completedSessionIds: string[] }>;
  getResumeSession(courseId: string): Promise<import('../../types/content').CourseSession | null>;
}

export interface SleepRepository {
  getCategories(): Promise<SleepCategory[]>;
  getCategory(id: SleepCategoryId): Promise<SleepCategory | null>;
  getFeatured(): Promise<SleepContent[]>;
  getContentForCategory(categoryId: SleepCategoryId): Promise<SleepContent[]>;
  getContent(id: string): Promise<SleepContentLookup>;
}
