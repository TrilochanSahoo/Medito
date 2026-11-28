import { Image, Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import type { Meditation } from '../../types/content';
import { localImages } from '../../utils/assets';
import { useAppTheme } from '../../theme/provider';
import { radius, spacing, typography } from '../../theme/tokens';

export function MeditationCard({
  item,
  onPress,
  compact = false,
  variant = 'card',
}: {
  item: Meditation;
  onPress: () => void;
  compact?: boolean;
  variant?: 'card' | 'row';
}) {
  const { colors } = useAppTheme();
  if (variant === 'row') {
    return (
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} style={({ pressed }) => ({ minHeight: 84, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border, opacity: pressed ? 0.72 : 1 })}>
        <View style={{ flex: 1, paddingVertical: spacing.md, paddingRight: spacing.md }}>
          <Text style={[typography.label, { color: colors.text }]}>{item.title}</Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>{Math.ceil(item.durationSeconds / 60)} min</Text>
        </View>
        <ChevronRight size={23} color={colors.textSecondary} strokeWidth={1.8} />
      </Pressable>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${item.title}`}
      style={({ pressed }) => ({
        width: compact ? 150 : '48%',
        marginBottom: spacing.md,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.border,
        opacity: pressed ? 0.76 : 1,
      })}
    >
      <Image source={localImages[item.artworkUri]} style={{ width: '100%', height: compact ? 100 : 118 }} resizeMode="cover" />
      <View style={{ padding: spacing.sm }}>
        <Text numberOfLines={1} style={[typography.label, { color: colors.text }]}>{item.title}</Text>
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
          {Math.ceil(item.durationSeconds / 60)} min
        </Text>
      </View>
    </Pressable>
  );
}
