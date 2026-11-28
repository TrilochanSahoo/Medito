import type { OwnerId } from '../../types/persistence';
import type { LocalSessionRepository as LocalSessionContract } from '../interfaces/repositories';
import { getDatabase } from '../../services/storage';

export class LocalSessionRepository implements LocalSessionContract {
  async getActiveOwnerId(): Promise<OwnerId | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ owner_id: string | null }>(
      'SELECT owner_id FROM active_session WHERE singleton_id = 1',
    );
    const ownerId = row?.owner_id ?? null;
    if (ownerId && ownerId !== 'guest') {
      const profile = await db.getFirstAsync<{ profile_id: string }>(
        'SELECT profile_id FROM local_profiles WHERE profile_id = ?',
        ownerId,
      );
      if (!profile) throw new Error('The active local profile is unavailable.');
    }
    return ownerId;
  }

  async selectProfile(profileId: string): Promise<void> {
    const db = await getDatabase();
    await db.withExclusiveTransactionAsync(async (tx) => {
      const profile = await tx.getFirstAsync<{ profile_id: string }>(
        'SELECT profile_id FROM local_profiles WHERE profile_id = ?',
        profileId,
      );
      if (!profile) throw new Error('That local profile is no longer available.');
      await tx.runAsync(
        'UPDATE active_session SET owner_id = ?, updated_at = ? WHERE singleton_id = 1',
        profileId,
        new Date().toISOString(),
      );
      await tx.runAsync(
        'INSERT OR IGNORE INTO preferences (owner_id, theme_mode, audio_speed) VALUES (?, ?, ?)',
        profileId,
        'light',
        1,
      );
    });
  }

  async continueAsGuest(): Promise<void> {
    const db = await getDatabase();
    await db.withExclusiveTransactionAsync(async (tx) => {
      await tx.runAsync(
        'UPDATE active_session SET owner_id = ?, updated_at = ? WHERE singleton_id = 1',
        'guest',
        new Date().toISOString(),
      );
      await tx.runAsync(
        'INSERT OR IGNORE INTO preferences (owner_id, theme_mode, audio_speed) VALUES (?, ?, ?)',
        'guest',
        'light',
        1,
      );
    });
  }

  async logout(): Promise<void> {
    await (await getDatabase()).runAsync(
      'UPDATE active_session SET owner_id = NULL, updated_at = ? WHERE singleton_id = 1',
      new Date().toISOString(),
    );
  }
}
