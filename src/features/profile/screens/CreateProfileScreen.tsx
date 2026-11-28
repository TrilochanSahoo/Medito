import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { LocalProfileRepository } from '../../../repositories/local/LocalProfileRepository';
import { LocalSessionRepository } from '../../../repositories/local/LocalSessionRepository';
import { audioPlaybackService } from '../../../services/audio/AudioPlaybackService';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { setActiveOwner } from '../store/sessionSlice';
import { useAppTheme } from '../../../theme/provider';
import { radius, spacing, typography } from '../../../theme/tokens';

const profiles = new LocalProfileRepository();
const sessions = new LocalSessionRepository();

export function CreateProfileScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const currentOwnerId = useAppSelector((state) => state.session.ownerId);
  const [displayName, setDisplayName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async () => {
    if (saving) return;
    Keyboard.dismiss();
    setError(null);
    setSaving(true);
    try {
      await audioPlaybackService.stopForOwnerChange(currentOwnerId);
      const profile = await profiles.create(displayName);
      await sessions.selectProfile(profile.profileId);
      dispatch(setActiveOwner(profile.profileId));
      if (currentOwnerId !== null) navigation.goBack();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The profile could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView keyboardShouldPersistTaps="always" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: Math.max(insets.bottom, spacing.lg) }}>
        <Text style={[typography.title, { color: colors.text }]}>Create a local profile</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.xl }]}>
          Your profile stays on this device. It does not use a password or online account.
        </Text>
        <Text style={[typography.label, { color: colors.text, marginBottom: spacing.xs }]}>Display name</Text>
        <TextInput
          value={displayName}
          onChangeText={setDisplayName}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={() => void create()}
          accessibilityLabel="Display name"
          placeholder="What should we call you?"
          placeholderTextColor={colors.textSecondary}
          style={{ minHeight: 54, paddingHorizontal: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, color: colors.text, fontSize: 16 }}
        />
        {error ? <Text accessibilityRole="alert" style={[typography.caption, { color: colors.error, marginTop: spacing.sm }]}>{error}</Text> : null}
        <Pressable
          onPress={() => void create()}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Create profile and continue"
          style={{ minHeight: 52, marginTop: spacing.lg, alignItems: 'center', justifyContent: 'center', borderRadius: radius.round, backgroundColor: colors.primary, opacity: saving ? 0.6 : 1 }}
        >
          <Text style={[typography.label, { color: colors.onPrimary }]}>{saving ? 'Saving...' : 'Create profile'}</Text>
        </Pressable>
        <Pressable onPress={() => { Keyboard.dismiss(); navigation.goBack(); }} accessibilityRole="button" style={{ minHeight: 48, marginTop: spacing.sm, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
