import { Image, Pressable, Text, View } from 'react-native';
import type { SleepContent } from '../../types/content';
import { localImages } from '../../utils/assets';
import { useAppTheme } from '../../theme/provider';
import { radius, spacing, typography } from '../../theme/tokens';

export function SleepContentCard({ item, onPress, compact = false }: { item: SleepContent; onPress: () => void; compact?: boolean }) {
  const { colors } = useAppTheme();
  const audioAvailable = Boolean(item.audioUri);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open ${item.title}${audioAvailable ? '' : ', audio coming soon'}`} style={{ width: compact ? 164 : '48%', marginBottom: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
      <Image source={localImages[item.artworkUri] ?? localImages['asset:image:forest']} style={{ width: '100%', height: compact ? 112 : 132 }} resizeMode="cover" />
      <View style={{ padding: spacing.sm }}>
        <Text numberOfLines={1} style={[typography.label, { color: colors.text }]}>{item.title}</Text>
        <Text numberOfLines={2} style={[typography.caption, { color: colors.textSecondary, marginTop: 3 }]}>{item.durationSeconds ? `${Math.ceil(item.durationSeconds / 60)} min` : item.loops ? 'Looping sound' : 'Audio coming soon'}</Text>
      </View>
    </Pressable>
  );
}
