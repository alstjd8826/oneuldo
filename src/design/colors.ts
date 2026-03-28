/**
 * 컬러 시스템
 * - Semantic: 의미 기반 (primary, success 등)
 * - Palette: 습관 커스텀용 컬러 팔레트
 * - Theme: 라이트/다크 모드
 */

// ─── 기본 팔레트 ───
const palette = {
  purple: { 50: '#F0EEFF', 100: '#D9D5FF', 300: '#A5A0FF', 500: '#6C63FF', 700: '#4A42DB', 900: '#2D2899' },
  red:    { 50: '#FEF2F2', 100: '#FEE2E2', 300: '#FCA5A5', 500: '#EF4444', 700: '#B91C1C', 900: '#7F1D1D' },
  amber:  { 50: '#FFFBEB', 100: '#FEF3C7', 300: '#FCD34D', 500: '#F59E0B', 700: '#B45309', 900: '#78350F' },
  green:  { 50: '#ECFDF5', 100: '#D1FAE5', 300: '#6EE7B7', 500: '#10B981', 700: '#047857', 900: '#064E3B' },
  blue:   { 50: '#EFF6FF', 100: '#DBEAFE', 300: '#93C5FD', 500: '#3B82F6', 700: '#1D4ED8', 900: '#1E3A8A' },
  pink:   { 50: '#FDF2F8', 100: '#FCE7F3', 300: '#F9A8D4', 500: '#EC4899', 700: '#BE185D', 900: '#831843' },
  violet: { 50: '#F5F3FF', 100: '#EDE9FE', 300: '#C4B5FD', 500: '#8B5CF6', 700: '#6D28D9', 900: '#4C1D95' },
  teal:   { 50: '#F0FDFA', 100: '#CCFBF1', 300: '#5EEAD4', 500: '#14B8A6', 700: '#0F766E', 900: '#134E4A' },
  gray:   { 50: '#F9FAFB', 100: '#F3F4F6', 200: '#E5E7EB', 300: '#D1D5DB', 400: '#9CA3AF', 500: '#6B7280', 700: '#374151', 900: '#111827' },
} as const;

// ─── 라이트 테마 ───
export const LightTheme = {
  primary: palette.purple[500],
  primaryLight: palette.purple[300],
  primaryBg: palette.purple[50],

  success: palette.green[500],
  successLight: palette.green[100],

  danger: palette.red[500],
  dangerLight: palette.red[100],

  warning: palette.amber[500],
  warningLight: palette.amber[100],

  streak: palette.amber[500],

  background: palette.gray[50],
  surface: '#FFFFFF',
  card: '#FFFFFF',

  text: '#1A1A2E',
  textSecondary: palette.gray[500],
  textTertiary: palette.gray[400],

  border: palette.gray[200],
  divider: palette.gray[100],

  shadow: '#000000',
} as const;

// ─── 다크 테마 ───
export const DarkTheme = {
  primary: palette.purple[300],
  primaryLight: palette.purple[500],
  primaryBg: palette.purple[900],

  success: palette.green[300],
  successLight: palette.green[900],

  danger: palette.red[300],
  dangerLight: palette.red[900],

  warning: palette.amber[300],
  warningLight: palette.amber[900],

  streak: palette.amber[300],

  background: '#0F0F1A',
  surface: '#1A1A2E',
  card: '#1E1E36',

  text: '#F0F0F5',
  textSecondary: palette.gray[400],
  textTertiary: palette.gray[500],

  border: '#2D2D44',
  divider: '#1E1E36',

  shadow: '#000000',
} as const;

export type ThemeColors = typeof LightTheme;

// ─── 하위 호환: 기존 Colors export ───
export const Colors = LightTheme;

// ─── 습관 컬러 팔레트 ───
export const HabitColors = [
  { name: 'purple', value: palette.purple[500], light: palette.purple[100] },
  { name: 'red',    value: palette.red[500],    light: palette.red[100] },
  { name: 'amber',  value: palette.amber[500],  light: palette.amber[100] },
  { name: 'green',  value: palette.green[500],  light: palette.green[100] },
  { name: 'blue',   value: palette.blue[500],   light: palette.blue[100] },
  { name: 'pink',   value: palette.pink[500],   light: palette.pink[100] },
  { name: 'violet', value: palette.violet[500], light: palette.violet[100] },
  { name: 'teal',   value: palette.teal[500],   light: palette.teal[100] },
] as const;

export { palette };
