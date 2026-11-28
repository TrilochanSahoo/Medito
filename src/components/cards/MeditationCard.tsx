import { Image, Pressable, Text, View } from 'react-native';
import type { Meditation } from '../../types/content';
import { localImages } from '../../utils/assets';
import { useAppTheme } from '../../theme/provider';
import { radius, spacing, typography } from '../../theme/tokens';

export function MeditationCard({
  item,
  onPress,
  compact = false,
}: {
  item: Meditation;
  onPress: () => void;
  compact?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${item.title}`}
      style={{
        width: compact ? 150 : '48%',
        marginBottom: spacing.md,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.border,
      }}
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
