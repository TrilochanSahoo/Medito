import { MD3LightTheme } from 'react-native-paper';
import { lightColors } from './tokens';

export const paperLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: lightColors.primary,
    onPrimary: lightColors.onPrimary,
    primaryContainer: lightColors.surfaceSoft,
    onPrimaryContainer: lightColors.text,
    secondary: lightColors.primaryDark,
    onSecondary: lightColors.onPrimary,
    secondaryContainer: lightColors.surfaceSoft,
    onSecondaryContainer: lightColors.text,
    background: lightColors.background,
    onBackground: lightColors.text,
    surface: lightColors.surface,
    onSurface: lightColors.text,
    onSurfaceVariant: lightColors.textSecondary,
    surfaceVariant: lightColors.surfaceSoft,
    outline: lightColors.border,
    outlineVariant: lightColors.border,
    error: lightColors.error,
    onError: lightColors.onPrimary,
  },
};
