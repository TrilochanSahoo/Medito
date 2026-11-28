import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, UserRound } from 'lucide-react-native';
import type { RootStackParamList } from '../../../navigation/types';
import { LocalProfileRepository } from '../../../repositories/local/LocalProfileRepository';
import { LocalSessionRepository } from '../../../repositories/local/LocalSessionRepository';
import { audioPlaybackService } from '../../../services/audio/AudioPlaybackService';
import type { LocalProfile } from '../../../types/persistence';
import { useAppDispatch } from '../../../store/hooks';
import { setActiveOwner } from '../store/sessionSlice';
import { ProfileActionRow } from '../components/ProfileActionRow';
import { LoadingView } from '../../../components/feedback/LoadingView';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography } from '../../../theme/tokens';

const profiles = new LocalProfileRepository();
const sessions = new LocalSessionRepository();

export function ProfileEntryScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const [items, setItems] = useState<LocalProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await profiles.getProfiles());
    } catch {
      setError('Profiles could not be loaded. Check your device storage and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void loadProfiles(); }, [loadProfiles]));

  const enterGuest = async () => {
    setBusy(true);
    setError(null);
    try {
      await audioPlaybackService.stopForOwnerChange(null);
      await sessions.continueAsGuest();
      dispatch(setActiveOwner('guest'));
    } catch {
      setError('Guest mode could not be opened. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const enterProfile = async (profileId: string) => {
    setBusy(true);
    setError(null);
    try {
      await audioPlaybackService.stopForOwnerChange(null);
      await sessions.selectProfile(profileId);
      dispatch(setActiveOwner(profileId));
    } catch {
      await loadProfiles();
      setError('This profile could not be opened. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingView label="Loading local profiles" />;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg, paddingTop: insets.top + spacing.xl, paddingBottom: Math.max(insets.bottom, spacing.lg) }} keyboardShouldPersistTaps="handled">
      <Text style={[typography.title, { color: colors.text, fontSize: 34, lineHeight: 42 }]}>Welcome</Text>
      <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.xl }]}>
        Choose a profile stored on this device, or continue as a guest. No account or password is needed.
      </Text>

      {error ? (
        <View accessibilityRole="alert" style={{ marginBottom: spacing.md, padding: spacing.md, borderRadius: 12, backgroundColor: colors.surfaceSoft }}>
          <Text style={[typography.label, { color: colors.error }]}>{error}</Text>
          <Pressable onPress={() => void loadProfiles()} accessibilityRole="button" accessibilityLabel="Try loading profiles again" style={{ marginTop: spacing.sm, minHeight: 40, justifyContent: 'center' }}>
            <Text style={[typography.label, { color: colors.primary }]}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.md }]}>Choose how to continue</Text>
      {items.length > 0 ? (
        <View style={{ gap: spacing.sm, marginBottom: spacing.md }}>
          {items.map((profile) => (
            <ProfileActionRow
              key={profile.profileId}
              icon={UserRound}
              title={profile.displayName}
              subtitle="Local profile"
              onPress={() => void enterProfile(profile.profileId)}
              disabled={busy}
            />
          ))}
        </View>
      ) : (
        <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.md }]}>No local profiles yet.</Text>
      )}

      <ProfileActionRow
        icon={Plus}
        title="Create local profile"
        subtitle="Save your preferences on this device"
        onPress={() => navigation.navigate('CreateProfile')}
        disabled={busy}
      />
      <View style={{ height: spacing.sm }} />
      <ProfileActionRow
        icon={UserRound}
        title="Continue as guest"
        subtitle="Use the app without creating a profile"
        onPress={() => void enterGuest()}
        disabled={busy}
      />
    </ScrollView>
  );
}
