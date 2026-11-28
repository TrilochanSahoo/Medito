import type { DailyProgressSummary, HistoryEntry, OwnerId, SessionProgress } from '../../types/persistence';
import type { ProgressRepository } from '../interfaces/repositories';
import { getDatabase } from '../../services/storage';

function toLocalDate(value: string): string {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export class LocalProgressRepository implements ProgressRepository {
  async getPosition(ownerId: OwnerId, meditationId: string): Promise<SessionProgress | null> {
    const row = await (await getDatabase()).getFirstAsync<{
      meditation_id: string; position_seconds: number; duration_seconds: number; updated_at: string;
      status: SessionProgress['status'];
    }>('SELECT meditation_id, position_seconds, duration_seconds, updated_at, status FROM progress WHERE owner_id = ? AND meditation_id = ?', ownerId, meditationId);
    return row ? {
      meditationId: row.meditation_id,
      positionSeconds: row.position_seconds,
      durationSeconds: row.duration_seconds,
      updatedAt: row.updated_at,
      status: row.status,
    } : null;
  }

  async savePosition(ownerId: OwnerId, meditationId: string, positionSeconds: number, durationSeconds: number): Promise<void> {
    await (await getDatabase()).runAsync(
      `INSERT OR REPLACE INTO progress (owner_id, meditation_id, position_seconds, duration_seconds, updated_at, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ownerId,
      meditationId,
      positionSeconds,
      durationSeconds,
      new Date().toISOString(),
      'paused',
    );
  }

  async complete(ownerId: OwnerId, playbackId: string, meditationId: string, durationSeconds: number): Promise<HistoryEntry> {
    const db = await getDatabase();
    let entry: HistoryEntry | null = null;
    await db.withExclusiveTransactionAsync(async (tx) => {
      const existing = await tx.getFirstAsync<{
        id: string; meditation_id: string; completed_at: string; duration_seconds: number; source_id: string | null;
      }>('SELECT id, meditation_id, completed_at, duration_seconds, source_id FROM history WHERE owner_id = ? AND id = ?', ownerId, playbackId);
      if (existing) {
        entry = {
          id: existing.id,
          meditationId: existing.meditation_id,
          completedAt: existing.completed_at,
          durationSeconds: existing.duration_seconds,
          sourceId: existing.source_id ?? undefined,
        };
        return;
      }
      const completedAt = new Date().toISOString();
      entry = { id: playbackId, meditationId, completedAt, durationSeconds };
      await tx.runAsync(
        `INSERT INTO history (owner_id, id, meditation_id, completed_at, duration_seconds, source_id, activity_date)
         VALUES (?, ?, ?, ?, ?, NULL, ?)`,
        ownerId,
        playbackId,
        meditationId,
        completedAt,
        durationSeconds,
        toLocalDate(completedAt),
      );
      await tx.runAsync(
        `INSERT OR REPLACE INTO progress (owner_id, meditation_id, position_seconds, duration_seconds, updated_at, status)
         VALUES (?, ?, ?, ?, ?, 'completed')`,
        ownerId,
        meditationId,
        durationSeconds,
        durationSeconds,
        completedAt,
      );
    });
    if (!entry) throw new Error('The meditation completion could not be saved.');
    return entry;
  }

  async getHistory(ownerId: OwnerId): Promise<HistoryEntry[]> {
    const rows = await (await getDatabase()).getAllAsync<{
      id: string; meditation_id: string; completed_at: string; duration_seconds: number; source_id: string | null;
    }>('SELECT id, meditation_id, completed_at, duration_seconds, source_id FROM history WHERE owner_id = ? ORDER BY completed_at DESC', ownerId);
    return rows.map((row) => ({
      id: row.id,
      meditationId: row.meditation_id,
      completedAt: row.completed_at,
      durationSeconds: row.duration_seconds,
      sourceId: row.source_id ?? undefined,
    }));
  }

  async getDailySummary(ownerId: OwnerId, day: string): Promise<DailyProgressSummary> {
    const activityDate = toLocalDate(day);
    const row = await (await getDatabase()).getFirstAsync<{ completed_sessions: number; total_seconds: number }>(
      'SELECT COUNT(*) AS completed_sessions, COALESCE(SUM(duration_seconds), 0) AS total_seconds FROM history WHERE owner_id = ? AND activity_date = ?',
      ownerId,
      activityDate,
    );
    return {
      day: activityDate,
      completedSessions: row?.completed_sessions ?? 0,
      totalSeconds: row?.total_seconds ?? 0,
    };
  }
}
