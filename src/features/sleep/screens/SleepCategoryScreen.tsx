import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import type { SleepCategory, SleepContent } from '../../../types/content';
import { MockSleepRepository } from '../../../repositories/mock/MockSleepRepository';
import { SleepContentCard } from '../../../components/cards/SleepContentCard';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { EmptyView } from '../../../components/feedback/EmptyView';
import { ErrorView } from '../../../components/feedback/ErrorView';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography } from '../../../theme/tokens';

const repository = new MockSleepRepository();
export function SleepCategoryScreen() {
  const { colors } = useAppTheme();
  const route = useRoute<RouteProp<RootStackParamList, 'SleepCategory'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [category, setCategory] = useState<SleepCategory | null>(null);
  const [content, setContent] = useState<SleepContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try { const [nextCategory, nextContent] = await Promise.all([repository.getCategory(route.params.categoryId), repository.getContentForCategory(route.params.categoryId)]); setCategory(nextCategory); setContent(nextContent); }
    catch { setError(true); } finally { setLoading(false); }
  }, [route.params.categoryId]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  if (loading) return <LoadingView label="Loading sleep category" />;
  if (error) return <ErrorView message="This sleep category could not be loaded." onRetry={() => void load()} />;
  if (!category || content.length === 0) return <EmptyView title="No content available" message="There is nothing in this sleep category yet." />;
  return <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg }}>
    <Text style={[typography.title, { color: colors.text }]}>{category.title}</Text>
    <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg }]}>{category.description}</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>{content.map((item) => <SleepContentCard key={item.id} item={item} onPress={() => navigation.navigate('SleepDetail', { contentId: item.id })} />)}</View>
  </ScrollView>;
}
