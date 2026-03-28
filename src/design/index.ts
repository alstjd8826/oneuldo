/**
 * 디자인 시스템 통합 export
 *
 * 사용법:
 *   import { Colors, HabitColors, UIIcons, Spacing } from '@/design';
 */

export { Colors, LightTheme, DarkTheme, HabitColors, palette } from './colors';
export type { ThemeColors } from './colors';
export { HabitIcons, HabitIconCategories, UniqueHabitIcons, UIIcons, HealthIcons } from './icons';
export { Spacing, Radius, FontSize, FontWeight, Shadow } from './spacing';
export { ThemeProvider, useTheme, useThemeStore } from './ThemeContext';
