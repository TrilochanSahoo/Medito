import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { LocalFavoriteRepository } from '../../../repositories/local/LocalFavoriteRepository';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import type { Favorite } from '../../../types/persistence';
import type { Meditation } from '../../../types/content';
import { MeditationCard } from '../../../components/cards/MeditationCard';
import { EmptyView } from '../../../components/feedback/EmptyView';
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

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    void Promise.all([favorites.getFavorites(ownerId), catalog.getMeditations()]).then(([saved, tracks]) => {
      const ids = new Set(saved.filter((item: Favorite) => item.contentType === 'meditation').map((item) => item.contentId));
      if (active) {
        setItems(tracks.filter((item) => ids.has(item.id)));
        setItemsOwnerId(ownerId);
      }
    });
    return () => { active = false; };
  }, [ownerId]);
  const visibleItems = ownerId && itemsOwnerId === ownerId ? items : [];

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
