export interface Level {
  level: number;
  name: string;
  icon: string;
  requiredXP: number;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  condition: (stats: UserStats) => boolean;
}

export interface UserStats {
  totalCompleted: number;
  longestStreak: number;
  currentStreak: number;
  totalDays: number;
  perfectDays: number; // 100% 달성한 날
}

export const LEVELS: Level[] = [
  { level: 1, name: '새싹', icon: '🌱', requiredXP: 0 },
  { level: 2, name: '잎새', icon: '🌿', requiredXP: 30 },
  { level: 3, name: '풀잎', icon: '☘️', requiredXP: 80 },
  { level: 5, name: '묘목', icon: '🌾', requiredXP: 200 },
  { level: 7, name: '작은 나무', icon: '🪴', requiredXP: 400 },
  { level: 10, name: '나무', icon: '🌳', requiredXP: 700 },
  { level: 15, name: '꽃나무', icon: '🌸', requiredXP: 1200 },
  { level: 20, name: '열매나무', icon: '🍎', requiredXP: 2000 },
  { level: 25, name: '큰 나무', icon: '🏔️', requiredXP: 3000 },
  { level: 30, name: '숲', icon: '🌲', requiredXP: 4500 },
  { level: 40, name: '정원', icon: '🏡', requiredXP: 7000 },
  { level: 50, name: '전설의 숲', icon: '👑', requiredXP: 10000 },
];

// XP 규칙: 습관 1개 체크 = 10XP, 하루 100% 달성 = 보너스 20XP, 스트릭 보너스
export function calculateXPForCheck(isAllDone: boolean, currentStreak: number): number {
  let xp = 10;
  if (isAllDone) xp += 20;
  if (currentStreak >= 7) xp += 5;
  if (currentStreak >= 30) xp += 10;
  return xp;
}

export function getLevelForXP(xp: number): Level {
  let current = LEVELS[0];
  for (const level of LEVELS) {
    if (xp >= level.requiredXP) {
      current = level;
    } else {
      break;
    }
  }
  return current;
}

export function getNextLevel(xp: number): Level | null {
  for (const level of LEVELS) {
    if (xp < level.requiredXP) {
      return level;
    }
  }
  return null;
}

export function getXPProgress(xp: number): number {
  const current = getLevelForXP(xp);
  const next = getNextLevel(xp);
  if (!next) return 1;
  const range = next.requiredXP - current.requiredXP;
  const progress = xp - current.requiredXP;
  return range > 0 ? progress / range : 1;
}

export const BADGES: Badge[] = [
  {
    id: 'first_check',
    name: '첫 걸음',
    icon: '👣',
    description: '첫 번째 습관을 완료했어요',
    condition: (s) => s.totalCompleted >= 1,
  },
  {
    id: 'streak_3',
    name: '3일 연속',
    icon: '🔥',
    description: '3일 연속 달성!',
    condition: (s) => s.longestStreak >= 3,
  },
  {
    id: 'streak_7',
    name: '일주일 전사',
    icon: '⚔️',
    description: '7일 연속 달성!',
    condition: (s) => s.longestStreak >= 7,
  },
  {
    id: 'streak_14',
    name: '2주 챔피언',
    icon: '🏅',
    description: '14일 연속 달성!',
    condition: (s) => s.longestStreak >= 14,
  },
  {
    id: 'streak_30',
    name: '한 달의 기적',
    icon: '🏆',
    description: '30일 연속 달성!',
    condition: (s) => s.longestStreak >= 30,
  },
  {
    id: 'streak_100',
    name: '전설',
    icon: '👑',
    description: '100일 연속 달성!',
    condition: (s) => s.longestStreak >= 100,
  },
  {
    id: 'perfect_7',
    name: '완벽한 일주일',
    icon: '💎',
    description: '7일 동안 모든 습관 100% 달성',
    condition: (s) => s.perfectDays >= 7,
  },
  {
    id: 'perfect_30',
    name: '완벽한 한 달',
    icon: '🌟',
    description: '30일 동안 모든 습관 100% 달성',
    condition: (s) => s.perfectDays >= 30,
  },
  {
    id: 'total_50',
    name: '50번 달성',
    icon: '🎯',
    description: '총 50개의 습관을 완료했어요',
    condition: (s) => s.totalCompleted >= 50,
  },
  {
    id: 'total_100',
    name: '백 번의 노력',
    icon: '💯',
    description: '총 100개의 습관을 완료했어요',
    condition: (s) => s.totalCompleted >= 100,
  },
  {
    id: 'total_500',
    name: '습관의 달인',
    icon: '🧙',
    description: '총 500개의 습관을 완료했어요',
    condition: (s) => s.totalCompleted >= 500,
  },
  {
    id: 'total_1000',
    name: '그랜드마스터',
    icon: '🐉',
    description: '총 1000개의 습관을 완료했어요',
    condition: (s) => s.totalCompleted >= 1000,
  },
];
