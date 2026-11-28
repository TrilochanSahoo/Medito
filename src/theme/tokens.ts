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
  background: '#111A15',
  surface: '#1B2620',
  surfaceSoft: '#24342B',
  primary: '#A7D9BC',
  primaryDark: '#8BC5A1',
  onPrimary: '#183126',
  accent: '#F2C98D',
  text: '#E8EFEA',
  textSecondary: '#AAB8AF',
  border: '#394A40',
  error: '#F2A5A5',
  success: '#8BCDAA',
  overlay: 'rgba(0, 0, 0, 0.64)',
};

export type ThemeColors = typeof lightColors;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 8, md: 14, lg: 20, xl: 28, round: 999 };
export const typography = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  heading: { fontSize: 21, lineHeight: 27, fontWeight: '700' as const },
  body: { fontSize: 16, lineHeight: 23, fontWeight: '400' as const },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const },
};
