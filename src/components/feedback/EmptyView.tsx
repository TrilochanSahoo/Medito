import { Text, View } from 'react-native';
import { useAppTheme } from '../../theme/provider';
import { spacing, typography } from '../../theme/tokens';

export function EmptyView({ title, message }: { title: string; message: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', padding: spacing.xl }}>
      <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>{title}</Text>
      <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm }]}>
        {message}
      </Text>
    </View>
  );
}
