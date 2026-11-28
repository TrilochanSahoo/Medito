import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../theme/provider';
import { DetailActionBar } from './DetailActionBar';

export function DetailScreenFallback({ onBack, children }: { onBack: () => void; children: ReactNode }) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.background }}>
      <View style={{ flex: 1, justifyContent: 'center' }}>{children}</View>
      <DetailActionBar onBack={onBack} />
    </View>
  );
}
