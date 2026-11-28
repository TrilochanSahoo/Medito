import { useCallback, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { LocalFavoriteRepository } from '../../../repositories/local/LocalFavoriteRepository';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import type { Favorite } from '../../../types/persistence';
import type { Meditation } from '../../../types/content';
import { MeditationCard } from '../../../components/cards/MeditationCard';
import { EmptyView } from '../../../components/feedback/EmptyView';
import { ErrorView } from '../../../components/feedback/ErrorView';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography } from '../../../theme/tokens';
import { useAppSelector } from '../../../store/hooks';

const favorites = new LocalFavoriteRepository();
const catalog = new MockMeditationRepository();

export function FavoritesScreen() {
  const { colors } = useAppTheme();
  const ownerId = useAppSelector((state) => state.session.ownerId);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [items, setItems] = useState<Meditation[]>([]);
  const [itemsOwnerId, setItemsOwnerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError(false);
    if (!ownerId) {
      setItems([]);
      setItemsOwnerId(null);
      setLoading(false);
      return;
    }
    try {
      const [saved, tracks] = await Promise.all([favorites.getFavorites(ownerId), catalog.getMeditations()]);
      const ids = new Set(saved.filter((item: Favorite) => item.contentType === 'meditation').map((item) => item.contentId));
      if (currentRequest === requestId.current) {
        setItems(tracks.filter((item) => ids.has(item.id)));
        setItemsOwnerId(ownerId);
      }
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
  const visibleItems = ownerId && itemsOwnerId === ownerId ? items : [];

  if (loading) return <LoadingView label="Loading favorites" />;
  if (error) return <ErrorView message="Favorites could not be loaded." onRetry={() => void load()} />;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={[typography.title, { color: colors.text, marginBottom: spacing.lg }]}>Favorites</Text>
      {visibleItems.length === 0 ? (
        <EmptyView title="No favorites yet" message="Add a meditation to find it here later." />
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {visibleItems.map((item) => (
            <MeditationCard key={item.id} item={item} onPress={() => navigation.navigate('MeditationDetail', { meditationId: item.id })} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}
