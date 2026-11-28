import { Image, Pressable, Text, View } from 'react-native';
import type { Collection } from '../../types/content';
import { localImages } from '../../utils/assets';
import { radius, spacing, typography } from '../../theme/tokens';

export function CollectionCard({ item, onPress }: { item: Collection; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${item.title}`}
      style={{ width: '48%', marginBottom: spacing.md, borderRadius: radius.md, overflow: 'hidden' }}
    >
      <Image source={item.artworkUri ? localImages[item.artworkUri] : localImages['asset:image:forest']} style={{ height: 150, width: '100%' }} resizeMode="cover" />
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: spacing.sm, backgroundColor: 'rgba(25,36,31,0.58)' }}>
        <Text numberOfLines={2} style={[typography.label, { color: '#FFFFFF' }]}>{item.title}</Text>
      </View>
    </Pressable>
  );
}
