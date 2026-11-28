import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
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
import { Heart } from 'lucide-react-native';
import { radius, spacing, typography } from '../../../theme/tokens';

const catalog = new MockMeditationRepository();
const favorites = new LocalFavoriteRepository();

export function MeditationDetailScreen() {
  const { colors } = useAppTheme();
  const ownerId = useAppSelector((state) => state.session.ownerId);
  const route = useRoute<RouteProp<RootStackParamList, 'MeditationDetail'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [meditation, setMeditation] = useState<Meditation | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const item = await catalog.getMeditation(route.params.meditationId);
      setMeditation(item);
      if (item && ownerId) setFavorite(await favorites.isFavorite(ownerId, item.id, 'meditation'));
    } catch {
      setError('This meditation could not be loaded.');
    }
  };

  useEffect(() => {
    void (async () => {
      try {
        const item = await catalog.getMeditation(route.params.meditationId);
        setMeditation(item);
        if (item && ownerId) setFavorite(await favorites.isFavorite(ownerId, item.id, 'meditation'));
        else setFavorite(false);
      } catch {
        setError('This meditation could not be loaded.');
      }
    })();
  }, [ownerId, route.params.meditationId]);

  const toggleFavorite = async () => {
    if (!meditation) return;
    const next = !favorite;
    if (!ownerId) return;
    await favorites.setFavorite(ownerId, {
      contentId: meditation.id,
      contentType: 'meditation',
      savedAt: new Date().toISOString(),
    }, next);
    setFavorite(next);
  };

  if (error) return <ErrorView message={error} onRetry={load} />;
  if (!meditation) return <LoadingView />;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      <Image source={localImages[meditation.artworkUri]} style={{ width: '100%', height: 300 }} resizeMode="cover" />
      <View style={{ padding: spacing.lg }}>
        <Text style={[typography.title, { color: colors.text }]}>{meditation.title}</Text>
        {meditation.narratorName ? (
          <Text style={[typography.label, { color: colors.primary, marginTop: spacing.sm }]}>With {meditation.narratorName}</Text>
        ) : null}
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}>{meditation.description}</Text>
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]}>
          {Math.ceil(meditation.durationSeconds / 60)} minutes
        </Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
          <Pressable
            onPress={() => navigation.navigate('PlayerModal', { meditationId: meditation.id })}
            accessibilityRole="button"
            style={{ flex: 1, alignItems: 'center', backgroundColor: colors.primary, borderRadius: radius.round, paddingVertical: 14 }}
          >
            <Text style={[typography.label, { color: colors.onPrimary }]}>Play</Text>
          </Pressable>
          <Pressable
            onPress={() => void toggleFavorite()}
            accessibilityRole="button"
            accessibilityLabel={favorite ? 'Remove from favorites' : 'Add to favorites'}
            style={{ width: 52, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderRadius: radius.round, borderWidth: 1, borderColor: colors.border }}
          >
            <AppIcon icon={Heart} size={20} color={favorite ? colors.primary : colors.textSecondary} fill={favorite ? colors.primary : 'none'} />
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
