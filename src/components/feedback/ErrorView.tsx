import { Text, View } from 'react-native';
import { Button } from 'react-native-paper';
import { useAppTheme } from '../../theme/provider';
import { spacing, typography } from '../../theme/tokens';

export function ErrorView({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { colors } = useAppTheme();
  return (
    <View style={{ alignItems: 'center', padding: spacing.xl }}>
      <Text style={[typography.heading, { color: colors.error, textAlign: 'center' }]}>{message}</Text>
      {onRetry ? <Button mode="contained" onPress={onRetry} style={{ marginTop: spacing.md }}>Try again</Button> : null}
    </View>
  );
}
