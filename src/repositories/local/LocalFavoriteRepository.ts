import type { Favorite, FavoriteContentType, OwnerId } from '../../types/persistence';
import type { FavoriteRepository } from '../interfaces/repositories';
import { getDatabase } from '../../services/storage';

export class LocalFavoriteRepository implements FavoriteRepository {
  async getFavorites(ownerId: OwnerId): Promise<Favorite[]> {
    const rows = await (await getDatabase()).getAllAsync<{
      content_id: string;
      content_type: FavoriteContentType;
      saved_at: string;
    }>('SELECT content_id, content_type, saved_at FROM favorites WHERE owner_id = ? ORDER BY saved_at DESC', ownerId);
    return rows.map((row) => ({ contentId: row.content_id, contentType: row.content_type, savedAt: row.saved_at }));
  }

  async isFavorite(ownerId: OwnerId, contentId: string, contentType: FavoriteContentType): Promise<boolean> {
    const row = await (await getDatabase()).getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM favorites WHERE owner_id = ? AND content_id = ? AND content_type = ?',
      ownerId,
      contentId,
      contentType,
    );
    return (row?.count ?? 0) > 0;
  }

  async setFavorite(ownerId: OwnerId, favorite: Favorite, saved: boolean): Promise<void> {
    const db = await getDatabase();
    if (saved) {
      await db.runAsync(
        'INSERT OR REPLACE INTO favorites (owner_id, content_id, content_type, saved_at) VALUES (?, ?, ?, ?)',
        ownerId,
        favorite.contentId,
        favorite.contentType,
        favorite.savedAt,
      );
    } else {
      await db.runAsync(
        'DELETE FROM favorites WHERE owner_id = ? AND content_id = ? AND content_type = ?',
        ownerId,
        favorite.contentId,
        favorite.contentType,
      );
    }
  }
}
