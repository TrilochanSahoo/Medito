import { useEffect, useState } from 'react';
import { LocalProgressRepository } from '../../../repositories/local/LocalProgressRepository';
import type { DailyProgressSummary, HistoryEntry } from '../../../types/persistence';
import { useAppSelector } from '../../../store/hooks';

const repository = new LocalProgressRepository();

export function useProgress() {
  const ownerId = useAppSelector((state) => state.session.ownerId);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [summary, setSummary] = useState<DailyProgressSummary>({
    day: new Date().toISOString(),
    completedSessions: 0,
    totalSeconds: 0,
  });

  useEffect(() => {
    if (!ownerId) return;
    const day = new Date().toISOString();
    void repository.getHistory(ownerId).then(setHistory);
    void repository.getDailySummary(ownerId, day).then(setSummary);
  }, [ownerId]);

  return { history, summary };
}
