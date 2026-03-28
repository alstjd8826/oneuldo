import { ReactNode } from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import { useTheme } from '../../design/ThemeContext';
import { R } from '../../design/spacing';

interface Props {
  children: ReactNode;
  style?: ViewStyle;
  radius?: keyof typeof R;
  noShadow?: boolean;
}

export function Card({ children, style, radius = 'lg', noShadow }: Props) {
  const t = useTheme();

  return (
    <View
      style={[
        styles.base,
        { backgroundColor: t.card, borderRadius: R[radius] },
        !noShadow && { shadowColor: t.shadow, ...styles.shadow },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  shadow: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
});
