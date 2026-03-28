import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export interface HealthHabitRule {
  habitId: string;
  type: 'steps' | 'sleep' | 'water' | 'exercise_minutes';
  goal: number; // 목표값 (걸음수, 수면시간(분), 물(ml), 운동시간(분))
}

interface HealthState {
  connected: boolean;
  rules: HealthHabitRule[];
  connect: () => Promise<boolean>;
  addRule: (rule: HealthHabitRule) => void;
  removeRule: (habitId: string) => void;
  checkHealthGoals: () => Promise<{ habitId: string; achieved: boolean }[]>;
}

// iOS: Apple HealthKit
async function connectIOS(): Promise<boolean> {
  try {
    const AppleHealthKit = require('react-native-health').default;
    return new Promise((resolve) => {
      const permissions = {
        permissions: {
          read: [
            AppleHealthKit.Constants.Permissions.StepCount,
            AppleHealthKit.Constants.Permissions.SleepAnalysis,
            AppleHealthKit.Constants.Permissions.ActiveEnergyBurned,
            AppleHealthKit.Constants.Permissions.Water,
          ],
        },
      };
      AppleHealthKit.initHealthKit(permissions, (err: any) => {
        resolve(!err);
      });
    });
  } catch {
    return false;
  }
}

// Android: Health Connect
async function connectAndroid(): Promise<boolean> {
  try {
    const { initialize, requestPermission } = require('react-native-health-connect');
    const isInitialized = await initialize();
    if (!isInitialized) return false;

    await requestPermission([
      { accessType: 'read', recordType: 'Steps' },
      { accessType: 'read', recordType: 'SleepSession' },
      { accessType: 'read', recordType: 'ExerciseSession' },
      { accessType: 'read', recordType: 'Hydration' },
    ]);
    return true;
  } catch {
    return false;
  }
}

async function getTodayStepsIOS(): Promise<number> {
  try {
    const AppleHealthKit = require('react-native-health').default;
    return new Promise((resolve) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      AppleHealthKit.getStepCount(
        { date: today.toISOString() },
        (err: any, results: any) => {
          resolve(err ? 0 : results?.value || 0);
        }
      );
    });
  } catch {
    return 0;
  }
}

async function getTodaySleepMinutesIOS(): Promise<number> {
  try {
    const AppleHealthKit = require('react-native-health').default;
    return new Promise((resolve) => {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(18, 0, 0, 0);

      AppleHealthKit.getSleepSamples(
        { startDate: yesterday.toISOString(), endDate: today.toISOString() },
        (err: any, results: any) => {
          if (err || !results) return resolve(0);
          const totalMinutes = results.reduce((sum: number, sample: any) => {
            const start = new Date(sample.startDate).getTime();
            const end = new Date(sample.endDate).getTime();
            return sum + (end - start) / 60000;
          }, 0);
          resolve(Math.round(totalMinutes));
        }
      );
    });
  } catch {
    return 0;
  }
}

async function getTodayStepsAndroid(): Promise<number> {
  try {
    const { readRecords } = require('react-native-health-connect');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result = await readRecords('Steps', {
      timeRangeFilter: {
        operator: 'between',
        startTime: today.toISOString(),
        endTime: new Date().toISOString(),
      },
    });
    return result.reduce((sum: number, r: any) => sum + (r.count || 0), 0);
  } catch {
    return 0;
  }
}

async function getHealthValue(type: HealthHabitRule['type']): Promise<number> {
  if (Platform.OS === 'ios') {
    switch (type) {
      case 'steps':
        return getTodayStepsIOS();
      case 'sleep':
        return getTodaySleepMinutesIOS();
      default:
        return 0;
    }
  } else if (Platform.OS === 'android') {
    switch (type) {
      case 'steps':
        return getTodayStepsAndroid();
      default:
        return 0;
    }
  }
  return 0;
}

export const useHealthStore = create<HealthState>()(
  persist(
    (set, get) => ({
      connected: false,
      rules: [],

      connect: async () => {
        const success =
          Platform.OS === 'ios' ? await connectIOS() : await connectAndroid();
        set({ connected: success });
        return success;
      },

      addRule: (rule) => {
        set((state) => ({
          rules: [...state.rules.filter((r) => r.habitId !== rule.habitId), rule],
        }));
      },

      removeRule: (habitId) => {
        set((state) => ({
          rules: state.rules.filter((r) => r.habitId !== habitId),
        }));
      },

      checkHealthGoals: async () => {
        const { rules } = get();
        const results: { habitId: string; achieved: boolean }[] = [];

        for (const rule of rules) {
          const value = await getHealthValue(rule.type);
          results.push({
            habitId: rule.habitId,
            achieved: value >= rule.goal,
          });
        }
        return results;
      },
    }),
    {
      name: 'health-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        connected: state.connected,
        rules: state.rules,
      }),
    }
  )
);
