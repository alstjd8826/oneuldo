import { createContext, useContext, useRef, useEffect, ReactNode } from 'react';
import { useColorScheme, StyleSheet } from 'react-native';
import { createJSONStorage, persist } from 'zustand/middleware';
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { LightTheme, DarkTheme, ThemeColors } from './colors';

type ThemeMode = 'system' | 'light' | 'dark';
export type ProgressDisplay = 'percent' | 'text';

interface ThemeState {
  mode: ThemeMode;
  progressDisplay: ProgressDisplay;
  setMode: (mode: ThemeMode) => void;
  setProgressDisplay: (display: ProgressDisplay) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'system',
      progressDisplay: 'text',
      setMode: (mode) => set({ mode }),
      setProgressDisplay: (progressDisplay) => set({ progressDisplay }),
    }),
    {
      name: 'theme-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

const ThemeContext = createContext<ThemeColors>(LightTheme);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const mode = useThemeStore((s) => s.mode);

  const isDark =
    mode === 'dark' || (mode === 'system' && systemScheme === 'dark');

  const theme = isDark ? DarkTheme : LightTheme;
  const prevDark = useRef(isDark);
  const overlayOpacity = useSharedValue(0);
  const overlayColor = useRef(LightTheme.background);

  useEffect(() => {
    if (prevDark.current !== isDark) {
      // 이전 테마 배경색으로 오버레이를 1로 올림 (즉시)
      overlayColor.current = prevDark.current ? DarkTheme.background : LightTheme.background;
      overlayOpacity.value = 1;
      // 새 테마가 아래에 렌더되고, 오버레이를 서서히 페이드아웃
      overlayOpacity.value = withTiming(0, {
        duration: 500,
        easing: Easing.bezier(0.4, 0, 0.2, 1),
      });
      prevDark.current = isDark;
    }
  }, [isDark]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  return (
    <ThemeContext.Provider value={theme}>
      {children}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.overlay,
          { backgroundColor: overlayColor.current },
          overlayStyle,
        ]}
      />
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeColors {
  return useContext(ThemeContext);
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
  },
});
