import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import type { Collection, Meditation } from '../../../types/content';
import { MeditationCard } from '../../../components/cards/MeditationCard';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { EmptyView } from '../../../components/feedback/EmptyView';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography } from '../../../theme/tokens';

const repository = new MockMeditationRepository();

export function CollectionDetailScreen() {
  const { colors } = useAppTheme();
  const route = useRoute<RouteProp<RootStackParamList, 'CollectionDetail'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [collection, setCollection] = useState<Collection | null>(null);
  const [meditations, setMeditations] = useState<Meditation[]>([]);

  useEffect(() => {
    repository.getCollection(route.params.collectionId).then(async (item) => {
      setCollection(item);
      if (item) {
        const tracks = await Promise.all(item.itemIds.map((id) => repository.getMeditation(id)));
        setMeditations(tracks.filter((track): track is Meditation => track !== null));
      }
    });
  }, [route.params.collectionId]);

  if (!collection) return <LoadingView />;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={[typography.title, { color: colors.text }]}>{collection.title}</Text>
      <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.lg }]}>
        {collection.description}
      </Text>
      {meditations.length === 0 ? <EmptyView title="Nothing here yet" message="This collection has no playable sessions." /> : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {meditations.map((item) => (
            <MeditationCard key={item.id} item={item} onPress={() => navigation.navigate('MeditationDetail', { meditationId: item.id })} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}
