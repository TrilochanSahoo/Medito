import { Pressable, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';

export function CompletionScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Completion'>>();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, padding: spacing.lg }}>
      <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.onPrimary, fontSize: 36 }}>✓</Text>
      </View>
      <Text style={[typography.title, { color: colors.text, marginTop: spacing.lg, textAlign: 'center' }]}>Meditation complete</Text>
      <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm, textAlign: 'center' }]}>
        You completed {Math.ceil(route.params.durationSeconds / 60)} minutes of practice.
      </Text>
      <Pressable
        onPress={() => navigation.navigate('Progress')}
        accessibilityRole="button"
        style={{ marginTop: spacing.xl, backgroundColor: colors.primary, borderRadius: radius.round, paddingHorizontal: spacing.xl, paddingVertical: 14 }}
      >
        <Text style={[typography.label, { color: colors.onPrimary }]}>View progress</Text>
      </Pressable>
    </View>
  );
}
