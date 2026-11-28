import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OwnerId, ProfilePreference, ThemeMode } from '../../types/persistence';
import type { PreferenceRepository } from '../interfaces/repositories';
import { getDatabase } from '../../services/storage';

const KEY = 'meditation-poc-preferences';
const DEFAULTS: ProfilePreference = { themeMode: 'light', audioSpeed: 1 };

type LegacyPreferences = {
  onboardingCompleted?: boolean;
  themeMode?: ThemeMode;
  audioSpeed?: number;
};

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

function parseLegacy(value: string | null): LegacyPreferences {
  if (!value) return {};
  const parsed: unknown = JSON.parse(value);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Stored app preferences have an unsupported format.');
  }
  return parsed as LegacyPreferences;
}

function localPreference(row: {
  theme_mode: ThemeMode;
  audio_speed: number;
  selected_breathing_pattern: string | null;
  breathing_duration_minutes: number | null;
}): ProfilePreference {
  return {
    themeMode: row.theme_mode,
    audioSpeed: row.audio_speed,
    ...(row.selected_breathing_pattern ? { selectedBreathingPattern: row.selected_breathing_pattern } : {}),
    ...(row.breathing_duration_minutes === null ? {} : { breathingDurationMinutes: row.breathing_duration_minutes }),
  };
}

export class LocalPreferenceRepository implements PreferenceRepository {
  async getOnboardingCompleted(): Promise<boolean> {
    const value = parseLegacy(await AsyncStorage.getItem(KEY));
    return value.onboardingCompleted === true;
  }

  async updateOnboardingCompleted(value: boolean): Promise<void> {
    const current = parseLegacy(await AsyncStorage.getItem(KEY));
    await AsyncStorage.setItem(KEY, JSON.stringify({ ...current, onboardingCompleted: value }));
  }

  async getProfilePreferences(ownerId: OwnerId): Promise<ProfilePreference> {
    const db = await getDatabase();
    await db.runAsync('INSERT OR IGNORE INTO preferences (owner_id, theme_mode, audio_speed) VALUES (?, ?, ?)', ownerId, DEFAULTS.themeMode, DEFAULTS.audioSpeed);
    const row = await db.getFirstAsync<{
      theme_mode: ThemeMode;
      audio_speed: number;
      selected_breathing_pattern: string | null;
      breathing_duration_minutes: number | null;
    }>('SELECT theme_mode, audio_speed, selected_breathing_pattern, breathing_duration_minutes FROM preferences WHERE owner_id = ?', ownerId);
    if (!row) throw new Error('Profile preferences could not be loaded.');
    return localPreference(row);
  }

  async updateProfilePreferences(ownerId: OwnerId, patch: Partial<ProfilePreference>): Promise<ProfilePreference> {
    const current = await this.getProfilePreferences(ownerId);
    const next = { ...current, ...patch };
    await (await getDatabase()).runAsync(
      `UPDATE preferences
       SET theme_mode = ?, audio_speed = ?, selected_breathing_pattern = ?, breathing_duration_minutes = ?
       WHERE owner_id = ?`,
      next.themeMode,
      next.audioSpeed,
      next.selectedBreathingPattern ?? null,
      next.breathingDurationMinutes ?? null,
      ownerId,
    );
    return next;
  }

  async importLegacyPreferences(): Promise<void> {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw === null) return;
    const legacy = parseLegacy(raw);
    const themeMode = isThemeMode(legacy.themeMode) ? legacy.themeMode : DEFAULTS.themeMode;
    const audioSpeed = typeof legacy.audioSpeed === 'number' && Number.isFinite(legacy.audioSpeed)
      ? legacy.audioSpeed
      : DEFAULTS.audioSpeed;
    const db = await getDatabase();
    await db.withExclusiveTransactionAsync(async (tx) => {
      const imported = await tx.getFirstAsync<{ import_key: string }>(
        "SELECT import_key FROM preference_imports WHERE import_key = 'legacy-preferences-v0'",
      );
      if (!imported) {
        await tx.runAsync(
          'INSERT OR IGNORE INTO preferences (owner_id, theme_mode, audio_speed) VALUES (?, ?, ?)',
          'guest',
          themeMode,
          audioSpeed,
        );
        await tx.runAsync(
          'INSERT INTO preference_imports (import_key, imported_at) VALUES (?, ?)',
          'legacy-preferences-v0',
          new Date().toISOString(),
        );
      }
    });
    // Keep onboarding globally while removing the legacy profile-specific fields only after the import commits.
    await AsyncStorage.setItem(KEY, JSON.stringify({ onboardingCompleted: legacy.onboardingCompleted === true }));
  }
}
