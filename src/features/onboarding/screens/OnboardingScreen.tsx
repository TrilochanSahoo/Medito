import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { LocalPreferenceRepository } from '../../../repositories/local/LocalPreferenceRepository';
import { localImages } from '../../../utils/assets';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';

const preferences = new LocalPreferenceRepository();

export function OnboardingScreen({ onComplete }: { onComplete: () => void }) {
  const { colors } = useAppTheme();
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
      <Image source={localImages[current.image]} style={{ width: '100%', height: '58%' }} resizeMode="cover" />
      <View style={{ flex: 1, padding: spacing.lg, justifyContent: 'space-between' }}>
        <View>
          <Text style={[typography.title, { color: colors.text }]}>{current.title}</Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]}>{current.text}</Text>
          {error ? <Text accessibilityRole="alert" style={[typography.caption, { color: colors.error, marginTop: spacing.md }]}>{error}</Text> : null}
        </View>
        <Pressable
          onPress={() => (page === 0 ? setPage(1) : void complete())}
          accessibilityRole="button"
          style={{ alignItems: 'center', backgroundColor: colors.primary, borderRadius: radius.round, paddingVertical: 14 }}
        >
          <Text style={[typography.label, { color: colors.onPrimary }]}>{page === 0 ? 'Continue' : 'Begin'}</Text>
        </Pressable>
      </View>
      <Pressable onPress={() => void complete()} accessibilityRole="button" style={{ position: 'absolute', top: 48, right: 20 }}>
        <Text style={[typography.label, { color: '#FFFFFF' }]}>Skip</Text>
      </Pressable>
    </View>
  );
}
