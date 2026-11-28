import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Moon } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import type { Collection, Meditation } from '../../../types/content';
import { CollectionCard } from '../../../components/cards/CollectionCard';
import { MeditationCard } from '../../../components/cards/MeditationCard';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography, radius } from '../../../theme/tokens';
import { localImages } from '../../../utils/assets';
import { AppIcon } from '../../../components/icons/AppIcon';

const repository = new MockMeditationRepository();

export function HomeScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [meditations, setMeditations] = useState<Meditation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([repository.getCollections(), repository.getMeditations()])
      .then(([packs, tracks]) => {
        setCollections(packs);
        setMeditations(tracks);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingView label="Preparing your meditation" />;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
      <View style={{ padding: spacing.lg, paddingBottom: spacing.sm }}>
        <Text style={[typography.title, { color: colors.text }]}>Good morning</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: 4 }]}>Take a moment for yourself</Text>
      </View>

      <Pressable
        onPress={() => navigation.navigate('Progress')}
        accessibilityRole="button"
        style={{ marginHorizontal: spacing.lg, marginBottom: spacing.lg, padding: spacing.md, backgroundColor: colors.surfaceSoft, borderRadius: radius.lg }}
      >
        <Text style={[typography.label, { color: colors.primary }]}>YOUR CONSISTENCY</Text>
        <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm }]}>Keep your practice gently growing</Text>
      </Pressable>

      <Pressable
        onPress={() => navigation.navigate('SleepLibrary')}
        accessibilityRole="button"
        accessibilityLabel="Explore sleep library"
        style={{ marginHorizontal: spacing.lg, marginBottom: spacing.lg, padding: spacing.md, flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, backgroundColor: colors.surfaceSoft }}
      >
        <AppIcon icon={Moon} size={22} color={colors.primary} />
        <View style={{ marginLeft: spacing.md, flex: 1 }}>
          <Text style={[typography.label, { color: colors.text }]}>Sleep</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>Meditations, music and nature sounds</Text>
        </View>
      </Pressable>

      <View style={{ marginHorizontal: spacing.lg, marginBottom: spacing.lg, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surface }}>
        <Image source={localImages['asset:image:home-mountain']} style={{ width: '100%', height: 180 }} resizeMode="cover" />
        <View style={{ padding: spacing.md }}>
          <Text style={[typography.heading, { color: colors.text }]}>Welcome</Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: 4 }]}>A simple beginning</Text>
          <Pressable
            onPress={() => navigation.navigate('MeditationDetail', { meditationId: 'welcome' })}
            accessibilityRole="button"
            style={{ marginTop: spacing.md, backgroundColor: colors.primary, borderRadius: radius.round, alignSelf: 'flex-start', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}
          >
            <Text style={[typography.label, { color: colors.onPrimary }]}>Start here</Text>
          </Pressable>
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.lg, justifyContent: 'space-between' }}>
        {collections.slice(0, 4).map((collection) => (
          <CollectionCard key={collection.id} item={collection} onPress={() => navigation.navigate('CollectionDetail', { collectionId: collection.id })} />
        ))}
      </View>

      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.sm }}>
        <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.md }]}>Featured</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {meditations.map((meditation) => (
            <View key={meditation.id} style={{ marginRight: spacing.sm }}>
              <MeditationCard item={meditation} compact onPress={() => navigation.navigate('MeditationDetail', { meditationId: meditation.id })} />
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.sm, flexDirection: 'row', gap: spacing.sm }}>
        <Pressable
          onPress={() => navigation.navigate('Favorites')}
          style={{ flex: 1, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}
        >
          <Text style={[typography.label, { color: colors.text }]}>Favorites</Text>
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate('CourseDetail', { courseId: 'medito-course' })}
          style={{ flex: 1, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}
        >
          <Text style={[typography.label, { color: colors.text }]}>Courses</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
