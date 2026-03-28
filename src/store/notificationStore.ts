import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

interface NotificationState {
  enabled: boolean;
  hour: number;
  minute: number;
  setEnabled: (enabled: boolean) => Promise<void>;
  setTime: (hour: number, minute: number) => Promise<void>;
  scheduleDaily: () => Promise<void>;
  requestPermission: () => Promise<boolean>;
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      enabled: false,
      hour: 9,
      minute: 0,

      requestPermission: async () => {
        const { status: existing } = await Notifications.getPermissionsAsync();
        if (existing === 'granted') return true;

        const { status } = await Notifications.requestPermissionsAsync();
        return status === 'granted';
      },

      setEnabled: async (enabled) => {
        if (enabled) {
          const granted = await get().requestPermission();
          if (!granted) return;
        }
        set({ enabled });
        if (enabled) {
          await get().scheduleDaily();
        } else {
          await Notifications.cancelAllScheduledNotificationsAsync();
        }
      },

      setTime: async (hour, minute) => {
        set({ hour, minute });
        if (get().enabled) {
          await get().scheduleDaily();
        }
      },

      scheduleDaily: async () => {
        await Notifications.cancelAllScheduledNotificationsAsync();

        const { hour, minute } = get();

        await Notifications.scheduleNotificationAsync({
          content: {
            title: '오늘도 💪',
            body: '오늘의 습관을 확인해보세요!',
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour,
            minute,
          },
        });
      },
    }),
    {
      name: 'notification-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        enabled: state.enabled,
        hour: state.hour,
        minute: state.minute,
      }),
    }
  )
);
