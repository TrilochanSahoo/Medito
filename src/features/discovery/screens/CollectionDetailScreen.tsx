import { useEffect, useState } from 'react';
import { ImageBackground, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootStackParamList } from '../../../navigation/types';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import type { Collection, Meditation } from '../../../types/content';
import { MeditationCard } from '../../../components/cards/MeditationCard';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { EmptyView } from '../../../components/feedback/EmptyView';
import { DetailActionBar } from '../../../components/navigation/DetailActionBar';
import { DetailScreenFallback } from '../../../components/navigation/DetailScreenFallback';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography } from '../../../theme/tokens';
import { localImages } from '../../../utils/assets';

const repository = new MockMeditationRepository();

export function CollectionDetailScreen() {
  const { colors } = useAppTheme();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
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

  if (!collection) return <DetailScreenFallback onBack={() => navigation.goBack()}><LoadingView /></DetailScreenFallback>;
  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.background }}>
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: spacing.lg }}>
        {collection.artworkUri ? (
          <ImageBackground source={localImages[collection.artworkUri]} resizeMode="cover" style={{ height: Math.min(340, Math.max(240, height * 0.39)), justifyContent: 'flex-end' }}>
            <View style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, paddingTop: spacing.xl, backgroundColor: 'rgba(0,0,0,0.22)' }}>
              <Text style={[typography.title, { color: '#FFFFFF', fontSize: 34, lineHeight: 42 }]}>{collection.title}</Text>
            </View>
          </ImageBackground>
        ) : null}
        <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <Text style={[typography.body, { color: colors.text }]}>{collection.description}</Text>
        </View>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
          <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.sm }]}>Sessions</Text>
          {meditations.length === 0 ? <EmptyView title="Nothing here yet" message="This collection has no playable sessions." /> : (
            meditations.map((item) => <MeditationCard key={item.id} item={item} variant="row" onPress={() => navigation.navigate('MeditationDetail', { meditationId: item.id })} />)
          )}
        </View>
      </ScrollView>
      <DetailActionBar onBack={() => navigation.goBack()} />
    </View>
  );
}
