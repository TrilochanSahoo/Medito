import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import type { Collection } from '../../../types/content';
import { CollectionCard } from '../../../components/cards/CollectionCard';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography } from '../../../theme/tokens';

const repository = new MockMeditationRepository();

export function ExploreScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    repository.getCollections().then(setCollections).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingView />;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={[typography.title, { color: colors.text, marginBottom: spacing.lg }]}>Explore</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {collections.map((item) => (
          <CollectionCard key={item.id} item={item} onPress={() => navigation.navigate('CollectionDetail', { collectionId: item.id })} />
        ))}
      </View>
    </ScrollView>
  );
}
