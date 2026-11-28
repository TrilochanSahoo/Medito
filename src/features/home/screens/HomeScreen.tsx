import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Brain, CirclePlus, Download, Medal, Orbit, Play, Star, Sun, Timer } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { MockMeditationRepository } from '../../../repositories/mock/MockMeditationRepository';
import type { Collection, Meditation } from '../../../types/content';
import { CollectionCard } from '../../../components/cards/CollectionCard';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { AppIcon } from '../../../components/icons/AppIcon';
import { useProgress } from '../../progress/hooks/useProgress';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography } from '../../../theme/tokens';
import { localImages } from '../../../utils/assets';

const repository = new MockMeditationRepository();

export function HomeScreen() {
  const { colors } = useAppTheme();
  const { height, width } = useWindowDimensions();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { summary } = useProgress();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [meditations, setMeditations] = useState<Meditation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([repository.getCollections(), repository.getMeditations()])
      .then(([packs, tracks]) => { setCollections(packs); setMeditations(tracks); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingView label="Preparing your meditation" />;
  const welcome = meditations.find((item) => item.id === 'welcome');
  const quickLinks = [
    { title: 'Your Daily', icon: Sun, onPress: () => navigation.navigate('Progress') },
    { title: 'Downloads', icon: Download },
    { title: 'Timer', icon: Timer },
    { title: 'Sleep', icon: Orbit, onPress: () => navigation.navigate('SleepLibrary') },
    { title: 'Challenges', icon: Medal },
    { title: 'Emergency', icon: CirclePlus },
    { title: 'Favorites', icon: Star, onPress: () => navigation.navigate('Favorites') },
    { title: 'Course', icon: Brain, onPress: () => navigation.navigate('CourseDetail', { courseId: 'medito-course' }) },
  ];
  const quickLinkGap = spacing.sm + spacing.xs;
  const quickLinkSize = Math.min(80, (width - spacing.md * 2 - quickLinkGap * 3) / 4);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: spacing.xl }}>
      <View style={{ minHeight: Math.min(500, Math.max(360, height * 0.58)), justifyContent: 'flex-end', overflow: 'hidden' }}>
        <Image source={localImages['asset:image:home-mountain']} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" />
        <View style={{ ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.30)' }} />
        <Pressable onPress={() => navigation.navigate('Progress')} accessibilityRole="button" accessibilityLabel="View your consistency" style={({ pressed }) => ({ position: 'absolute', top: spacing.lg, right: spacing.lg, minWidth: 96, minHeight: 54, paddingHorizontal: spacing.md, borderRadius: 30, backgroundColor: 'rgba(32,32,32,0.92)', alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.78 : 1 })}>
          <Text style={[typography.label, { color: colors.text }]}>{summary.completedSessions} today</Text>
        </Pressable>
        <View style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, paddingTop: spacing.xl, flexDirection: 'row', alignItems: 'flex-end' }}>
          <View style={{ flex: 1, paddingRight: spacing.md }}>
            <Text style={[typography.caption, { color: '#FFFFFF', letterSpacing: 1.4, textTransform: 'uppercase' }]}>Start here · Getting started</Text>
            <Text style={[typography.title, { color: '#FFFFFF', marginTop: spacing.xs, fontSize: 34 }]}>{welcome?.title ?? 'Welcome'}</Text>
            <Text style={[typography.body, { color: '#E5E5E5', marginTop: spacing.xs }]}>{welcome?.narratorName ?? 'A moment to pause'}{welcome ? ` · ${Math.ceil(welcome.durationSeconds / 60)} min` : ''}</Text>
          </View>
          {welcome ? (
            <Pressable
              onPress={() => navigation.navigate('MeditationDetail', { meditationId: welcome.id })}
              accessibilityRole="button"
              accessibilityLabel={`Open ${welcome.title}`}
              style={({ pressed }) => ({ width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.78 : 1 })}
            >
              <AppIcon icon={Play} size={25} color="#1B1B1B" fill="#1B1B1B" />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.sm, rowGap: quickLinkGap }}>
        {quickLinks.map(({ title, icon, onPress }) => {
          const content = (
            <>
              <View style={{ width: quickLinkSize, height: quickLinkSize, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
                <AppIcon icon={icon} size={35} color={colors.text} strokeWidth={1.9} />
              </View>
              <Text style={[typography.caption, { color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: '600', marginTop: spacing.xs, textAlign: 'center' }]}>{title}</Text>
            </>
          );

          return onPress ? (
            <Pressable key={title} onPress={onPress} accessibilityRole="button" accessibilityLabel={title} style={({ pressed }) => ({ width: quickLinkSize, alignItems: 'center', opacity: pressed ? 0.72 : 1 })}>
              {content}
            </Pressable>
          ) : (
            <View key={title} style={{ width: quickLinkSize, alignItems: 'center' }}>
              {content}
            </View>
          );
        })}
      </View>

      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl }}>
        <Text style={[typography.title, { color: colors.text, marginBottom: spacing.md }]}>Featured</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: spacing.lg, gap: spacing.sm }}>
          {collections.map((collection) => <View key={collection.id} style={{ width: Math.min(180, width - spacing.lg * 2) }}><CollectionCard item={collection} fullWidth cardHeight={300} onPress={() => navigation.navigate('CollectionDetail', { collectionId: collection.id })} /></View>)}
        </ScrollView>
      </View>

      {meditations.length ? (
        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl }}>
          <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.md }]}>Continue exploring</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: spacing.lg }}>
            {meditations.filter((item) => item.id !== 'welcome').map((item) => (
              <Pressable key={item.id} onPress={() => navigation.navigate('MeditationDetail', { meditationId: item.id })} accessibilityRole="button" style={({ pressed }) => ({ width: 156, marginRight: spacing.md, overflow: 'hidden', borderRadius: spacing.md, backgroundColor: colors.surface, opacity: pressed ? 0.76 : 1 })}>
                <Image source={localImages[item.artworkUri]} style={{ width: '100%', height: 106 }} resizeMode="cover" />
                <View style={{ padding: spacing.sm }}>
                  <Text numberOfLines={1} style={[typography.label, { color: colors.text }]}>{item.title}</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>{Math.ceil(item.durationSeconds / 60)} min</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </ScrollView>
  );
}
