export const lightColors = {
  background: '#F7F8F5',
  surface: '#FFFFFF',
  surfaceSoft: '#EEF3EF',
  primary: '#2F735A',
  primaryDark: '#245846',
  onPrimary: '#FFFFFF',
  accent: '#D8A66A',
  text: '#1D2A24',
  textSecondary: '#65716B',
  border: '#DCE3DE',
  error: '#A83B3B',
  success: '#3D8066',
  overlay: 'rgba(17, 31, 25, 0.48)',
};

export const darkColors: typeof lightColors = {
  background: '#1B1B1B',
  surface: '#252525',
  surfaceSoft: '#2B2B2B',
  primary: '#FFFFFF',
  primaryDark: '#E5E5E5',
  onPrimary: '#1B1B1B',
  accent: '#F2C98D',
  text: '#FFFFFF',
  textSecondary: '#A7A7A7',
  border: '#3B3B3B',
  error: '#F2A5A5',
  success: '#8BCDAA',
  overlay: 'rgba(0, 0, 0, 0.64)',
};

export type ThemeColors = typeof lightColors;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 8, md: 12, lg: 16, xl: 20, round: 999 };
export const typography = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  heading: { fontSize: 22, lineHeight: 28, fontWeight: '600' as const },
  body: { fontSize: 17, lineHeight: 25, fontWeight: '400' as const },
  label: { fontSize: 16, lineHeight: 22, fontWeight: '500' as const },
  caption: { fontSize: 14, lineHeight: 19, fontWeight: '400' as const },
};
