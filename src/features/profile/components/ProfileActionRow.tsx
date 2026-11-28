import { Pressable, Text, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { AppIcon } from '../../../components/icons/AppIcon';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';

type ProfileActionRowProps = {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  onPress: () => void;
  disabled?: boolean;
};

export function ProfileActionRow({ icon, title, subtitle, onPress, disabled = false }: ProfileActionRowProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityState={{ disabled }}
      style={({ pressed }) => ({
        minHeight: 82,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
        opacity: disabled ? 0.6 : pressed ? 0.78 : 1,
      })}
    >
      <View style={{ width: 42, alignItems: 'flex-start' }}>
        <AppIcon icon={icon} size={25} color={colors.text} strokeWidth={1.8} />
      </View>
      <View style={{ flex: 1, paddingRight: spacing.sm }}>
        <Text style={[typography.body, { color: colors.text }]}>{title}</Text>
        {subtitle ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 3 }]}>{subtitle}</Text> : null}
      </View>
      {!disabled ? <AppIcon icon={ChevronRight} size={22} color={colors.textSecondary} /> : null}
    </Pressable>
  );
}
