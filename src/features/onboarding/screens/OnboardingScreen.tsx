import { useState } from 'react';
import { Image, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LocalPreferenceRepository } from '../../../repositories/local/LocalPreferenceRepository';
import { localImages } from '../../../utils/assets';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';

const preferences = new LocalPreferenceRepository();

export function OnboardingScreen({ onComplete }: { onComplete: () => void }) {
  const { colors } = useAppTheme();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const pages = [
    { title: 'Make space to pause', text: 'A quiet meditation practice, whenever you need it.', image: 'asset:image:home-mountain' },
    { title: 'Find a moment of calm', text: 'Explore guided meditations and simple daily practices.', image: 'asset:image:lake' },
  ];

  const complete = async () => {
    setError(null);
    try {
      await preferences.updateOnboardingCompleted(true);
      onComplete();
    } catch {
      setError('Your onboarding choice could not be saved. Please try again.');
    }
  };

  const current = pages[page];
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Image source={localImages[current.image]} style={{ width: '100%', height: Math.round(height * 0.56) }} resizeMode="cover" />
      <View style={{ flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: Math.max(insets.bottom, spacing.lg), justifyContent: 'space-between' }}>
        <View>
          <Text style={[typography.title, { color: colors.text }]}>{current.title}</Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]}>{current.text}</Text>
          {error ? <Text accessibilityRole="alert" style={[typography.caption, { color: colors.error, marginTop: spacing.md }]}>{error}</Text> : null}
        </View>
        <Pressable
          onPress={() => (page === 0 ? setPage(1) : void complete())}
          accessibilityRole="button"
          style={({ pressed }) => ({ minHeight: 54, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderRadius: radius.round, opacity: pressed ? 0.78 : 1 })}
        >
          <Text style={[typography.label, { color: colors.onPrimary }]}>{page === 0 ? 'Continue' : 'Begin'}</Text>
        </Pressable>
      </View>
      <Pressable onPress={() => void complete()} accessibilityRole="button" style={({ pressed }) => ({ position: 'absolute', top: insets.top + spacing.md, right: spacing.lg, minWidth: 48, minHeight: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.72 : 1 })}>
        <Text style={[typography.label, { color: '#FFFFFF' }]}>Skip</Text>
      </Pressable>
    </View>
  );
}
