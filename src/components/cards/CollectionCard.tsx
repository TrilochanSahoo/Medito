import { Image, Pressable, Text, View } from 'react-native';
import type { Collection } from '../../types/content';
import { localImages } from '../../utils/assets';
import { useAppTheme } from '../../theme/provider';
import { radius, spacing, typography } from '../../theme/tokens';

export function CollectionCard({ item, onPress, fullWidth = false, cardHeight }: { item: Collection; onPress: () => void; fullWidth?: boolean; cardHeight?: number }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${item.title}`}
      style={({ pressed }) => ({ width: fullWidth ? '100%' : '48%', height: cardHeight, marginBottom: fullWidth ? 0 : spacing.md, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, opacity: pressed ? 0.78 : 1 })}
    >
      <Image source={item.artworkUri ? localImages[item.artworkUri] : localImages['asset:image:forest']} style={{ height: 126, width: '100%' }} resizeMode="cover" />
      <View style={{ flex: 1, paddingHorizontal: spacing.md, paddingVertical: spacing.md }}>
        <Text numberOfLines={2} style={[typography.heading, { color: colors.text }]}>{item.title}</Text>
        {item.description ? <Text numberOfLines={3} style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>{item.description}</Text> : null}
      </View>
    </Pressable>
  );
}
