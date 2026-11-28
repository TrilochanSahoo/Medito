import { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { LocalProgressRepository } from '../../../repositories/local/LocalProgressRepository';
import type { DailyProgressSummary, HistoryEntry } from '../../../types/persistence';
import { EmptyView } from '../../../components/feedback/EmptyView';
import { ErrorView } from '../../../components/feedback/ErrorView';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';
import { useAppSelector } from '../../../store/hooks';

const repository = new LocalProgressRepository();

export function ProgressScreen() {
  const { colors } = useAppTheme();
  const ownerId = useAppSelector((state) => state.session.ownerId);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [summary, setSummary] = useState<DailyProgressSummary>({ day: new Date().toISOString(), completedSessions: 0, totalSeconds: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError(false);
    if (!ownerId) {
      setHistory([]);
      setSummary({ day: new Date().toISOString(), completedSessions: 0, totalSeconds: 0 });
      setLoading(false);
      return;
    }
    const day = new Date().toISOString();
    try {
      const [nextHistory, nextSummary] = await Promise.all([repository.getHistory(ownerId), repository.getDailySummary(ownerId, day)]);
      if (currentRequest !== requestId.current) return;
      setHistory(nextHistory);
      setSummary(nextSummary);
    } catch {
      if (currentRequest === requestId.current) setError(true);
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [ownerId]);

  useFocusEffect(useCallback(() => {
    void load();
    return () => { requestId.current += 1; };
  }, [load]));

  if (loading) return <LoadingView label="Loading progress" />;
  if (error) return <ErrorView message="Your progress could not be loaded." onRetry={() => void load()} />;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={[typography.title, { color: colors.text }]}>Your progress</Text>
      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
        <View style={{ flex: 1, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.primary }}>
          <Text style={[typography.caption, { color: colors.onPrimary }]}>Today</Text>
          <Text style={[typography.heading, { color: colors.onPrimary, marginTop: 4 }]}>{summary.completedSessions}</Text>
          <Text style={[typography.caption, { color: colors.onPrimary }]}>sessions</Text>
        </View>
        <View style={{ flex: 1, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>Total</Text>
          <Text style={[typography.heading, { color: colors.text, marginTop: 4 }]}>{Math.floor(summary.totalSeconds / 60)}</Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>minutes today</Text>
        </View>
      </View>

      <Text style={[typography.heading, { color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md }]}>History</Text>
      {history.length === 0 ? (
        <EmptyView title="No sessions yet" message="Complete a meditation and it will appear here." />
      ) : (
        history.map((entry) => (
          <View key={entry.id} style={{ marginBottom: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
            <Text style={[typography.label, { color: colors.text }]}>{entry.meditationId}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
              {new Date(entry.completedAt).toLocaleString()} · {Math.ceil(entry.durationSeconds / 60)} min
            </Text>
          </View>
        ))
      )}
      <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" style={({ pressed }) => ({ minHeight: 48, marginTop: spacing.lg, justifyContent: 'center', opacity: pressed ? 0.72 : 1 })}>
        <Text style={[typography.label, { color: colors.primary }]}>Back</Text>
      </Pressable>
    </ScrollView>
  );
}
