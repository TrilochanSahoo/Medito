import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import { LocalPreferenceRepository } from '../repositories/local/LocalPreferenceRepository';
import type { ThemeMode } from '../types/persistence';
import { useAppSelector } from '../store/hooks';
import { darkColors, lightColors, type ThemeColors } from './tokens';
import { paperLightTheme } from './light';
import { paperDarkTheme } from './dark';
import { resolveThemeMode, type ResolvedThemeMode } from './mode';

type AppThemeContextValue = {
  themeMode: ThemeMode;
  resolvedMode: ResolvedThemeMode;
  colors: ThemeColors;
  isThemeReady: boolean;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
};

const ThemeContext = createContext<AppThemeContextValue | null>(null);
const preferences = new LocalPreferenceRepository();

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemColorScheme = useColorScheme();
  const ownerId = useAppSelector((state) => state.session.ownerId);
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const [loadedForOwner, setLoadedForOwner] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!ownerId) return () => { active = false; };
    void preferences.getProfilePreferences(ownerId).then((value) => {
      if (!active) return;
      setThemeMode(value.themeMode);
      setLoadedForOwner(ownerId);
    }).catch(() => {
      if (active) setLoadedForOwner(null);
    });
    return () => {
      active = false;
    };
  }, [ownerId]);

  const isThemeReady = ownerId === null || loadedForOwner === ownerId;
  const effectiveMode = ownerId === null ? 'light' : themeMode;
  const resolvedMode = resolveThemeMode(effectiveMode, systemColorScheme);
  const colors = resolvedMode === 'dark' ? darkColors : lightColors;
  const theme = resolvedMode === 'dark' ? paperDarkTheme : paperLightTheme;

  const updateThemeMode = useCallback(async (mode: ThemeMode) => {
    if (!ownerId) throw new Error('Choose a guest session or local profile before changing preferences.');
    const updated = await preferences.updateProfilePreferences(ownerId, { themeMode: mode });
    setThemeMode(updated.themeMode);
  }, [ownerId]);

  const value = useMemo(
    () => ({ themeMode, resolvedMode, colors, isThemeReady, setThemeMode: updateThemeMode }),
    [themeMode, resolvedMode, colors, isThemeReady, updateThemeMode],
  );

  return (
    <ThemeContext.Provider value={value}>
      <PaperProvider theme={theme}>
        <StatusBar style={resolvedMode === 'dark' ? 'light' : 'dark'} />
        {children}
      </PaperProvider>
    </ThemeContext.Provider>
  );
}

export function useAppTheme(): AppThemeContextValue {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useAppTheme must be used within ThemeProvider');
  return theme;
}
