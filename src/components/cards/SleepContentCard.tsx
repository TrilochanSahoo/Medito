import { Image, Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import type { SleepContent } from '../../types/content';
import { localImages } from '../../utils/assets';
import { useAppTheme } from '../../theme/provider';
import { radius, spacing, typography } from '../../theme/tokens';

export function SleepContentCard({ item, onPress, compact = false, variant = 'card' }: { item: SleepContent; onPress: () => void; compact?: boolean; variant?: 'card' | 'row' }) {
  const { colors } = useAppTheme();
  const audioAvailable = Boolean(item.audioUri);
  if (variant === 'row') {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Open ${item.title}${audioAvailable ? '' : ', audio coming soon'}`}
        style={({ pressed }) => ({ minHeight: 86, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border, opacity: pressed ? 0.72 : 1 })}
      >
        <View style={{ flex: 1, paddingVertical: spacing.md, paddingRight: spacing.md }}>
          <Text style={[typography.label, { color: colors.text }]}>{item.title}</Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>
            {item.durationSeconds ? `${Math.ceil(item.durationSeconds / 60)} min` : item.loops ? 'Looping sound' : 'Audio coming soon'}
          </Text>
        </View>
        <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.textSecondary }}>
          <ChevronRight size={20} color={colors.textSecondary} strokeWidth={1.8} />
        </View>
      </Pressable>
    );
  }
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open ${item.title}${audioAvailable ? '' : ', audio coming soon'}`} style={({ pressed }) => ({ width: compact ? 164 : '48%', marginBottom: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, opacity: pressed ? 0.75 : 1 })}>
      <Image source={localImages[item.artworkUri] ?? localImages['asset:image:forest']} style={{ width: '100%', height: compact ? 112 : 132 }} resizeMode="cover" />
      <View style={{ padding: spacing.sm }}>
        <Text numberOfLines={1} style={[typography.label, { color: colors.text }]}>{item.title}</Text>
        <Text numberOfLines={2} style={[typography.caption, { color: colors.textSecondary, marginTop: 3 }]}>{item.durationSeconds ? `${Math.ceil(item.durationSeconds / 60)} min` : item.loops ? 'Looping sound' : 'Audio coming soon'}</Text>
      </View>
    </Pressable>
  );
}
