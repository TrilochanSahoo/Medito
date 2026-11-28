import type { ColorSchemeName } from 'react-native';
import type { ThemeMode } from '../types/persistence';

export type ResolvedThemeMode = Exclude<ThemeMode, 'system'>;

export function resolveThemeMode(mode: ThemeMode, systemColorScheme: ColorSchemeName | null): ResolvedThemeMode {
  if (mode === 'system') return systemColorScheme === 'dark' ? 'dark' : 'light';
  return mode;
}
