import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import type { Collection, Meditation } from '../../../types/content';
import { EmptyView } from '../../../components/feedback/EmptyView';
import { ErrorView } from '../../../components/feedback/ErrorView';
import { CollectionCard } from '../../../components/cards/CollectionCard';
import { MeditationCard } from '../../../components/cards/MeditationCard';
import { AppIcon } from '../../../components/icons/AppIcon';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';

const repository = new MockMeditationRepository();

export function SearchScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [query, setQuery] = useState('');
  const [packs, setPacks] = useState<Collection[]>([]);
  const [tracks, setTracks] = useState<Meditation[]>([]);
  const [searchError, setSearchError] = useState(false);
  const [searching, setSearching] = useState(false);
  const searchRequestId = useRef(0);

  const runSearch = async (value: string) => {
    const requestId = ++searchRequestId.current;
    setQuery(value);
    setSearchError(false);
    setPacks([]);
    setTracks([]);
    if (!value.trim()) {
      setSearching(false);
      return;
    }
    setSearching(true);
    try {
      const result = await repository.searchMeditations(value);
      if (requestId !== searchRequestId.current) return;
      setPacks(result.packs);
      setTracks(result.tracks);
      setSearching(false);
    } catch {
      if (requestId !== searchRequestId.current) return;
      setPacks([]);
      setTracks([]);
      setSearchError(true);
      setSearching(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={[typography.title, { color: colors.text, marginBottom: spacing.md }]}>Search</Text>
      <View style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
        <AppIcon icon={Search} size={21} color={colors.textSecondary} strokeWidth={1.8} />
        <TextInput
          value={query}
          onChangeText={runSearch}
          placeholder="Search meditations"
          placeholderTextColor={colors.textSecondary}
          accessibilityLabel="Search meditations"
          returnKeyType="search"
          style={{ flex: 1, paddingHorizontal: spacing.sm, paddingVertical: 12, color: colors.text, fontSize: 16 }}
        />
        {query.length > 0 ? <Pressable onPress={() => void runSearch('')} accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} style={({ pressed }) => ({ width: 36, height: 42, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}><AppIcon icon={X} size={19} color={colors.textSecondary} /></Pressable> : null}
      </View>
      {!query ? <EmptyView title="Find a pack or a session" message="Try sleep, anxiety or focus." /> : null}
      {searching ? <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} accessibilityLabel="Searching" /> : null}
      {searchError ? <ErrorView message="Search could not be completed." onRetry={() => void runSearch(query)} /> : null}
      {query && !searching && !searchError && packs.length === 0 && tracks.length === 0 ? <EmptyView title="No results" message="Try another search term." /> : null}
      {packs.length ? (
        <View style={{ marginTop: spacing.lg }}>
          <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.md }]}>Packs ({packs.length})</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {packs.map((item) => <CollectionCard key={item.id} item={item} onPress={() => navigation.navigate('CollectionDetail', { collectionId: item.id })} />)}
          </View>
        </View>
      ) : null}
      {tracks.length ? (
        <View style={{ marginTop: spacing.lg }}>
          <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.md }]}>Tracks ({tracks.length})</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {tracks.map((item) => <MeditationCard key={item.id} item={item} onPress={() => navigation.navigate('MeditationDetail', { meditationId: item.id })} />)}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}
