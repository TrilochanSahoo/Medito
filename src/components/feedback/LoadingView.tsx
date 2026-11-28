import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Text } from 'react-native';
import { useAppTheme } from '../../theme/provider';
import { spacing, typography } from '../../theme/tokens';

export function LoadingView({ label = 'Loading...' }: { label?: string }) {
  const { colors } = useAppTheme();
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
  }, [opacity]);
  return (
    <Animated.View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, opacity }}>
      <ActivityIndicator color={colors.primary} />
      <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]}>{label}</Text>
    </Animated.View>
  );
}
