import { useCallback, useEffect, useRef, useState } from 'react';
import { ImageBackground, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootStackParamList } from '../../../navigation/types';
import type { SleepCategory, SleepContent } from '../../../types/content';
import { MockSleepRepository } from '../../../repositories/mock/MockSleepRepository';
import { SleepContentCard } from '../../../components/cards/SleepContentCard';
import { DetailActionBar } from '../../../components/navigation/DetailActionBar';
import { DetailScreenFallback } from '../../../components/navigation/DetailScreenFallback';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { EmptyView } from '../../../components/feedback/EmptyView';
import { ErrorView } from '../../../components/feedback/ErrorView';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography } from '../../../theme/tokens';
import { localImages } from '../../../utils/assets';

const repository = new MockSleepRepository();
export function SleepCategoryScreen() {
  const { colors } = useAppTheme();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const route = useRoute<RouteProp<RootStackParamList, 'SleepCategory'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [category, setCategory] = useState<SleepCategory | null>(null);
  const [content, setContent] = useState<SleepContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const requestId = useRef(0);
  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true); setError(false);
    try {
      const [nextCategory, nextContent] = await Promise.all([repository.getCategory(route.params.categoryId), repository.getContentForCategory(route.params.categoryId)]);
      if (currentRequest !== requestId.current) return;
      setCategory(nextCategory); setContent(nextContent);
    } catch {
      if (currentRequest === requestId.current) setError(true);
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [route.params.categoryId]);
  useEffect(() => {
    void Promise.resolve().then(load);
    return () => { requestId.current += 1; };
  }, [load]);
  if (loading) return <DetailScreenFallback onBack={() => navigation.goBack()}><LoadingView label="Loading sleep category" /></DetailScreenFallback>;
  if (error) return <DetailScreenFallback onBack={() => navigation.goBack()}><ErrorView message="This sleep category could not be loaded." onRetry={() => void load()} /></DetailScreenFallback>;
  if (!category || content.length === 0) return <DetailScreenFallback onBack={() => navigation.goBack()}><EmptyView title="No content available" message="There is nothing in this sleep category yet." /></DetailScreenFallback>;
  return <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.background }}>
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: spacing.lg }}>
      <ImageBackground source={localImages[category.artworkUri]} resizeMode="cover" style={{ height: Math.min(330, Math.max(230, height * 0.38)), justifyContent: 'flex-end' }}>
        <View style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, paddingTop: spacing.xl, backgroundColor: 'rgba(0,0,0,0.22)' }}>
          <Text style={[typography.title, { color: '#FFFFFF', fontSize: 34, lineHeight: 42 }]}>{category.title}</Text>
        </View>
      </ImageBackground>
      <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Text style={[typography.body, { color: colors.text }]}>{category.description}</Text>
      </View>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
        {content.map((item) => <SleepContentCard key={item.id} item={item} variant="row" onPress={() => navigation.navigate('SleepDetail', { contentId: item.id })} />)}
      </View>
    </ScrollView>
    <DetailActionBar onBack={() => navigation.goBack()} />
  </View>;
}
