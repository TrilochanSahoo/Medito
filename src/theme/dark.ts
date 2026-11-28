import { MD3DarkTheme } from 'react-native-paper';
import { darkColors } from './tokens';

export const paperDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: darkColors.primary,
    onPrimary: darkColors.onPrimary,
    primaryContainer: darkColors.surfaceSoft,
    onPrimaryContainer: darkColors.text,
    secondary: darkColors.primaryDark,
    onSecondary: darkColors.onPrimary,
    secondaryContainer: darkColors.surfaceSoft,
    onSecondaryContainer: darkColors.text,
    background: darkColors.background,
    onBackground: darkColors.text,
    surface: darkColors.surface,
    onSurface: darkColors.text,
    onSurfaceVariant: darkColors.textSecondary,
    surfaceVariant: darkColors.surfaceSoft,
    outline: darkColors.border,
    outlineVariant: darkColors.border,
    error: darkColors.error,
    onError: darkColors.onPrimary,
  },
};
