import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { LocalProfileRepository } from '../../../repositories/local/LocalProfileRepository';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';

const profiles = new LocalProfileRepository();

export function EditProfileScreen() {
  const { colors } = useAppTheme();
  const route = useRoute<RouteProp<RootStackParamList, 'EditProfile'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void profiles.getProfiles().then((items) => {
      const profile = items.find((item) => item.profileId === route.params.profileId);
      if (!profile) throw new Error('This profile is no longer available.');
      if (active) setDisplayName(profile.displayName);
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : 'The profile could not be loaded.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [route.params.profileId]);

  const save = async () => {
    setError(null);
    setSaving(true);
    try {
      await profiles.updateDisplayName(route.params.profileId, displayName);
      navigation.goBack();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The profile could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingView label="Loading profile" />;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ padding: spacing.lg }}>
        <Text style={[typography.title, { color: colors.text }]}>Edit display name</Text>
        <TextInput
          value={displayName}
          onChangeText={setDisplayName}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={() => void save()}
          accessibilityLabel="Display name"
          placeholder="Display name"
          placeholderTextColor={colors.textSecondary}
          style={{ minHeight: 54, marginTop: spacing.lg, paddingHorizontal: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, color: colors.text, fontSize: 16 }}
        />
        {error ? <Text accessibilityRole="alert" style={[typography.caption, { color: colors.error, marginTop: spacing.sm }]}>{error}</Text> : null}
        <Pressable onPress={() => void save()} disabled={saving} accessibilityRole="button" accessibilityLabel="Save display name" style={{ minHeight: 52, marginTop: spacing.lg, alignItems: 'center', justifyContent: 'center', borderRadius: radius.round, backgroundColor: colors.primary, opacity: saving ? 0.6 : 1 }}>
          <Text style={[typography.label, { color: colors.onPrimary }]}>{saving ? 'Saving…' : 'Save'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
