import { ArrowLeft } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '../icons/AppIcon';
import { useAppTheme } from '../../theme/provider';
import { spacing, typography } from '../../theme/tokens';

export function DetailActionBar({ onBack, label = 'Back' }: { onBack: () => void; label?: string }) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: Math.max(insets.bottom, spacing.sm), backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border }}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', opacity: pressed ? 0.72 : 1 })}
      >
        <AppIcon icon={ArrowLeft} size={28} color={colors.text} strokeWidth={1.8} />
        <Text style={[typography.label, { color: colors.text, marginLeft: spacing.md }]}>{label}</Text>
      </Pressable>
    </View>
  );
}
