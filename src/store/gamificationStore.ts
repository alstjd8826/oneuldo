import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  UserStats,
  calculateXPForCheck,
  getLevelForXP,
  BADGES,
} from '../constants/gamification';

interface GamificationState {
  xp: number;
  stats: UserStats;
  unlockedBadges: string[];
  rewardedToday: string[]; // 오늘 이미 XP 지급한 habitId 목록
  newBadge: string | null;
  addXP: (amount: number) => void;
  onHabitComplete: (habitId: string, isAllDone: boolean, currentStreak: number) => void;
  updateStats: (stats: Partial<UserStats>) => void;
  checkBadges: () => void;
  clearNewBadge: () => void;
}

export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
      xp: 0,
      stats: {
        totalCompleted: 0,
        longestStreak: 0,
        currentStreak: 0,
        totalDays: 0,
        perfectDays: 0,
      },
      unlockedBadges: [],
      rewardedToday: [],
      newBadge: null,

      addXP: (amount) => {
        set((state) => ({ xp: state.xp + amount }));
      },

      onHabitComplete: (habitId, isAllDone, currentStreak) => {
        const today = new Date().toISOString().split('T')[0];
        const rewardKey = `${habitId}_${today}`;

        // 오늘 이미 XP를 받은 습관이면 무시
        if (get().rewardedToday.includes(rewardKey)) return;

        const xpGained = calculateXPForCheck(isAllDone, currentStreak);

        set((state) => ({
          xp: state.xp + xpGained,
          rewardedToday: [...state.rewardedToday, rewardKey],
          stats: {
            ...state.stats,
            totalCompleted: state.stats.totalCompleted + 1,
            currentStreak: currentStreak,
            longestStreak: Math.max(state.stats.longestStreak, currentStreak),
            perfectDays: isAllDone ? state.stats.perfectDays + 1 : state.stats.perfectDays,
          },
        }));

        get().checkBadges();
      },

      updateStats: (newStats) => {
        set((state) => ({
          stats: { ...state.stats, ...newStats },
        }));
      },

      checkBadges: () => {
        const { stats, unlockedBadges } = get();
        for (const badge of BADGES) {
          if (!unlockedBadges.includes(badge.id) && badge.condition(stats)) {
            set((state) => ({
              unlockedBadges: [...state.unlockedBadges, badge.id],
              newBadge: badge.id,
              xp: state.xp + 50, // 뱃지 획득 보너스 XP
            }));
            return; // 한 번에 하나씩 표시
          }
        }
      },

      clearNewBadge: () => {
        set({ newBadge: null });
      },
    }),
    {
      name: 'gamification-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        xp: state.xp,
        stats: state.stats,
        unlockedBadges: state.unlockedBadges,
        rewardedToday: state.rewardedToday,
      }),
    }
  )
);
