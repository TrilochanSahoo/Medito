import type { LocalProfile } from '../../types/persistence';
import type { ProfileRepository } from '../interfaces/repositories';
import { getDatabase } from '../../services/storage';

function normalizeName(displayName: string): string {
  const name = displayName.trim();
  if (!name) throw new Error('Enter a display name to continue.');
  return name;
}

function createProfileId(): string {
  return `profile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function mapProfile(row: { profile_id: string; display_name: string; created_at: string; updated_at: string }): LocalProfile {
  return {
    profileId: row.profile_id,
    displayName: row.display_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class LocalProfileRepository implements ProfileRepository {
  async getProfiles(): Promise<LocalProfile[]> {
    const rows = await (await getDatabase()).getAllAsync<{
      profile_id: string; display_name: string; created_at: string; updated_at: string;
    }>('SELECT profile_id, display_name, created_at, updated_at FROM local_profiles ORDER BY created_at ASC');
    return rows.map(mapProfile);
  }

  async create(displayName: string): Promise<LocalProfile> {
    const name = normalizeName(displayName);
    const now = new Date().toISOString();
    const profile: LocalProfile = { profileId: createProfileId(), displayName: name, createdAt: now, updatedAt: now };
    await (await getDatabase()).runAsync(
      'INSERT INTO local_profiles (profile_id, display_name, created_at, updated_at) VALUES (?, ?, ?, ?)',
      profile.profileId,
      profile.displayName,
      profile.createdAt,
      profile.updatedAt,
    );
    return profile;
  }

  async updateDisplayName(profileId: string, displayName: string): Promise<LocalProfile> {
    const name = normalizeName(displayName);
    const updatedAt = new Date().toISOString();
    const db = await getDatabase();
    const result = await db.runAsync(
      'UPDATE local_profiles SET display_name = ?, updated_at = ? WHERE profile_id = ?',
      name,
      updatedAt,
      profileId,
    );
    if (result.changes === 0) throw new Error('That local profile is no longer available.');
    const row = await db.getFirstAsync<{
      profile_id: string; display_name: string; created_at: string; updated_at: string;
    }>('SELECT profile_id, display_name, created_at, updated_at FROM local_profiles WHERE profile_id = ?', profileId);
    if (!row) throw new Error('The profile was saved but could not be reopened.');
    return mapProfile(row);
  }
}
