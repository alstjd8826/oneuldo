import { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../design/ThemeContext';
import { S } from '../../design/spacing';

interface Props {
  progress: number; // 0~1
  color?: string;
  height?: number;
  style?: ViewStyle;
}

export function ProgressBar({ progress, color, height = S[8], style }: Props) {
  const t = useTheme();
  const fillColor = color || t.success;
  const radius = height / 2;

  const animatedProgress = useSharedValue(progress);

  useEffect(() => {
    animatedProgress.value = withTiming(Math.min(progress, 1), {
      duration: 400,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
  }, [progress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${Math.round(animatedProgress.value * 100)}%`,
  }));

  return (
    <View style={[styles.track, { backgroundColor: t.border, height, borderRadius: radius }, style]}>
      <Animated.View
        style={[
          styles.fill,
          { backgroundColor: fillColor, borderRadius: radius },
          fillStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
