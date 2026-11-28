import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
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

  useFocusEffect(useCallback(() => {
    let active = true;
    if (!ownerId) {
      setHistory([]);
      setSummary({ day: new Date().toISOString(), completedSessions: 0, totalSeconds: 0 });
      return () => { active = false; };
    }
    const day = new Date().toISOString();
    void Promise.all([repository.getHistory(ownerId), repository.getDailySummary(ownerId, day)])
      .then(([nextHistory, nextSummary]) => {
        if (!active) return;
        setHistory(nextHistory);
        setSummary(nextSummary);
      })
      .catch(() => {
        if (!active) return;
        setHistory([]);
        setSummary({ day, completedSessions: 0, totalSeconds: 0 });
      });
    return () => { active = false; };
  }, [ownerId]));

  return { history, summary };
}
