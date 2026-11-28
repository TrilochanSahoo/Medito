import { getDatabase } from '../../services/storage';
import type { OwnerId } from '../../types/persistence';

export class LocalCourseProgressRepository {
  async setSessionCompleted(ownerId: OwnerId, courseId: string, sessionId: string, completed: boolean): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'INSERT OR REPLACE INTO course_progress (owner_id, course_id, session_id, completed, updated_at) VALUES (?, ?, ?, ?, ?)',
      ownerId,
      courseId,
      sessionId,
      completed ? 1 : 0,
      new Date().toISOString(),
    );
  }

  async getCompletedSessionIds(ownerId: OwnerId, courseId: string): Promise<string[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{ session_id: string }>(
      'SELECT session_id FROM course_progress WHERE owner_id = ? AND course_id = ? AND completed = 1',
      ownerId,
      courseId,
    );
    return rows.map((row) => row.session_id);
  }
}
