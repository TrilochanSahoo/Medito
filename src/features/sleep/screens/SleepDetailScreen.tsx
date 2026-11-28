import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Play } from 'lucide-react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootStackParamList } from '../../../navigation/types';
import type { SleepContentLookup } from '../../../types/content';
import { MockSleepRepository } from '../../../repositories/mock/MockSleepRepository';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { ErrorView } from '../../../components/feedback/ErrorView';
import { EmptyView } from '../../../components/feedback/EmptyView';
import { DetailActionBar } from '../../../components/navigation/DetailActionBar';
import { DetailScreenFallback } from '../../../components/navigation/DetailScreenFallback';
import { useAppTheme } from '../../../theme/provider';
import { localImages } from '../../../utils/assets';
import { radius, spacing, typography } from '../../../theme/tokens';

const repository = new MockSleepRepository();
const kindLabels = { sleep_meditation: 'Sleep meditation', sleep_story: 'Sleep story', sleep_music: 'Sleep music', ambient_sound: 'Nature sound' };

export function SleepDetailScreen() {
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const route = useRoute<RouteProp<RootStackParamList, 'SleepDetail'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [result, setResult] = useState<SleepContentLookup | null>(null);
  const [error, setError] = useState(false);
  const requestId = useRef(0);
  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setError(false);
    setResult(null);
    try {
      const next = await repository.getContent(route.params.contentId);
      if (currentRequest === requestId.current) setResult(next);
    } catch {
      if (currentRequest === requestId.current) setError(true);
    }
  }, [route.params.contentId]);
  useEffect(() => {
    void Promise.resolve().then(load);
    return () => { requestId.current += 1; };
  }, [load]);
  if (error) return <DetailScreenFallback onBack={() => navigation.goBack()}><ErrorView message="This sleep item could not be loaded." onRetry={() => void load()} /></DetailScreenFallback>;
  if (!result) return <DetailScreenFallback onBack={() => navigation.goBack()}><LoadingView label="Loading sleep details" /></DetailScreenFallback>;
  if (result.status === 'not_found') return <DetailScreenFallback onBack={() => navigation.goBack()}><EmptyView title="Sleep item unavailable" message="This content may have been removed from the local catalog." /></DetailScreenFallback>;

  const { content } = result;
  const available = result.status === 'available' && Boolean(content.audioUri);
  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.background }}>
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xl }}>
        <Image source={localImages[content.artworkUri]} style={{ width: '100%', height: Math.min(230, width * 0.52), borderRadius: radius.lg }} resizeMode="cover" />
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.lg, textTransform: 'uppercase', letterSpacing: 1 }]}>{kindLabels[content.kind]}</Text>
        <Text style={[typography.title, { color: colors.text, marginTop: spacing.xl }]}>{content.title}</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}>{content.description}</Text>
        <View style={{ marginTop: spacing.xl, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
          {content.durationSeconds ? (
            <View style={{ minHeight: 62, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', borderBottomWidth: content.attribution ? 1 : 0, borderBottomColor: colors.border }}>
              <Text style={[typography.body, { color: colors.textSecondary, flex: 1 }]}>Duration</Text>
              <Text style={[typography.label, { color: colors.text }]}>{Math.ceil(content.durationSeconds / 60)} min</Text>
            </View>
          ) : null}
          {content.attribution ? (
            <View style={{ minHeight: 62, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[typography.body, { color: colors.textSecondary, flex: 1 }]}>Audio credit</Text>
              <Text style={[typography.caption, { color: colors.text, maxWidth: '56%', textAlign: 'right' }]}>{content.attribution}</Text>
            </View>
          ) : null}
          {!available ? (
            <View style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.md, borderTopWidth: content.durationSeconds || content.attribution ? 1 : 0, borderTopColor: colors.border }}>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Audio is not available in this build.</Text>
            </View>
          ) : null}
        </View>
        <Pressable
          disabled={!available}
          onPress={() => navigation.navigate('PlayerModal', { sleepContentId: content.id, autoPlay: true })}
          accessibilityRole="button"
          accessibilityState={{ disabled: !available }}
          style={({ pressed }) => ({ minHeight: 58, marginTop: spacing.xl, borderRadius: radius.round, backgroundColor: available ? colors.surface : colors.border, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', opacity: pressed ? 0.8 : 1 })}
        >
          <Play size={22} color={available ? colors.text : colors.textSecondary} fill={available ? colors.text : 'none'} strokeWidth={1.8} />
          <Text style={[typography.label, { color: available ? colors.text : colors.textSecondary, marginLeft: spacing.sm }]}>{available ? 'Play' : 'Audio unavailable'}</Text>
        </Pressable>
      </ScrollView>
      <DetailActionBar onBack={() => navigation.goBack()} />
    </View>
  );
}
