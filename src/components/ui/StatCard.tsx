import { Text, StyleSheet } from 'react-native';
import { useTheme } from '../../design/ThemeContext';
import { S, F, W } from '../../design/spacing';
import { Card } from './Card';

interface Props {
  value: string | number;
  label: string;
}

export function StatCard({ value, label }: Props) {
  const t = useTheme();

  return (
    <Card style={styles.card}>
      <Text style={[styles.value, { color: t.text }]}>{value}</Text>
      <Text style={[styles.label, { color: t.textSecondary }]}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: S[16],
    alignItems: 'center',
  },
  value: {
    fontSize: F['6xl'],
    fontWeight: W.extrabold,
  },
  label: {
    fontSize: F.md,
    marginTop: S[4],
  },
});
