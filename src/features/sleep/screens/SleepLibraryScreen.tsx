import { useCallback, useEffect, useState } from 'react';
import { ImageBackground, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootStackParamList } from '../../../navigation/types';
import type { SleepCategory } from '../../../types/content';
import { MockSleepRepository } from '../../../repositories/mock/MockSleepRepository';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { ErrorView } from '../../../components/feedback/ErrorView';
import { AppIcon } from '../../../components/icons/AppIcon';
import { DetailActionBar } from '../../../components/navigation/DetailActionBar';
import { DetailScreenFallback } from '../../../components/navigation/DetailScreenFallback';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography } from '../../../theme/tokens';
import { localImages } from '../../../utils/assets';

const repository = new MockSleepRepository();

export function SleepLibraryScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [categories, setCategories] = useState<SleepCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      setCategories(await repository.getCategories());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  if (loading) return <DetailScreenFallback onBack={() => navigation.goBack()}><LoadingView label="Loading sleep library" /></DetailScreenFallback>;
  if (error) return <DetailScreenFallback onBack={() => navigation.goBack()}><ErrorView message="The sleep library could not be loaded." onRetry={() => void load()} /></DetailScreenFallback>;

  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.background }}>
      <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: spacing.lg }}>
        <ImageBackground
          source={localImages['asset:image:ocean']}
          resizeMode="cover"
          style={{ height: Math.min(360, Math.max(260, height * 0.42)), justifyContent: 'flex-end' }}
        >
          <View style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, paddingTop: spacing.xl, backgroundColor: 'rgba(0,0,0,0.18)' }}>
            <Text style={[typography.title, { color: '#FFFFFF', fontSize: 40, lineHeight: 48 }]}>Sleep</Text>
          </View>
        </ImageBackground>
        <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <Text style={[typography.heading, { color: colors.text }]}>Get a peaceful night&apos;s rest</Text>
        </View>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
          {categories.map((category, index) => (
            <Pressable
              key={category.id}
              onPress={() => navigation.navigate('SleepCategory', { categoryId: category.id })}
              accessibilityRole="button"
              accessibilityLabel={`Browse ${category.title}`}
              style={({ pressed }) => ({
                minHeight: 92,
                paddingVertical: spacing.md,
                paddingRight: spacing.xs,
                flexDirection: 'row',
                alignItems: 'center',
                borderBottomWidth: index === categories.length - 1 ? 0 : 1,
                borderBottomColor: colors.border,
                opacity: pressed ? 0.72 : 1,
              })}
            >
              <View style={{ flex: 1 }}>
                <Text style={[typography.heading, { color: colors.text }]}>{category.title}</Text>
                <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>{category.description}</Text>
              </View>
              <AppIcon icon={ChevronRight} size={24} color={colors.text} strokeWidth={1.8} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <DetailActionBar onBack={() => navigation.goBack()} />
    </View>
  );
}
