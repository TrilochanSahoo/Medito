import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import type { Collection, Meditation } from '../../../types/content';
import { EmptyView } from '../../../components/feedback/EmptyView';
import { CollectionCard } from '../../../components/cards/CollectionCard';
import { MeditationCard } from '../../../components/cards/MeditationCard';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';

const repository = new MockMeditationRepository();

export function SearchScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [query, setQuery] = useState('');
  const [packs, setPacks] = useState<Collection[]>([]);
  const [tracks, setTracks] = useState<Meditation[]>([]);

  const runSearch = async (value: string) => {
    setQuery(value);
    if (!value.trim()) {
      setPacks([]);
      setTracks([]);
      return;
    }
    const result = await repository.searchMeditations(value);
    setPacks(result.packs);
    setTracks(result.tracks);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={[typography.title, { color: colors.text, marginBottom: spacing.md }]}>Search</Text>
      <TextInput
        value={query}
        onChangeText={runSearch}
        placeholder="Search meditations"
        placeholderTextColor={colors.textSecondary}
        accessibilityLabel="Search meditations"
        style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.round, paddingHorizontal: spacing.md, paddingVertical: 12, color: colors.text }}
      />
      {!query ? <EmptyView title="Find something calming" message="Search for packs or meditation tracks." /> : null}
      {query && packs.length === 0 && tracks.length === 0 ? <EmptyView title="No results" message="Try another search term." /> : null}
      {packs.length ? (
        <View style={{ marginTop: spacing.lg }}>
          <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.md }]}>Packs</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {packs.map((item) => <CollectionCard key={item.id} item={item} onPress={() => navigation.navigate('CollectionDetail', { collectionId: item.id })} />)}
          </View>
        </View>
      ) : null}
      {tracks.length ? (
        <View style={{ marginTop: spacing.lg }}>
          <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.md }]}>Tracks</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {tracks.map((item) => <MeditationCard key={item.id} item={item} onPress={() => navigation.navigate('MeditationDetail', { meditationId: item.id })} />)}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}
