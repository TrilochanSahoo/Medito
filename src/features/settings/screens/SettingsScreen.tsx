import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import type { ThemeMode } from '../../../types/persistence';
import { useAppTheme } from '../../../theme/provider';
import { spacing, typography } from '../../../theme/tokens';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import { LocalProfileRepository } from '../../../repositories/local/LocalProfileRepository';
import { useAppSelector } from '../../../store/hooks';
import { ProfileActionRow } from '../../profile/components/ProfileActionRow';
import { UserRound } from 'lucide-react-native';

const themeOptions: { mode: ThemeMode; label: string }[] = [
  { mode: 'light', label: 'Light' },
  { mode: 'dark', label: 'Dark' },
  { mode: 'system', label: 'System' },
];
const profiles = new LocalProfileRepository();

export function SettingsScreen() {
  const { colors, themeMode, isThemeReady, setThemeMode } = useAppTheme();
  const ownerId = useAppSelector((state) => state.session.ownerId);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [savingTheme, setSavingTheme] = useState(false);
  const rows = [
    ['Daily reminder', 'Off'],
    ['Audio preferences', 'Default'],
    ['App information', 'Meditation POC'],
  ];

  useFocusEffect(useCallback(() => {
    let active = true;
    if (!ownerId || ownerId === 'guest') {
      setDisplayName(null);
      return () => { active = false; };
    }
    void profiles.getProfiles().then((items) => {
      if (active) setDisplayName(items.find((item) => item.profileId === ownerId)?.displayName ?? null);
    }).catch(() => {
      if (active) setDisplayName(null);
    });
    return () => { active = false; };
  }, [ownerId]));

  const selectTheme = async (mode: ThemeMode) => {
    if (!isThemeReady || savingTheme || mode === themeMode) return;
    setSavingTheme(true);
    try {
      await setThemeMode(mode);
    } catch {
      Alert.alert('Theme not saved', 'Your theme preference could not be saved. Please try again.');
    } finally {
      setSavingTheme(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={[typography.title, { color: colors.text, marginBottom: spacing.lg }]}>Settings</Text>
      <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm, marginBottom: spacing.md }]}>Account</Text>
      <ProfileActionRow
        icon={UserRound}
        title={displayName ?? (ownerId === 'guest' ? 'Guest mode' : 'Local profile')}
        subtitle={ownerId === 'guest' ? 'Your data stays on this device' : 'Manage your local profile'}
        onPress={() => navigation.navigate('ProfileSettings')}
      />
      <Text style={[typography.heading, { color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md }]}>Customisation</Text>
      <View style={{ padding: spacing.md, borderRadius: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
        <Text style={[typography.label, { color: colors.text, marginBottom: spacing.md }]}>Theme</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          {themeOptions.map(({ mode, label }) => {
            const selected = mode === themeMode;
            return (
              <Pressable
                key={mode}
                accessibilityRole="radio"
                accessibilityLabel={`${label} theme`}
                accessibilityState={{ checked: selected, disabled: !isThemeReady || savingTheme }}
                disabled={!isThemeReady || savingTheme}
                onPress={() => void selectTheme(mode)}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: spacing.sm,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.primary : colors.surface,
                  opacity: isThemeReady && !savingTheme ? 1 : 0.6,
                }}
              >
                <Text style={[typography.label, { color: selected ? colors.onPrimary : colors.textSecondary }]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <Text style={[typography.heading, { color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md }]}>App</Text>
      <View style={{ paddingHorizontal: spacing.md, borderRadius: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
        {rows.map(([title, value], index) => (
          <View key={title} style={{ minHeight: 68, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: index === rows.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
            <Text style={[typography.label, { color: colors.text }]}>{title}</Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>{value}</Text>
          </View>
        ))}
      </View>
      <View style={{ marginTop: spacing.xxl, alignItems: 'center' }}>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>{ownerId === 'guest' ? 'Guest mode · no account required' : 'Local profile · stored on this device'}</Text>
      </View>
    </ScrollView>
  );
}
