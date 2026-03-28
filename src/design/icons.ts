/**
 * 아이콘 시스템
 * - HabitIcons: 습관 등록 시 선택 가능한 아이콘
 * - UIIcons: 앱 UI에서 사용하는 아이콘
 * - TabIcons: 탭바 아이콘
 * - BadgeIcons: 뱃지 전용 아이콘 (gamification.ts 에서 관리)
 *
 * 카테고리별로 분류해서 확장성 확보
 */

// ─── 습관 아이콘 (카테고리별) ───
export const HabitIconCategories = [
  {
    category: '운동',
    icons: ['💪', '🏃', '🚶', '🧘', '🏋️', '🚴', '🏊', '⚽'],
  },
  {
    category: '건강',
    icons: ['💧', '🥗', '😴', '💊', '🧴', '🦷', '🍎', '🥤'],
  },
  {
    category: '공부',
    icons: ['📚', '✍️', '💻', '🎓', '📝', '🧠', '🔬', '📖'],
  },
  {
    category: '생활',
    icons: ['🧹', '🌅', '🛏️', '👔', '🧺', '🍳', '📱', '🪥'],
  },
  {
    category: '마음',
    icons: ['🕯️', '📓', '🎵', '🎨', '🌿', '☕', '🙏', '😊'],
  },
  {
    category: '재정',
    icons: ['💰', '📊', '🏦', '💳', '🧾', '📈', '🎯', '🏠'],
  },
] as const;

// 전체 아이콘 플랫 배열 (습관 추가 시 사용)
export const HabitIcons = HabitIconCategories.flatMap((c) => c.icons);

// 중복 제거
export const UniqueHabitIcons = [...new Set(HabitIcons)];

// ─── UI 아이콘 ───
export const UIIcons = {
  // 네비게이션
  back: '←',
  close: '✕',
  add: '+',

  // 탭바
  home: '🏠',
  stats: '📊',
  settings: '⚙️',

  // 상태
  check: '✓',
  streak: '🔥',
  lock: '🔒',

  // 기능
  notification: '🔔',
  export: '📤',
  delete: '🗑️',
  info: '📱',
  health_apple: '🍎',
  health_android: '💚',
  time: '🕐',

  // 빈 상태
  empty: '📝',
  celebrate: '🎉',
  confetti: '🎉',
} as const;

// ─── 건강 연동 아이콘 ───
export const HealthIcons = {
  steps: '🚶',
  sleep: '😴',
  exercise_minutes: '🏃',
  water: '💧',
} as const;
