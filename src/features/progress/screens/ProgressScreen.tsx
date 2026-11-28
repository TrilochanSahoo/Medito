import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { LocalProgressRepository } from '../../../repositories/local/LocalProgressRepository';
import type { DailyProgressSummary, HistoryEntry } from '../../../types/persistence';
import { EmptyView } from '../../../components/feedback/EmptyView';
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

  useEffect(() => {
    if (!ownerId) return;
    void repository.getHistory(ownerId).then(setHistory);
    void repository.getDailySummary(ownerId, new Date().toISOString()).then(setSummary);
  }, [ownerId]);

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
      <Text onPress={() => navigation.goBack()} style={[typography.label, { color: colors.primary, marginTop: spacing.lg }]}>Back</Text>
    </ScrollView>
  );
}
