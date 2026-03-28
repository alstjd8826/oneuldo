import { ReactNode } from 'react';
import { View, Text, Pressable, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../design/ThemeContext';
import { S, R, F, W } from '../../design/spacing';

interface Props {
  icon: string;
  label: string;
  value?: string;
  valueColor?: string;
  labelColor?: string;
  onPress?: () => void;
  right?: ReactNode;
}

export function MenuItem({ icon, label, value, valueColor, labelColor, onPress, right }: Props) {
  const t = useTheme();
  const Container = onPress ? Pressable : View;

  return (
    <Container style={[styles.container, { backgroundColor: t.card }]} onPress={onPress}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.label, { color: labelColor || t.text, flex: right || value ? 1 : undefined }]}>
        {label}
      </Text>
      {value && (
        <Text style={[styles.value, { color: valueColor || t.primary }]}>{value}</Text>
      )}
      {right}
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: R.md,
    padding: S[16],
    flexDirection: 'row',
    alignItems: 'center',
    gap: S[12],
    marginBottom: S[8],
  },
  icon: {
    fontSize: F['4xl'],
  },
  label: {
    fontSize: F['2xl'],
    fontWeight: W.medium,
  },
  value: {
    fontSize: F['2xl'],
    fontWeight: W.bold,
  },
});
