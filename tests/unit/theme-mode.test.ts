import { resolveThemeMode } from '../../src/theme/mode';

describe('theme mode resolution', () => {
  it('uses the selected light or dark mode regardless of system appearance', () => {
    expect(resolveThemeMode('light', 'dark')).toBe('light');
    expect(resolveThemeMode('dark', 'light')).toBe('dark');
  });

  it('uses the system appearance when system mode is selected', () => {
    expect(resolveThemeMode('system', 'dark')).toBe('dark');
    expect(resolveThemeMode('system', 'light')).toBe('light');
    expect(resolveThemeMode('system', null)).toBe('light');
  });
});
