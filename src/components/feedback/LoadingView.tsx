import { ActivityIndicator, Text, View } from 'react-native';
import { useAppTheme } from '../../theme/provider';
import { spacing, typography } from '../../theme/tokens';

export function LoadingView({ label = 'Loading...' }: { label?: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
      <ActivityIndicator color={colors.primary} />
      <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]}>{label}</Text>
    </View>
  );
}
