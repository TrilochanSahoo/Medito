import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import type { SleepContentLookup } from '../../../types/content';
import { MockSleepRepository } from '../../../repositories/mock/MockSleepRepository';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { ErrorView } from '../../../components/feedback/ErrorView';
import { EmptyView } from '../../../components/feedback/EmptyView';
import { useAppTheme } from '../../../theme/provider';
import { localImages } from '../../../utils/assets';
import { radius, spacing, typography } from '../../../theme/tokens';

const repository = new MockSleepRepository();
const kindLabels = { sleep_meditation: 'Sleep meditation', sleep_story: 'Sleep story', sleep_music: 'Sleep music', ambient_sound: 'Ambient sound' };
export function SleepDetailScreen() {
  const { colors } = useAppTheme();
  const route = useRoute<RouteProp<RootStackParamList, 'SleepDetail'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [result, setResult] = useState<SleepContentLookup | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(async () => { setError(false); try { setResult(await repository.getContent(route.params.contentId)); } catch { setError(true); } }, [route.params.contentId]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  if (error) return <ErrorView message="This sleep item could not be loaded." onRetry={() => void load()} />;
  if (!result) return <LoadingView label="Loading sleep details" />;
  if (result.status === 'not_found') return <EmptyView title="Sleep item unavailable" message="This content may have been removed from the local catalog." />;
  const { content } = result;
  return <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
    <Image source={localImages[content.artworkUri]} style={{ width: '100%', height: 260 }} resizeMode="cover" />
    <View style={{ padding: spacing.lg }}>
      <Text style={[typography.label, { color: colors.primary }]}>{kindLabels[content.kind]}</Text>
      <Text style={[typography.title, { color: colors.text, marginTop: spacing.xs }]}>{content.title}</Text>
      <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}>{content.description}</Text>
      <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.md }]}>{content.durationSeconds ? `${Math.ceil(content.durationSeconds / 60)} minutes` : content.loops ? 'Designed to loop' : 'Duration not set'}</Text>
      {content.attribution ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]}>Audio credit: {content.attribution}</Text> : null}
      <View style={{ marginTop: spacing.lg, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceSoft }}>
        <Text style={[typography.label, { color: colors.text }]}>{result.status === 'available' ? 'Licensed audio source on file' : 'Audio coming soon'}</Text>
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs }]}>{result.status === 'available' ? 'Start playback in the player.' : 'This mock catalog entry has no bundled, verified audio source.'}</Text>
      </View>
      <Pressable disabled={result.status !== 'available'} onPress={() => navigation.navigate('PlayerModal', { sleepContentId: content.id })} accessibilityRole="button" accessibilityState={{ disabled: result.status !== 'available' }} style={{ marginTop: spacing.lg, backgroundColor: result.status === 'available' ? colors.primary : colors.border, borderRadius: radius.round, padding: spacing.md, alignItems: 'center' }}><Text style={[typography.label, { color: result.status === 'available' ? colors.onPrimary : colors.textSecondary }]}>{result.status === 'available' ? 'Play' : 'Audio unavailable'}</Text></Pressable>
    </View>
  </ScrollView>;
}
