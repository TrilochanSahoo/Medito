import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import { LocalFavoriteRepository } from '../../../repositories/local/LocalFavoriteRepository';
import type { Meditation } from '../../../types/content';
import { localImages } from '../../../utils/assets';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { ErrorView } from '../../../components/feedback/ErrorView';
import { useAppTheme } from '../../../theme/provider';
import { useAppSelector } from '../../../store/hooks';
import { AppIcon } from '../../../components/icons/AppIcon';
import { DetailActionBar } from '../../../components/navigation/DetailActionBar';
import { DetailScreenFallback } from '../../../components/navigation/DetailScreenFallback';
import { Heart } from 'lucide-react-native';
import { radius, spacing, typography } from '../../../theme/tokens';

const catalog = new MockMeditationRepository();
const favorites = new LocalFavoriteRepository();

export function MeditationDetailScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const ownerId = useAppSelector((state) => state.session.ownerId);
  const route = useRoute<RouteProp<RootStackParamList, 'MeditationDetail'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [meditation, setMeditation] = useState<Meditation | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const favoriteOperation = useRef(false);
  const loadSequence = useRef(0);

  const load = useCallback(async () => {
    const sequence = ++loadSequence.current;
    setError(null);
    setMeditation(null);
    setFavorite(false);
    try {
      const item = await catalog.getMeditation(route.params.meditationId);
      if (!item) throw new Error('This meditation is unavailable.');
      const isFavorite = ownerId ? await favorites.isFavorite(ownerId, item.id, 'meditation') : false;
      if (sequence !== loadSequence.current) return;
      setMeditation(item);
      setFavorite(isFavorite);
    } catch {
      if (sequence === loadSequence.current) setError('This meditation could not be loaded.');
    }
  }, [ownerId, route.params.meditationId]);

  useEffect(() => {
    void Promise.resolve().then(load);
    return () => { loadSequence.current += 1; };
  }, [load]);

  const toggleFavorite = async () => {
    if (!meditation || !ownerId || favoriteOperation.current) return;
    favoriteOperation.current = true;
    setFavoriteBusy(true);
    setFavoriteError(null);
    const next = !favorite;
    try {
      await favorites.setFavorite(ownerId, {
        contentId: meditation.id,
        contentType: 'meditation',
        savedAt: new Date().toISOString(),
      }, next);
      setFavorite(next);
    } catch {
      setFavoriteError('Favorite could not be saved. Try again.');
    } finally {
      favoriteOperation.current = false;
      setFavoriteBusy(false);
    }
  };

  if (error) return <DetailScreenFallback onBack={() => navigation.goBack()}><ErrorView message={error} onRetry={load} /></DetailScreenFallback>;
  if (!meditation) return <DetailScreenFallback onBack={() => navigation.goBack()}><LoadingView /></DetailScreenFallback>;

  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.background }}>
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: spacing.lg }}>
        <Image source={localImages[meditation.artworkUri]} style={{ width: '100%', height: 300 }} resizeMode="cover" />
        <View style={{ padding: spacing.lg }}>
          <Text style={[typography.title, { color: colors.text }]}>{meditation.title}</Text>
          {meditation.narratorName ? (
            <Text style={[typography.label, { color: colors.textSecondary, marginTop: spacing.sm }]}>{meditation.narratorName}</Text>
          ) : null}
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}>{meditation.description}</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]}>
            {Math.ceil(meditation.durationSeconds / 60)} minutes
          </Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
            <Pressable
              onPress={() => navigation.navigate('PlayerModal', { meditationId: meditation.id, autoPlay: true })}
              accessibilityRole="button"
              style={({ pressed }) => ({ flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderRadius: radius.round, paddingVertical: 14, opacity: pressed ? 0.78 : 1 })}
            >
              <Text style={[typography.label, { color: colors.text }]}>Play</Text>
            </Pressable>
            <Pressable
              onPress={() => void toggleFavorite()}
              disabled={favoriteBusy}
              accessibilityRole="button"
              accessibilityLabel={favorite ? 'Remove from favorites' : 'Add to favorites'}
              accessibilityState={{ disabled: favoriteBusy, selected: favorite }}
              style={({ pressed }) => ({ width: 56, minHeight: 56, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderRadius: radius.round, borderWidth: 1, borderColor: colors.border, opacity: favoriteBusy ? 0.55 : pressed ? 0.76 : 1 })}
            >
              <AppIcon icon={Heart} size={22} color={favorite ? colors.text : colors.textSecondary} fill={favorite ? colors.text : 'none'} strokeWidth={1.8} />
            </Pressable>
          </View>
          {favoriteError ? <Text accessibilityRole="alert" style={[typography.caption, { color: colors.error, marginTop: spacing.sm }]}>{favoriteError}</Text> : null}
        </View>
      </ScrollView>
      <DetailActionBar onBack={() => navigation.goBack()} />
    </View>
  );
}
