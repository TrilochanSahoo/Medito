import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Moon, Music2, BookOpen, Trees } from 'lucide-react-native';
import type { RootStackParamList } from '../../../navigation/types';
import type { SleepCategory, SleepContent } from '../../../types/content';
import { MockSleepRepository } from '../../../repositories/mock/MockSleepRepository';
import { SleepContentCard } from '../../../components/cards/SleepContentCard';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { EmptyView } from '../../../components/feedback/EmptyView';
import { ErrorView } from '../../../components/feedback/ErrorView';
import { AppIcon } from '../../../components/icons/AppIcon';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';
import { localImages } from '../../../utils/assets';

const repository = new MockSleepRepository();
const categoryIcons = { 'sleep-meditation': Moon, 'sleep-stories': BookOpen, 'sleep-music': Music2, 'nature-sounds': Trees } as const;

export function SleepLibraryScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [categories, setCategories] = useState<SleepCategory[]>([]);
  const [featured, setFeatured] = useState<SleepContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try { const [nextCategories, nextFeatured] = await Promise.all([repository.getCategories(), repository.getFeatured()]); setCategories(nextCategories); setFeatured(nextFeatured); }
    catch { setError(true); } finally { setLoading(false); }
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  if (loading) return <LoadingView label="Loading sleep library" />;
  if (error) return <ErrorView message="The sleep library could not be loaded." onRetry={() => void load()} />;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
      <Image source={localImages['asset:image:ocean']} style={{ width: '100%', height: 210 }} resizeMode="cover" />
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
        <Text style={[typography.title, { color: colors.text }]}>Sleep</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>Find a gentler way to wind down.</Text>
      </View>
      {featured.length > 0 ? <View style={{ marginTop: spacing.lg }}>
        <Text style={[typography.heading, { color: colors.text, marginHorizontal: spacing.lg, marginBottom: spacing.sm }]}>Featured for rest</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg }}>
          {featured.map((item) => <View key={item.id} style={{ marginRight: spacing.sm }}><SleepContentCard item={item} compact onPress={() => navigation.navigate('SleepDetail', { contentId: item.id })} /></View>)}
        </ScrollView>
      </View> : <EmptyView title="Nothing featured yet" message="Sleep recommendations will appear here." />}
      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.sm }}>
        <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.sm }]}>Explore sleep</Text>
        {categories.length === 0 ? <EmptyView title="No sleep categories yet" message="Check back when content is available." /> : categories.map((category) => {
          const Icon = categoryIcons[category.id];
          return <Pressable key={category.id} onPress={() => navigation.navigate('SleepCategory', { categoryId: category.id })} accessibilityRole="button" accessibilityLabel={`Browse ${category.title}`} style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.md, marginBottom: spacing.sm, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
            <Image source={localImages[category.artworkUri]} style={{ width: 66, height: 66, borderRadius: radius.sm }} resizeMode="cover" />
            <View style={{ flex: 1, marginLeft: spacing.md }}><Text style={[typography.label, { color: colors.text }]}>{category.title}</Text><Text style={[typography.caption, { color: colors.textSecondary, marginTop: 3 }]}>{category.description}</Text></View>
            <AppIcon icon={Icon} size={20} color={colors.primary} />
          </Pressable>;
        })}
      </View>
      <Text style={[typography.caption, { color: colors.textSecondary, marginHorizontal: spacing.lg, marginTop: spacing.md }]}>Audio playback is planned for a later phase. Items without a licensed audio source are marked as coming soon.</Text>
    </ScrollView>
  );
}
