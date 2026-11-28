import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LogOut, Pencil, UserPlus, UserRound } from 'lucide-react-native';
import type { RootStackParamList } from '../../../navigation/types';
import { LocalProfileRepository } from '../../../repositories/local/LocalProfileRepository';
import { LocalSessionRepository } from '../../../repositories/local/LocalSessionRepository';
import { audioPlaybackService } from '../../../services/audio/AudioPlaybackService';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { setActiveOwner } from '../store/sessionSlice';
import { ProfileActionRow } from '../components/ProfileActionRow';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography } from '../../../theme/tokens';

const profiles = new LocalProfileRepository();
const sessions = new LocalSessionRepository();

export function ProfileSettingsScreen() {
  const { colors } = useAppTheme();
  const ownerId = useAppSelector((state) => state.session.ownerId);
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      if (!ownerId || ownerId === 'guest') {
        setDisplayName(null);
      } else {
        const items = await profiles.getProfiles();
        const profile = items.find((item) => item.profileId === ownerId);
        if (!profile) throw new Error('This profile is no longer available.');
        setDisplayName(profile.displayName);
      }
    } catch {
      setError('Profile details could not be loaded. Try again.');
    } finally {
      setLoading(false);
    }
  }, [ownerId]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const requestLogout = () => {
    Alert.alert(
      'Return to profile selection?',
      'Your profile and practice data will remain on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Continue', style: 'destructive', onPress: () => void logout() },
      ],
    );
  };

  const logout = async () => {
    setBusy(true);
    setError(null);
    try {
      await audioPlaybackService.stopForOwnerChange(ownerId);
      await sessions.logout();
      dispatch(setActiveOwner(null));
    } catch {
      setError('You could not be signed out. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={[typography.title, { color: colors.text, marginBottom: spacing.xl }]}>Profile</Text>
      {loading ? <Text style={[typography.caption, { color: colors.textSecondary }]}>Loading profile…</Text> : null}
      {!loading ? (
        <ProfileActionRow
          icon={UserRound}
          title={displayName ?? 'Guest mode'}
          subtitle={displayName ? 'Local profile on this device' : 'Your activity is saved in guest mode'}
          onPress={() => undefined}
          disabled
        />
      ) : null}

      {error ? (
        <View accessibilityRole="alert" style={{ marginTop: spacing.md }}>
          <Text style={[typography.caption, { color: colors.error }]}>{error}</Text>
          <Pressable onPress={() => void load()} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={[typography.label, { color: colors.primary }]}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {!loading && ownerId !== 'guest' && ownerId ? (
        <View style={{ marginTop: spacing.sm }}>
          <ProfileActionRow
            icon={Pencil}
            title="Edit display name"
            subtitle="Update the name shown on this device"
            onPress={() => navigation.navigate('EditProfile', { profileId: ownerId })}
            disabled={busy}
          />
        </View>
      ) : null}

      {!loading && ownerId === 'guest' ? (
        <View style={{ marginTop: spacing.sm }}>
          <ProfileActionRow
            icon={UserPlus}
            title="Create local profile"
            subtitle="Start a separate profile on this device"
            onPress={() => navigation.navigate('CreateProfile')}
            disabled={busy}
          />
        </View>
      ) : null}

      <View style={{ marginTop: spacing.sm }}>
        <ProfileActionRow
          icon={LogOut}
          title="Log out"
          subtitle="Return to profile selection"
          onPress={requestLogout}
          disabled={busy || loading || !ownerId}
        />
      </View>
    </ScrollView>
  );
}
