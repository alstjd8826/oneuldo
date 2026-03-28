import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { Habit, HabitLog } from '../types/habit';

function updateWidget() {
  if (Platform.OS === 'android') {
    requestWidgetUpdate({ widgetName: 'HabitWidget' }).catch(() => {});
  }
}

interface HabitState {
  habits: Habit[];
  logs: HabitLog[];
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt'>) => string;
  updateHabit: (id: string, updates: Partial<Omit<Habit, 'id' | 'createdAt'>>) => void;
  deleteHabit: (id: string) => void;
  toggleLog: (habitId: string, date: string) => void;
  isCompleted: (habitId: string, date: string) => boolean;
  getStreak: (habitId: string) => number;
  getTodayHabits: () => Habit[];
  getDayCompletionRate: (date: string) => number;
}

const getToday = () => {
  const d = new Date();
  return d.toISOString().split('T')[0];
};

const getPrevDate = (dateStr: string) => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

export const useHabitStore = create<HabitState>()(
  persist(
    (set, get) => ({
      habits: [],
      logs: [],

      addHabit: (habit) => {
        const newHabit: Habit = {
          ...habit,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ habits: [...state.habits, newHabit] }));
        updateWidget();
        return newHabit.id;
      },

      updateHabit: (id, updates) => {
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id ? { ...h, ...updates } : h
          ),
        }));
      },

      deleteHabit: (id) => {
        set((state) => ({
          habits: state.habits.filter((h) => h.id !== id),
          logs: state.logs.filter((l) => l.habitId !== id),
        }));
        updateWidget();
      },

      toggleLog: (habitId, date) => {
        set((state) => {
          const existing = state.logs.find(
            (l) => l.habitId === habitId && l.date === date
          );
          if (existing) {
            return {
              logs: existing.completed
                ? state.logs.filter((l) => !(l.habitId === habitId && l.date === date))
                : state.logs.map((l) =>
                    l.habitId === habitId && l.date === date
                      ? { ...l, completed: true }
                      : l
                  ),
            };
          }
          return {
            logs: [...state.logs, { habitId, date, completed: true }],
          };
        });
        updateWidget();
      },

      isCompleted: (habitId, date) => {
        return get().logs.some(
          (l) => l.habitId === habitId && l.date === date && l.completed
        );
      },

      getStreak: (habitId) => {
        const { logs } = get();
        let streak = 0;
        let currentDate = getToday();

        while (true) {
          const log = logs.find(
            (l) => l.habitId === habitId && l.date === currentDate && l.completed
          );
          if (!log) break;
          streak++;
          currentDate = getPrevDate(currentDate);
        }
        return streak;
      },

      getTodayHabits: () => {
        const dayOfWeek = new Date().getDay();
        return get().habits.filter((h) => h.days.includes(dayOfWeek));
      },

      getDayCompletionRate: (date) => {
        const dayOfWeek = new Date(date).getDay();
        const todayHabits = get().habits.filter((h) => h.days.includes(dayOfWeek));
        if (todayHabits.length === 0) return 0;
        const completed = todayHabits.filter((h) =>
          get().isCompleted(h.id, date)
        ).length;
        return completed / todayHabits.length;
      },
    }),
    {
      name: 'habit-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
